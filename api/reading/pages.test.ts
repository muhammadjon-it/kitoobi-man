import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setNowForTests, turnsOn } from "@/shared/clock";
import { setQueueForTests } from "../jobs";
import { allRoutes, at, db, useApp } from "../test/app";
import { addVersion, confirmNewest, draftBook, drawPages, ownerCookie, readerCookie, readyBook, redOf, upload } from "../test/catalog";
import { request } from "../test/request";
import { hideBook } from "../test/services";

const ask = async (address: string, id: number, cookie?: string, query = "") => {
  const response = await at("GET", address)(request(`/x${query}`, { cookie }), { params: Promise.resolve({ id: String(id) }) });
  const json = response.headers.get("content-type")?.includes("json");
  return { status: response.status, type: response.headers.get("content-type"), cache: response.headers.get("cache-control"), body: json ? await response.json() : Buffer.from(await response.arrayBuffer()) };
};
const READ = "/api/books/:id/read";
const page = (n: number | string) => `/api/books/:id/pages/${n}`;

describe("reading a book over the API", () => {
  useApp();
  beforeEach(() => {
    vi.stubEnv("FILE_DIR", mkdtempSync(path.join(tmpdir(), "files-")));
    setQueueForTests({ send: async () => {} });
    setNowForTests("2026-12-30T08:00:00Z");
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    setQueueForTests(null);
    setNowForTests(null);
  });

  it("[003-AC53] gives the pages of an open book one by one and never its file", async () => {
    const { id, versionId } = await readyBook();
    const cookie = await readerCookie();
    const { body } = await ask(READ, id, cookie);
    expect(body.data).toEqual({ book: { id, title: "Китоб" }, version: versionId, pages: 4, chapters: [{ title: "Якум", startPage: 1 }, { title: "Дуюм", startPage: 3 }], place: { page: 1, updated: false } });
    expect(JSON.stringify(body)).not.toMatch(/\.pdf|\.webp|Key/);

    const answer = await ask(page(4), id, cookie);
    expect(answer).toMatchObject({ status: 200, type: "image/webp" });
    // Nothing stays in the browser when the page is closed.
    expect(answer.cache).toBe("private, no-store");
    expect((await sharp(answer.body).metadata()).width).toBe(1400);
    expect(await redOf(answer.body)).toBeGreaterThan(245);
    expect(await redOf((await ask(page(1), id, cookie)).body)).toBeLessThan(75);
    for (const n of [0, 5, "x", "1.5"]) expect((await ask(page(n), id, cookie)).status, String(n)).toBe(404);
  });

  it("[003-AC53] gives no page, text or picture of a closed book on a direct request", async () => {
    const { id } = await readyBook({ age: "16" });
    const child = await readerCookie("2013-05-14");
    const grown = await readerCookie();
    const addresses = [READ, page(1)];
    for (const address of addresses) {
      expect((await ask(address, id)).status, address).toBe(401);
      expect((await ask(address, id, child)).status, address).toBe(403);
      expect((await ask(address, id, grown)).status, address).toBe(200);
    }
    const categoryId = String((await db().book.findUnique({ where: { id } }))!.categoryId);
    const draft = await draftBook({ title: "Сиёҳнавис", categoryId });
    await drawPages(draft);
    await hideBook(id);
    for (const address of addresses) {
      for (const book of [id, draft, 999_999]) {
        expect((await ask(address, book, grown)).status, `${address} ${book}`).toBe(404);
        // A guest does not even learn whether there is such a book (018-AC8).
        expect((await ask(address, book)).status, `${address} ${book}`).toBe(401);
      }
    }
    // Every address that gives something of a book is among the ones above.
    const given = allRoutes().filter(({ method, path }) => method === "GET" && path.startsWith("/api/books/"));
    expect(given.map(({ path }) => path).sort()).toEqual(["/api/books/:id", "/api/books/:id/cover", "/api/books/:id/pages/:n", "/api/books/:id/read"]);
  });

  it("[003-AC51] refuses a book older than the reader and names the age and the opening day", async () => {
    const { id } = await readyBook({ age: "16" });
    const { body } = await ask(READ, id, await readerCookie("2013-05-14"));
    expect(body).toEqual({ ok: false, error: { code: "forbidden", reasons: [{ code: "age", age: 16 }], opens: "2029-05-14" } });
    expect(turnsOn("2012-02-29", 16)).toBe("2028-02-29");
    expect(turnsOn("2012-02-29", 18)).toBe("2030-03-01");
  });

  it("[003-AC53] lets the owner read a draft before it is published", async () => {
    const cookie = await ownerCookie();
    const id = await draftBook();
    await drawPages(id);
    expect((await ask(READ, id, cookie)).body.data.pages).toBe(4);
    expect((await ask(page(2), id, cookie)).status).toBe(200);
  });

  it("[003-AC90] says that a page is still being prepared, and that the book has changed meanwhile", async () => {
    const { id, versionId } = await readyBook();
    const cookie = await readerCookie();
    await db().bookPage.delete({ where: { versionId_n: { versionId, n: 2 } } });
    expect(await ask(page(2), id, cookie)).toMatchObject({ status: 503, body: { ok: false, error: { code: "service_down", preparing: true } } });

    const opened = async () => (await ask(page(1), id, cookie, `?v=${versionId}`)).status;
    expect(await opened()).toBe(200);
    await addVersion(id, await upload(6));
    // Readers keep the old version until the chapters of the new one are confirmed.
    expect(await opened()).toBe(200);
    await confirmNewest(id);
    expect(await opened()).toBe(409);
  });
});
