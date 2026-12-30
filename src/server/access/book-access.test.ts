import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { eq } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET as coverRoute } from "@/app/api/books/[id]/cover/route";
import { GET as bookRoute } from "@/app/api/books/[id]/route";
import { getDb } from "@/db/client";
import { books } from "@/db/schema";
import { draftBook, ownerCookie } from "@/test/catalog";
import { useTestDb } from "@/test/db";
import { request } from "@/test/request";
import { register } from "../accounts/register";
import { createSession } from "../accounts/sessions";
import { confirmChapters, saveDraft } from "../catalog/chapters";
import { hideBook, publishBook } from "../catalog/publish";
import { setNowForTests } from "../clock";
import { SESSION_COOKIE } from "../http";
import { setQueueForTests } from "../jobs";
import { decideBookAccess } from "./book-access";

const book = (age: number, status: "draft" | "published" | "hidden" = "published") => ({ age, status });
const reader = (birthDate: string) => ({ role: "reader" as const, birthDate });
const facts = { day: "2026-12-30" };

describe("who may open a book", () => {
  it("[001-AC22] locks a book older than the reader and names its age", () => {
    expect(decideBookAccess(reader("2013-05-14"), book(16), facts)).toEqual({ open: false, reasons: [{ code: "age", age: 16 }] });
    expect(decideBookAccess(reader("2013-05-14"), book(12), facts)).toEqual({ open: true });
    expect(decideBookAccess(reader("2000-01-01"), book(18), facts)).toEqual({ open: true });
  });

  it("[001-AC21] asks a guest to sign in, whatever the age of the book", () => {
    expect(decideBookAccess(null, book(18), facts)).toEqual({ open: false, reasons: [{ code: "guest" }] });
  });

  it("[001-AC51] hides drafts and hidden books from everyone but the owner", () => {
    for (const status of ["draft", "hidden"] as const) {
      for (const viewer of [null, reader("2000-01-01"), { role: "admin" as const, birthDate: "2000-01-01" }]) {
        expect(decideBookAccess(viewer, book(6, status), facts)).toEqual({ open: false, reasons: [{ code: "not_found" }] });
      }
      expect(decideBookAccess({ role: "owner", birthDate: "2000-01-01" }, book(6, status), facts)).toEqual({ open: true });
    }
    expect(decideBookAccess(null, null, facts)).toEqual({ open: false, reasons: [{ code: "not_found" }] });
  });

  it("[001-AC23] opens the book on the birthday, also for a person born on 29 February", () => {
    const opens = (birthDate: string, day: string) => decideBookAccess(reader(birthDate), book(12), { day }).open;
    expect([opens("2014-12-31", "2026-12-30"), opens("2014-12-31", "2026-12-31")]).toEqual([false, true]);
    expect([opens("2012-02-29", "2024-02-28"), opens("2012-02-29", "2024-02-29")]).toEqual([false, true]);
    expect([opens("2016-02-29", "2028-02-28"), opens("2016-02-29", "2028-02-29")]).toEqual([false, true]);
  });
});

describe("a book over the API", () => {
  let owner = "";
  let id = 0;
  const ask = async (route: typeof bookRoute, bookId: number | string, cookie?: string) => {
    const response = await route(request("/x", { cookie }), { params: Promise.resolve({ id: String(bookId) }) });
    return { status: response.status, body: response.headers.get("content-type")?.includes("json") ? await response.json() : null };
  };

  useTestDb();
  beforeEach(async () => {
    vi.stubEnv("FILE_DIR", mkdtempSync(path.join(tmpdir(), "files-")));
    setQueueForTests({ send: async () => {} });
    owner = await ownerCookie();
    id = await draftBook({ age: "16" });
    await saveDraft(id, [{ title: "Якум", startPage: 2 }]);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    setQueueForTests(null);
    setNowForTests(null);
  });

  it("[001-AC51] answers a draft, a hidden and a missing book in the same way", async () => {
    const { userId } = await register({ firstName: "Али", lastName: "Раҳимов", birthDate: "2000-01-01", login: "902222222", password: "secret-pass-1", lang: "tg" });
    const cookie = `${SESSION_COOKIE}=${await createSession(userId)}`;
    await confirmChapters(id);
    await publishBook(id, true);
    const hidden = id;
    await hideBook(hidden);
    const [{ categoryId }] = (await getDb().select({ categoryId: books.categoryId }).from(books).where(eq(books.id, id))) as [{ categoryId: number }];
    const draft = await draftBook({ title: "Сиёҳнавис", categoryId: String(categoryId) });

    for (const route of [bookRoute, coverRoute]) {
      for (const viewer of [undefined, cookie]) {
        const answers = await Promise.all([draft, hidden, 999_999, "abc"].map((bookId) => ask(route, bookId, viewer)));
        for (const answer of answers) expect(answer).toEqual({ status: 404, body: { ok: false, error: { code: "not_found" } } });
      }
      expect((await ask(route, draft, owner)).status).toBe(200);
    }
  });

  it("[001-AC20] gives the data, the confirmed chapters and the history, and no file", async () => {
    setNowForTests("2026-11-02T08:00:00Z");
    await confirmChapters(id);
    await publishBook(id, true);
    const { body } = await ask(bookRoute, id);
    expect(body.data).toMatchObject({
      book: { id, title: "Китоб", author: "Муаллиф", year: 2024, age: 16, lang: "tg", pages: 4, category: { nameRu: "Литература" }, subject: null },
      chapters: [{ title: "Якум", startPage: 2 }],
      history: [{ n: 1, note: null, date: "2026-11-02T08:00:00.000Z" }],
      access: { open: false, reasons: [{ code: "guest" }] },
    });
    expect(JSON.stringify(body)).not.toMatch(/\.pdf|\.webp|Key/);
  });
});
