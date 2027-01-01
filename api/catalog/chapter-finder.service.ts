import { Injectable } from "@nestjs/common";
import { fileStore } from "../files/file-store";
import { jobQueue } from "../jobs";
import { openPdf } from "../pdf/reader";
import { pageTexts } from "../pdf/text";
import { ai, type FoundChapter } from "../ports/ai";
import { PrismaService } from "../prisma/prisma.service";
import type { ChaptersState } from "./chapters.service";

@Injectable()
export class ChapterFinder {
  constructor(private readonly prisma: PrismaService) {}

  /** Asks the worker for chapters, after an upload or when the owner retries. */
  async request(versionId: number): Promise<void> {
    await this.setState(versionId, "waiting");
    try {
      await jobQueue().send({ name: "book.findChapters", data: { versionId } });
    } catch {
      console.error("Job queue is down");
      await this.setState(versionId, "failed");
    }
  }

  /** The worker's job. It never touches chapters that already exist, such as ones the owner typed meanwhile. */
  async find(versionId: number): Promise<void> {
    const version = await this.prisma.bookVersion.findUnique({ where: { id: versionId } });
    if (!version) return;
    let found: FoundChapter[];
    try {
      const pages = await readPages(version.fileKey);
      found = accept(await ai().findChapters(pages), pages.length);
    } catch (error) {
      console.error("Finding chapters failed:", versionId, error instanceof Error ? error.name : "unknown");
      return this.setState(versionId, "failed");
    }
    if (found.length === 0) return this.setState(versionId, "nothing");

    await this.prisma.$transaction(async (tx) => {
      // An empty list, saved before the retry, is not chapters and must not hide the found ones.
      const { count: emptied } = await tx.chapterSet.deleteMany({ where: { versionId, chapters: { none: {} } } });
      if (emptied > 0 || (await tx.chapterSet.count({ where: { versionId } })) === 0) {
        await tx.chapterSet.create({ data: { versionId, status: "draft", chapters: { create: found.map((chapter, i) => ({ n: i + 1, ...chapter })) } } });
      }
      await tx.bookVersion.update({ where: { id: versionId }, data: { chaptersState: "found" } });
    });
  }

  private async setState(versionId: number, chaptersState: ChaptersState): Promise<void> {
    await this.prisma.bookVersion.updateMany({ where: { id: versionId }, data: { chaptersState } });
  }
}

/** Every chapter starts on a page of the book, later than the one before (001-D10). */
function accept(found: FoundChapter[], pages: number): FoundChapter[] {
  const clean = found.map(({ title, startPage }) => ({ title: title.trim().replace(/\s+/g, " ").slice(0, 200), startPage }));
  const good = clean.every(({ title, startPage }, i) => title && Number.isInteger(startPage) && startPage >= 1 && startPage <= pages && (i === 0 || startPage > clean[i - 1]!.startPage));
  return good ? clean : [];
}

async function readPages(fileKey: string): Promise<string[]> {
  const pdf = await openPdf(new Uint8Array(await fileStore().readAll(fileKey)));
  try {
    return await pageTexts(pdf);
  } finally {
    await pdf.close();
  }
}
