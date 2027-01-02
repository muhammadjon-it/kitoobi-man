import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { draftBook, ownerCookie, readerCookie } from "../test/catalog";
import { request } from "../test/request";
import { setNowForTests } from "@/shared/clock";
import { SESSION_COOKIE } from "../common/cookies";
import { setQueueForTests } from "../jobs";
import { decideBookAccess } from "./book-access";
import { allRoutes, at, db, useApp } from "../test/app";
import { confirmChapters, createSession, hideBook, publishBook, register, saveDraft } from "../test/services";

const coverRoute = at("GET", "/api/books/:id/cover");
const bookRoute = at("GET", "/api/books/:id");
const listRoute = at("GET", "/api/books");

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

  useApp();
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
    const [{ categoryId }] = [(await db().book.findUnique({ where: { id } }))!];
    const draft = await draftBook({ title: "Сиёҳнавис", categoryId: String(categoryId) });

    for (const route of [bookRoute, coverRoute]) {
      // A guest is refused before the book is looked for (018-AC8); the cover answers a guest too.
      for (const viewer of route === coverRoute ? [undefined, cookie] : [cookie]) {
        const answers = await Promise.all([draft, hidden, 999_999, "abc"].map((bookId) => ask(route, bookId, viewer)));
        for (const answer of answers) expect(answer).toEqual({ status: 404, body: { ok: false, error: { code: "not_found" } } });
      }
      expect((await ask(route, draft, owner)).status).toBe(200);
    }
  });

  it("[001-AC23] opens the book at midnight in Dushanbe, on the page and in the list", async () => {
    await confirmChapters(id);
    await publishBook(id, true);
    setNowForTests("2026-12-30T18:00:00Z");
    const { userId } = await register({ firstName: "Али", lastName: "Раҳимов", birthDate: "2010-12-31", login: "902222222", password: "secret-pass-1", lang: "tg" });
    const cookie = `${SESSION_COOKIE}=${await createSession(userId)}`;
    const open = async () => [(await ask(bookRoute, id, cookie)).body.data.access.open, !(await (await listRoute(request("/api/books", { cookie }))).json()).data.books[0].locked];

    setNowForTests("2026-12-30T18:59:59Z");
    expect(await open()).toEqual([false, false]);
    // 31 December in Dushanbe, still the 30th in London.
    setNowForTests("2026-12-30T19:00:00Z");
    expect(await open()).toEqual([true, true]);
  });

  it("[018-AC8] refuses every book route without a session, whether the book exists or not", async () => {
    await confirmChapters(id);
    await publishBook(id, true);
    const draft = await draftBook({ title: "Сиёҳнавис", categoryId: String((await db().book.findUnique({ where: { id } }))!.categoryId) });
    const closed = allRoutes().filter(({ path }) => path === "/api/dictionaries" || /^\/api\/books(\/|$)/.test(path)).filter(({ path }) => path !== "/api/books/:id/cover");
    expect(closed.map(({ method, path }) => `${method} ${path}`).sort()).toEqual(["GET /api/books", "GET /api/books/:id", "GET /api/books/:id/pages/:n", "GET /api/books/:id/read", "GET /api/dictionaries", "PUT /api/books/:id/position"]);
    for (const { method, path: address } of closed) {
      for (const book of [id, draft, 999_999, "abc"]) {
        const answer = await at(method, address)(request("/x", { method, body: method === "GET" ? undefined : {} }), { params: Promise.resolve({ id: String(book) }) });
        expect({ status: answer.status, body: await answer.json() }, `${method} ${address} ${book}`).toEqual({ status: 401, body: { ok: false, error: { code: "auth_required" } } });
      }
    }
    // The main page shows covers to everyone.
    expect((await ask(coverRoute, id)).status).toBe(200);
    expect((await ask(coverRoute, draft)).status).toBe(404);
  });

  it("[001-AC22] gives a younger reader only the data and the cover of a book, whatever address is asked", async () => {
    await confirmChapters(id);
    await publishBook(id, true);
    const { userId } = await register({ firstName: "Али", lastName: "Раҳимов", birthDate: "2015-01-01", login: "902222222", password: "secret-pass-1", lang: "tg" });
    const open = ["/api/books/:id", "/api/books/:id/cover"];
    for (const { method, path: address } of allRoutes().filter((route) => route.path.startsWith("/api/books/"))) {
      const cookie = `${SESSION_COOKIE}=${await createSession(userId)}`;
      const { status } = await at(method, address)(request("/x", { method, cookie, body: method === "GET" ? undefined : {} }), { params: Promise.resolve({ id: String(id) }) });
      expect(status, `${method} ${address}`).toBe(open.includes(address) ? 200 : 403);
    }
  });

  it("[001-AC20] gives the data, the confirmed chapters and the history, and no file", async () => {
    setNowForTests("2026-11-02T08:00:00Z");
    await confirmChapters(id);
    await publishBook(id, true);
    const { body } = await ask(bookRoute, id, await readerCookie());
    expect(body.data).toMatchObject({
      book: { id, title: "Китоб", author: "Муаллиф", year: 2024, age: 16, lang: "tg", pages: 4, category: { nameRu: "Литература" }, subject: null },
      chapters: [{ title: "Якум", startPage: 2 }],
      history: [{ n: 1, note: null, date: "2026-11-02T08:00:00.000Z" }],
      access: { open: true },
    });
    expect(JSON.stringify(body)).not.toMatch(/\.pdf|\.webp|Key/);
  });
});
