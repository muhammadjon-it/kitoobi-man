import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { eq } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET as coverRoute } from "@/app/api/books/[id]/cover/route";
import { PATCH as editRoute } from "@/app/api/owner/books/[id]/route";
import { GET as catalogueRoute } from "@/app/api/books/route";
import { POST as createRoute } from "@/app/api/owner/books/route";
import { POST as fileRoute } from "@/app/api/owner/books/file/route";
import { getDb } from "@/db/client";
import { users } from "@/db/schema";
import { useTestDb } from "@/test/db";
import { makePdf } from "@/test/make-pdf";
import { request, ORIGIN } from "@/test/request";
import { register } from "../accounts/register";
import { createSession } from "../accounts/sessions";
import { SESSION_COOKIE } from "../http";
import { listBooks } from "./books";
import { confirmChapters, saveDraft } from "./chapters";
import { publishBook } from "./publish";
import { saveEntry } from "./dictionaries";
import { setQueueForTests } from "../jobs";

let owner = "";
let textbook = 0;
let literature = 0;
let subject = 0;

async function uploadFile(cookie = owner): Promise<string> {
  const data = makePdf(["Alifbo"]);
  const response = await fileRoute(
    new Request(`${ORIGIN}/api/owner/books/file`, {
      method: "POST",
      headers: { origin: ORIGIN, host: new URL(ORIGIN).host, cookie, "content-type": "application/pdf", "content-length": String(data.length) },
      body: new Uint8Array(data),
    }),
  );
  const answer = await response.json();
  return answer.data.uploadId as string;
}

const book = (over: Record<string, unknown> = {}) => ({
  title: "Алифбо",
  author: "М. Лутфуллозода",
  year: "2025",
  categoryId: String(textbook),
  lang: "tg",
  age: "6",
  grade: "1",
  subjectId: String(subject),
  ...over,
});

const create = async (body: object, cookie = owner) => {
  const response = await createRoute(request("/api/owner/books", { body, cookie }));
  return { status: response.status, body: await response.json() };
};

const edit = async (id: number, body: object, cookie = owner) => {
  const response = await editRoute(request("/x", { method: "PATCH", body, cookie }), { params: Promise.resolve({ id: String(id) }) });
  return { status: response.status, body: await response.json() };
};

describe("uploading a book", () => {
  useTestDb();
  beforeEach(async () => {
    vi.stubEnv("FILE_DIR", mkdtempSync(path.join(tmpdir(), "files-")));
    setQueueForTests({ send: async () => {} });
    const { userId } = await register({ firstName: "Соҳиб", lastName: "Сайт", birthDate: "1990-01-01", login: "901111111", password: "secret-pass-1", lang: "tg" });
    await getDb().update(users).set({ role: "owner" }).where(eq(users.id, userId));
    owner = `${SESSION_COOKIE}=${await createSession(userId)}`;
    const names = (name: string) => ({ nameTg: name, nameRu: name, nameEn: name });
    literature = (await saveEntry("categories", names("Адабиёт"))).id;
    textbook = (await saveEntry("categories", names("Дарсӣ"))).id;
    await getDb().execute(`update categories set textbook = true where id = ${textbook}`);
    subject = (await saveEntry("subjects", names("Забон"))).id;
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    setQueueForTests(null);
  });

  it("[001-AC30] saves an uploaded PDF as a draft with a cover from its first page", async () => {
    const answer = await create(book({ uploadId: await uploadFile() }));
    expect(answer.status).toBe(200);
    expect(await listBooks()).toMatchObject([{ id: answer.body.data.id, title: "Алифбо", status: "draft", grade: 1, pages: 1 }]);

    const context = { params: Promise.resolve({ id: String(answer.body.data.id) }) };
    const cover = await coverRoute(request("/api/books/1/cover", { cookie: owner }), context);
    expect(cover.headers.get("content-type")).toBe("image/webp");
    expect((await cover.arrayBuffer()).byteLength).toBeGreaterThan(100);
    // A draft is shown to nobody else.
    expect((await coverRoute(request("/api/books/1/cover"), context)).status).toBe(404);
  });

  it("[001-AC31] refuses a book without an age or another required field and shows which", async () => {
    const uploadId = await uploadFile();
    const empty = await create({ uploadId, categoryId: String(literature) });
    expect(empty.status).toBe(400);
    expect(empty.body.error.fields).toEqual({ title: "required", author: "required", year: "required", lang: "required", age: "required" });
    expect((await create(book({ uploadId, age: "", grade: "", subjectId: "" }))).body.error.fields).toEqual({ age: "required", grade: "required", subjectId: "required" });
    expect((await create(book({ uploadId, year: "3000", age: "7", categoryId: "999" }))).body.error.fields).toMatchObject({ year: "invalid", age: "invalid", categoryId: "invalid" });
    expect((await create(book({ uploadId: "" }))).body.error.fields).toEqual({ file: "required" });
    expect(await listBooks()).toEqual([]);
    // A book that is not a textbook needs no grade and subject.
    expect((await create(book({ uploadId, categoryId: String(literature), grade: "", subjectId: "" }))).status).toBe(200);
  });

  it("[001-AC32] refuses the same title, year, language and grade on upload", async () => {
    const first = await create(book({ uploadId: await uploadFile() }));
    const again = await create(book({ uploadId: await uploadFile(), title: "  АЛИФБО ", author: "Дигар" }));
    expect(again.status).toBe(409);
    expect(again.body.error).toMatchObject({ code: "conflict", fields: { title: "exists" }, bookId: first.body.data.id });
    expect((await create(book({ uploadId: await uploadFile(), grade: "2" }))).status).toBe(200);
    expect((await create(book({ uploadId: await uploadFile(), lang: "ru" }))).status).toBe(200);
    expect(await listBooks()).toHaveLength(3);
  });

  it("[001-AC33] names the reason when the file is wrong", async () => {
    const response = await fileRoute(
      new Request(`${ORIGIN}/api/owner/books/file`, {
        method: "POST",
        headers: { origin: ORIGIN, host: new URL(ORIGIN).host, cookie: owner },
        body: "not a pdf",
      }),
    );
    expect(await response.json()).toMatchObject({ ok: false, error: { code: "validation", fields: { file: "notPdf" } } });
  });

  it("[001-AC32] refuses the same title, year, language and grade on edit", async () => {
    const first = (await create(book({ uploadId: await uploadFile() }))).body.data.id;
    const second = (await create(book({ uploadId: await uploadFile(), grade: "2" }))).body.data.id;
    const clash = await edit(second, book({ title: " алифбо", grade: "1" }));
    expect(clash.status).toBe(409);
    expect(clash.body.error).toMatchObject({ code: "conflict", fields: { title: "exists" }, bookId: first });
    // Saving a book without a change is not a clash with itself.
    expect((await edit(second, book({ grade: "2" }))).status).toBe(200);
  });

  it("[001-AC44] shows changed data at once and applies the new age to readers", async () => {
    const id = (await create(book({ uploadId: await uploadFile() }))).body.data.id;
    await saveDraft(id, [{ title: "Якум", startPage: 1 }]);
    await confirmChapters(id);
    await publishBook(id, true);
    const { userId } = await register({ firstName: "Далер", lastName: "Назаров", birthDate: `${new Date().getFullYear() - 13}-01-01`, login: "903333333", password: "secret-pass-1", lang: "tg" });
    const reader = `${SESSION_COOKIE}=${await createSession(userId)}`;
    const seen = async (q: string) => (await (await catalogueRoute(request(`/api/books?q=${encodeURIComponent(q)}`, { cookie: reader }))).json()).data.books;
    expect(await seen("алифбо")).toMatchObject([{ title: "Алифбо", age: 6, locked: false }]);

    expect((await edit(id, book({ title: "Ҳикояҳо", age: "16", categoryId: String(literature) }))).status).toBe(200);
    expect(await seen("алифбо")).toEqual([]);
    expect(await seen("хикоя")).toMatchObject([{ title: "Ҳикояҳо", age: 16, grade: null, subject: null, locked: true }]);

    expect((await edit(id, book({ age: "" }))).body.error.fields).toEqual({ age: "required" });
    expect((await edit(999, book({ title: "Нест" }))).status).toBe(404);
    expect((await edit(id, book(), reader)).status).toBe(403);
    expect(await seen("хикоя")).toHaveLength(1);
  });
});
