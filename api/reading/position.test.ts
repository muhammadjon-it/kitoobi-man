import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setNowForTests } from "@/shared/clock";
import { setQueueForTests } from "../jobs";
import { at, db, useApp } from "../test/app";
import { addVersion, confirmNewest, drawPages, readerCookie, readyBook, upload } from "../test/catalog";
import { request } from "../test/request";

const params = (id: number) => ({ params: Promise.resolve({ id: String(id) }) });
const place = async (id: number, cookie: string) => (await (await at("GET", "/api/books/:id/read")(request("/x", { cookie }), params(id))).json()).data.place;
const save = async (id: number, cookie: string | undefined, body: unknown) => (await at("PUT", "/api/books/:id/position")(request("/x", { method: "PUT", cookie, body }), params(id))).status;

describe("the place in a book", () => {
  let id = 0;
  let version = 0;
  let cookie = "";

  useApp();
  beforeEach(async () => {
    vi.stubEnv("FILE_DIR", mkdtempSync(path.join(tmpdir(), "files-")));
    setQueueForTests({ send: async () => {} });
    setNowForTests("2026-12-30T08:00:00Z");
    ({ id, versionId: version } = await readyBook({ pages: 8 }));
    cookie = await readerCookie();
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    setQueueForTests(null);
    setNowForTests(null);
  });

  it("[003-AC20] opens the book on the last page on any device", async () => {
    expect(await place(id, cookie)).toEqual({ page: 1, updated: false });
    expect(await save(id, cookie, { version, page: 5, through: 5 })).toBe(200);
    expect(await place(id, cookie)).toEqual({ page: 5, updated: false });
    // Turning back is reading too, and another person has an own place.
    expect(await save(id, cookie, { version, page: 2, through: 3 })).toBe(200);
    expect(await place(id, cookie)).toEqual({ page: 2, updated: false });
    expect(await place(id, await readerCookie())).toEqual({ page: 1, updated: false });
  });

  it("[003-AC21] keeps the place of the later reading", async () => {
    await save(id, cookie, { version, page: 6, through: 6 });
    // A phone without a connection read page 3 an hour earlier and sends it only now.
    setNowForTests("2026-12-30T08:10:00Z");
    expect(await save(id, cookie, { version, page: 3, through: 3, secondsAgo: 3600 })).toBe(200);
    expect((await place(id, cookie)).page).toBe(6);
    expect(await save(id, cookie, { version, page: 4, through: 4, secondsAgo: 60 })).toBe(200);
    expect((await place(id, cookie)).page).toBe(4);
    // A wrong clock cannot put a reading into the future, where nothing would be later.
    expect(await save(id, cookie, { version, page: 7, through: 7, secondsAgo: -3600 })).toBe(400);
    expect(await save(id, cookie, { version, page: 5, through: 5 })).toBe(200);
    expect((await place(id, cookie)).page).toBe(5);
  });

  it("[003-AC20] keeps the later of two quick turns when the first one was slow on its way", async () => {
    setNowForTests("2026-12-30T08:00:02.000Z");
    await save(id, cookie, { version, page: 1, through: 1, secondsAgo: 0.3 });
    setNowForTests("2026-12-30T08:00:02.200Z");
    await save(id, cookie, { version, page: 6, through: 7, secondsAgo: 0.6 });
    expect((await place(id, cookie)).page).toBe(6);
  });

  it("[003-AC24] opens a new version on the same or the last page and says that the book was updated", async () => {
    await save(id, cookie, { version, page: 7, through: 7 });
    await addVersion(id, await upload(8));
    expect(await place(id, cookie)).toEqual({ page: 7, updated: false });
    // Readers do not know yet that there is a new version.
    const { id: unseen } = (await db().bookVersion.findFirst({ where: { bookId: id, n: 2 } }))!;
    expect(await save(id, cookie, { version: unseen, page: 8, through: 8 })).toBe(400);
    await confirmNewest(id);
    const second = await drawPages(id);
    expect(await place(id, cookie)).toEqual({ page: 7, updated: true });
    await save(id, cookie, { version: second, page: 7, through: 7 });
    expect(await place(id, cookie)).toEqual({ page: 7, updated: false });

    await addVersion(id, await upload(5));
    await confirmNewest(id);
    expect(await place(id, cookie)).toEqual({ page: 5, updated: true });
  });

  it("[003-AC7] marks the book as read to the end on its last page", async () => {
    const finished = () => db().finishedBook.findMany({ select: { bookId: true, finishedAt: true } });
    await save(id, cookie, { version, page: 6, through: 7 });
    expect(await finished()).toEqual([]);
    await save(id, cookie, { version, page: 8, through: 8 });
    const first = [{ bookId: id, finishedAt: new Date("2026-12-30T08:00:00Z") }];
    expect(await finished()).toEqual(first);
    // Reading it again later does not change the day.
    setNowForTests("2026-12-31T08:00:00Z");
    await save(id, cookie, { version, page: 1, through: 1 });
    await save(id, cookie, { version, page: 7, through: 8 });
    expect(await finished()).toEqual(first);
  });

  it("[003-AC20] refuses a place that is not in the book, and a person the book is closed to", async () => {
    for (const body of [{ version, page: 0, through: 0 }, { version, page: 9, through: 9 }, { version, page: 3, through: 2 }, { version, page: 3, through: 5 }, { version, page: "3", through: 3 }, { version: 999, page: 1, through: 1 }, { page: 1, through: 1 }, { version, page: 1, through: 1, secondsAgo: "x" }]) {
      expect(await save(id, cookie, body), JSON.stringify(body)).toBe(400);
    }
    expect(await save(id, undefined, { version, page: 1, through: 1 })).toBe(401);
    expect(await save(id, await readerCookie("2023-01-01"), { version, page: 1, through: 1 })).toBe(403);
    expect(await db().readingPlace.count()).toBe(0);
  });
});
