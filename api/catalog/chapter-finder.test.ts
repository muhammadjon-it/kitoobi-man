import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { makePdf } from "../test/make-pdf";
import { setQueueForTests, type Job } from "../jobs";
import { takePdf } from "../pdf/intake";
import { setAiForTests, type FoundChapter } from "../ports/ai";
import { db, useApp } from "../test/app";
import { confirmChapters, createBook, editorChapters, findChaptersFor, readerChapters, requestChapters, saveDraft, saveEntry } from "../test/services";


let jobs: Job[] = [];
const PAGES = ["Боби 1. Ќалам", "матн", "Боби 2. Ѓоз", "матн"];

async function uploadBook(): Promise<number> {
  const data = makePdf(PAGES);
  const upload = await takePdf(new Blob([new Uint8Array(data)]).stream(), data.length);
  const category = await saveEntry("categories", { nameTg: "Адабиёт", nameRu: "Литература", nameEn: "Literature" });
  const { id } = await createBook({ uploadId: upload.id, title: "Китоб", author: "Муаллиф", year: "2024", categoryId: String(category.id), lang: "tg", age: "6", grade: "", subjectId: "" });
  const [version] = await db().bookVersion.findMany({ where: { bookId: id } });
  return version!.id;
}

const state = async (versionId: number) => (await db().bookVersion.findUnique({ where: { id: versionId } }))!.chaptersState;
const saved = () => db().chapter.findMany({ select: { n: true, title: true, startPage: true }, orderBy: { n: "asc" } });
const answer = (found: FoundChapter[]) => setAiForTests({ findChapters: async () => found });

describe("finding chapters", () => {
  useApp();
  beforeEach(() => {
    vi.stubEnv("FILE_DIR", mkdtempSync(path.join(tmpdir(), "files-")));
    jobs = [];
    setQueueForTests({ send: async (job) => void (job.name === "book.findChapters" && jobs.push(job)) });
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    setQueueForTests(null);
    setAiForTests(null);
  });

  it("[001-AC34] proposes chapters with a title and a first page after an upload", async () => {
    const versionId = await uploadBook();
    expect(jobs).toEqual([{ name: "book.findChapters", data: { versionId } }]);
    expect(await state(versionId)).toBe("waiting");

    let seen: string[] = [];
    setAiForTests({
      findChapters: async (pages) => {
        seen = pages;
        return [{ title: " Қалам ", startPage: 1 }, { title: "Ғоз", startPage: 3 }];
      },
    });
    await findChaptersFor(versionId);

    expect(seen).toEqual(["Боби 1. Қалам", "матн", "Боби 2. Ғоз", "матн"]);
    expect(await saved()).toEqual([{ n: 1, title: "Қалам", startPage: 1 }, { n: 2, title: "Ғоз", startPage: 3 }]);
    expect(await db().chapterSet.findMany()).toMatchObject([{ versionId, status: "draft" }]);
    expect(await state(versionId)).toBe("found");
  });

  it("[001-AC35] says that AI found nothing and offers a retry", async () => {
    const versionId = await uploadBook();
    for (const wrong of [[], [{ title: "А", startPage: 9 }], [{ title: "А", startPage: 3 }, { title: "Б", startPage: 2 }], [{ title: " ", startPage: 1 }]]) {
      answer(wrong);
      await findChaptersFor(versionId);
      expect(await state(versionId)).toBe("nothing");
      expect(await saved()).toEqual([]);
      await requestChapters(versionId);
      expect(await state(versionId)).toBe("waiting");
    }

    setAiForTests({ findChapters: async () => Promise.reject(new Error("no access")) });
    await findChaptersFor(versionId);
    expect(await state(versionId)).toBe("failed");

    await requestChapters(versionId);
    expect(jobs.at(-1)).toEqual({ name: "book.findChapters", data: { versionId } });
    answer([{ title: "Ҳама", startPage: 1 }]);
    await findChaptersFor(versionId);
    expect(await state(versionId)).toBe("found");
  });

  it("[001-AC35] shows the chapters of a retry also after the owner saved an empty list, and never replaces typed ones", async () => {
    const versionId = await uploadBook();
    const { bookId } = (await db().bookVersion.findUnique({ where: { id: versionId } }))!;
    await saveDraft(bookId, []);
    answer([{ title: "Ҳама", startPage: 1 }]);
    await findChaptersFor(versionId);
    expect(await editorChapters(bookId)).toMatchObject({ state: "found", chapters: [{ title: "Ҳама", startPage: 1 }] });

    await saveDraft(bookId, [{ title: "Дастӣ", startPage: 2 }]);
    await findChaptersFor(versionId);
    expect(await editorChapters(bookId)).toMatchObject({ chapters: [{ title: "Дастӣ", startPage: 2 }] });

    // Readers keep the confirmed list; the found one waits as a draft.
    await confirmChapters(bookId);
    await saveDraft(bookId, []);
    await findChaptersFor(versionId);
    expect(await editorChapters(bookId)).toMatchObject({ confirmed: false, chapters: [{ title: "Ҳама", startPage: 1 }] });
    expect(await readerChapters(bookId)).toEqual([{ title: "Дастӣ", startPage: 2 }]);
  });

  it("[001-AC35] leaves the upload in place when the queue is down", async () => {
    setQueueForTests({ send: async () => Promise.reject(new Error("down")) });
    expect(await state(await uploadBook())).toBe("failed");
  });
});
