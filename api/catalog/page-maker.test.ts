import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fileStore } from "../files/file-store";
import { setQueueForTests, type Job } from "../jobs";
import { db, service, useApp } from "../test/app";
import { addVersion, draftBook, literature, redOf, upload } from "../test/catalog";
import { PageMaker } from "./page-maker.service";

let jobs: Job[] = [];
const pageJobs = () => jobs.filter(({ name }) => name === "book.preparePages").map(({ data }) => data.versionId);
const versionOf = async (bookId: number) => (await db().bookVersion.findFirst({ where: { bookId }, orderBy: { n: "desc" } }))!;
const pagesOf = (versionId: number) => db().bookPage.findMany({ where: { versionId }, orderBy: { n: "asc" } });

describe("pictures of the pages", () => {
  useApp();
  beforeEach(() => {
    vi.stubEnv("FILE_DIR", mkdtempSync(path.join(tmpdir(), "files-")));
    jobs = [];
    setQueueForTests({ send: async (job) => void jobs.push(job) });
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    setQueueForTests(null);
  });

  it("[003-AC33] makes a picture of every page of a new book and of a new version", async () => {
    const book = await draftBook();
    const first = await versionOf(book);
    expect(pageJobs()).toEqual([first.id]);

    await service(PageMaker).make(first.id);
    const pages = await pagesOf(first.id);
    expect(pages.map(({ n }) => n)).toEqual([1, 2, 3, 4]);
    for (const page of pages) {
      const { format, width, height } = await sharp(await fileStore().readAll(page.imageKey)).metadata();
      expect({ format, width, height }).toEqual({ format: "webp", width: page.width, height: page.height });
      expect(page.width).toBe(1400);
    }
    // Every picture shows its own page.
    const reds = await Promise.all(pages.map(async ({ imageKey }) => redOf(await fileStore().readAll(imageKey))));
    for (const [i, red] of reds.entries()) expect(Math.abs(red - (255 * (i + 1)) / 4), String(reds)).toBeLessThan(6);

    await addVersion(book, await upload(7));
    const second = await versionOf(book);
    expect(pageJobs()).toEqual([first.id, second.id]);
    await service(PageMaker).make(second.id);
    expect(await pagesOf(second.id)).toHaveLength(7);
    expect(await pagesOf(first.id)).toHaveLength(4);
  });

  it("[003-AC33] prepares books that were uploaded earlier, and only what is still missing", async () => {
    const categoryId = String(await literature());
    const [done, half, none] = [await draftBook({ title: "Якум", categoryId }), await draftBook({ title: "Дуюм", categoryId }), await draftBook({ title: "Сеюм", categoryId })];
    const ids = await Promise.all([done, half, none].map(async (book) => (await versionOf(book)).id));
    await service(PageMaker).make(ids[0]!);
    await service(PageMaker).make(ids[1]!);
    await db().bookPage.delete({ where: { versionId_n: { versionId: ids[1]!, n: 3 } } });

    jobs = [];
    await service(PageMaker).catchUp();
    // The newest first, and all of them after a book that is uploaded now.
    expect(jobs).toEqual([ids[2], ids[1]].map((versionId) => ({ name: "book.preparePages", data: { versionId }, later: true })));

    const put = vi.spyOn(fileStore(), "put");
    await service(PageMaker).make(ids[1]!);
    expect(await pagesOf(ids[1]!)).toHaveLength(4);
    expect(put).toHaveBeenCalledTimes(1);
  });

  it("[003-AC33] keeps the other pages when one cannot be drawn, and reports it so that the work is repeated", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { id } = await versionOf(await draftBook());
    const put = vi.spyOn(fileStore(), "put").mockRejectedValueOnce(new Error("disk"));
    await expect(service(PageMaker).make(id)).rejects.toThrow();
    expect((await pagesOf(id)).map(({ n }) => n)).toEqual([2, 3, 4]);
    put.mockRestore();
    await service(PageMaker).make(id);
    expect(await pagesOf(id)).toHaveLength(4);
  });

  it("[003-AC33] does not stop an upload when the queue does not answer", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    setQueueForTests({ send: async () => Promise.reject(new Error("down")) });
    expect(await draftBook()).toBeGreaterThan(0);
  });
});
