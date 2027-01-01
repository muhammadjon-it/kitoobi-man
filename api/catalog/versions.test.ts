import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { draftBook, ownerCookie, upload } from "../test/catalog";
import { request } from "../test/request";
import { setNowForTests } from "@/shared/clock";
import { setQueueForTests, type Job } from "../jobs";
import { at, useApp } from "../test/app";
import { allVersions, confirmChapters, editorChapters, findBook, publishBook, readerChapters, saveDraft, versionHistory } from "../test/services";

const coverRoute = at("GET", "/api/books/:id/cover");
const versionsRoute = at("POST", "/api/owner/books/:id/versions");

let owner = "";
let book = 0;
let jobs: Job[] = [];

const add = async (body: object, cookie = owner) => {
  const response = await versionsRoute(request("/x", { cookie, body }), { params: Promise.resolve({ id: String(book) }) });
  return { status: response.status, body: await response.json() };
};
const typeChapters = async (title: string) => {
  await saveDraft(book, [{ title, startPage: 1 }]);
  await confirmChapters(book);
};

describe("versions of a book", () => {
  useApp();
  beforeEach(async () => {
    vi.stubEnv("FILE_DIR", mkdtempSync(path.join(tmpdir(), "files-")));
    jobs = [];
    setQueueForTests({ send: async (job) => void (job.name === "book.findChapters" && jobs.push(job)) });
    setNowForTests("2026-11-02T08:00:00Z");
    owner = await ownerCookie();
    book = await draftBook();
    await typeChapters("Кӯҳна");
    await publishBook(book, true);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    setQueueForTests(null);
    setNowForTests(null);
  });

  it("[001-AC40] shows the cover of the new version at once, and sends an unchanged one only once", async () => {
    const cover = (etag?: string) => {
      const asked = request("/x", {});
      if (etag) asked.headers.set("if-none-match", etag);
      return coverRoute(asked, { params: Promise.resolve({ id: String(book) }) });
    };
    const first = await cover();
    const etag = first.headers.get("etag")!;
    // "no-cache" keeps the picture but asks each time whether it is still the same.
    expect(first.headers.get("cache-control")).toBe("private, no-cache");
    expect((await cover(etag)).status).toBe(304);

    await add({ uploadId: await upload(7), note: "Муқоваи нав" });
    await typeChapters("Нав");
    const next = await cover(etag);
    expect(next.status).toBe(200);
    expect(next.headers.get("etag")).not.toBe(etag);
  });

  it("[001-AC40] shows the old version until the chapters of the new one are confirmed", async () => {
    setNowForTests("2026-12-20T08:00:00Z");
    expect((await add({ uploadId: await upload(7), note: "  Расми боби 2 иваз шуд " })).status).toBe(200);
    expect(jobs).toHaveLength(2);

    expect(await findBook(book)).toMatchObject({ status: "published", pages: 4 });
    expect((await readerChapters(book)).map((c) => c.title)).toEqual(["Кӯҳна"]);
    expect(await versionHistory(book)).toMatchObject([{ n: 1 }]);
    expect(await allVersions(book)).toMatchObject([{ n: 2, waiting: true }, { n: 1, waiting: false }]);
    expect(await editorChapters(book)).toMatchObject({ pages: 7, chapters: [], confirmed: false });

    await typeChapters("Нав");
    expect(await findBook(book)).toMatchObject({ status: "published", pages: 7 });
    expect((await readerChapters(book)).map((c) => c.title)).toEqual(["Нав"]);
    const history = await versionHistory(book);
    expect(history).toMatchObject([{ n: 2, note: "Расми боби 2 иваз шуд" }, { n: 1, note: null }]);
    expect(history.map((version) => version.date.toISOString().slice(0, 10))).toEqual(["2026-12-20", "2026-11-02"]);
  });

  it("[001-AC41] refuses a new version without a note", async () => {
    const uploadId = await upload();
    expect((await add({ uploadId, note: "  " })).body.error.fields).toEqual({ note: "required" });
    expect((await add({ uploadId: "", note: "Ислоҳ" })).body.error.fields).toEqual({ file: "required" });
    expect((await add({ uploadId, note: "а".repeat(1001) })).body.error.fields).toEqual({ note: "long" });
    expect((await add({ uploadId, note: "Ислоҳ" }, "")).status).toBe(401);
    expect(await allVersions(book)).toHaveLength(1);
  });

  it("[001-AC40] numbers two versions added at once one after another", async () => {
    const [a, b] = [await upload(), await upload()];
    const answers = await Promise.all([add({ uploadId: a, note: "Якум" }), add({ uploadId: b, note: "Дуюм" })]);
    expect(answers.map((answer) => answer.status)).toEqual([200, 200]);
    expect((await allVersions(book)).map((version) => version.n)).toEqual([3, 2, 1]);
  });
});
