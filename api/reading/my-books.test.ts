import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setNowForTests } from "@/shared/clock";
import { setQueueForTests } from "../jobs";
import { at, db, useApp } from "../test/app";
import { addVersion, confirmNewest, literature, readerCookie, readyBook, upload } from "../test/catalog";
import { request } from "../test/request";
import { hideBook, publishBook } from "../test/services";

const params = (id: number) => ({ params: Promise.resolve({ id: String(id) }) });
const get = async (address: string, cookie?: string, id = 0) => {
  const response = await at("GET", address)(request("/x", { cookie }), params(id));
  return { status: response.status, body: response.headers.get("content-type")?.includes("json") ? await response.json() : null };
};
const mine = async (cookie: string) => (await get("/api/me/books", cookie)).body.data.books;

describe("my books", () => {
  let cookie = "";
  let categoryId = "";
  const read = async (book: { id: number; versionId: number }, page: number, time: string, who = cookie) => {
    setNowForTests(time);
    const response = await at("PUT", "/api/books/:id/position")(request("/x", { method: "PUT", cookie: who, body: { version: book.versionId, page, through: page } }), params(book.id));
    expect(response.status).toBe(200);
  };

  useApp();
  beforeEach(async () => {
    vi.stubEnv("FILE_DIR", mkdtempSync(path.join(tmpdir(), "files-")));
    setQueueForTests({ send: async () => {} });
    setNowForTests("2026-12-30T08:00:00Z");
    categoryId = String(await literature());
    cookie = await readerCookie();
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    setQueueForTests(null);
    setNowForTests(null);
  });

  it("[003-AC22] lists started books, the last one first, with cover, page and Continue", async () => {
    const first = await readyBook({ title: "Якум", categoryId });
    const second = await readyBook({ title: "Дуюм", author: "Айнӣ", categoryId, pages: 6 });
    await readyBook({ title: "Накушода", categoryId });
    expect(await mine(cookie)).toEqual([]);

    await read(first, 4, "2026-12-30T09:00:00Z");
    await read(second, 2, "2026-12-30T10:00:00Z");
    expect(await mine(cookie)).toEqual([
      { id: second.id, title: "Дуюм", author: "Айнӣ", colour: expect.stringMatching(/^#/), page: 2, pages: 6, chapter: "Якум", finished: false, closed: null },
      { id: first.id, title: "Якум", author: "Муаллиф", colour: expect.stringMatching(/^#/), page: 4, pages: 4, chapter: "Дуюм", finished: true, closed: null },
    ]);
    await read(first, 1, "2026-12-30T11:00:00Z");
    expect((await mine(cookie)).map(({ title }: { title: string }) => title)).toEqual(["Якум", "Дуюм"]);

    expect(await mine(await readerCookie())).toEqual([]);
    expect((await get("/api/me/books")).status).toBe(401);

    // A shorter version: the page shown is the one that will open.
    await addVersion(first.id, await upload(3));
    await confirmNewest(first.id);
    await read(second, 6, "2026-12-30T12:00:00Z");
    await addVersion(second.id, await upload(5));
    await confirmNewest(second.id);
    expect((await mine(cookie))[0]).toMatchObject({ title: "Дуюм", page: 5, pages: 5 });
  });

  it("[003-AC52] says that a hidden started book is unavailable, keeps the place, and answers others as not found", async () => {
    const book = await readyBook({ categoryId });
    await read(book, 3, "2026-12-30T09:00:00Z");
    const other = await readerCookie();
    await hideBook(book.id);

    expect(await mine(cookie)).toMatchObject([{ id: book.id, page: 3, closed: "hidden_started" }]);
    const closed = { ok: false, error: { code: "forbidden", reasons: [{ code: "hidden_started" }] } };
    for (const address of ["/api/books/:id/read", "/api/books/:id/pages/3"]) {
      expect(await get(address, cookie, book.id), address).toEqual({ status: 403, body: closed });
      expect((await get(address, other, book.id)).status, address).toBe(404);
      expect((await get(address, undefined, book.id)).status, address).toBe(401);
    }
    expect((await get("/api/books/:id", cookie, book.id)).body.data.access).toEqual({ open: false, reasons: [{ code: "hidden_started" }] });
    expect((await get("/api/books/:id/cover", cookie, book.id)).status).toBe(200);
    expect((await get("/api/books/:id", other, book.id)).status).toBe(404);

    await publishBook(book.id, true);
    expect((await get("/api/books/:id/read", cookie, book.id)).body.data.place).toEqual({ page: 3, updated: false });
  });

  it("[003-AC51] closes a started book whose age was raised above the reader's", async () => {
    const book = await readyBook({ categoryId, age: "6" });
    const child = await readerCookie("2013-05-14");
    await read(book, 2, "2026-12-30T09:00:00Z", child);
    await db().book.update({ where: { id: book.id }, data: { age: 16 } });
    expect(await mine(child)).toMatchObject([{ id: book.id, page: 2, closed: "age" }]);
  });
});
