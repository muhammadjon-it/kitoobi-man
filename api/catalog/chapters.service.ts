import { Injectable } from "@nestjs/common";
import { now } from "@/shared/clock";
import { AppError } from "../common/errors";
import { isId, PrismaService } from "../prisma/prisma.service";

export type Chapter = { title: string; startPage: number };
export type ChaptersState = "waiting" | "found" | "nothing" | "failed";
type SetStatus = "draft" | "confirmed";

@Injectable()
export class ChaptersService {
  constructor(private readonly prisma: PrismaService) {}

  /** The newest version: the one the owner works on. Refuses a book that does not exist. */
  async latestVersion(bookId: number) {
    const version = isId(bookId) ? await this.prisma.bookVersion.findFirst({ where: { bookId }, orderBy: { n: "desc" } }) : null;
    if (!version) throw new AppError("not_found");
    return version;
  }

  /** What readers see: the confirmed chapters of the current version (001-D8). */
  async forReaders(bookId: number): Promise<Chapter[]> {
    const book = await this.prisma.book.findUnique({ where: { id: bookId }, select: { currentVersionId: true } });
    return book?.currentVersionId ? ((await this.list(book.currentVersionId, "confirmed")) ?? []) : [];
  }

  async forEditor(bookId: number) {
    const version = await this.latestVersion(bookId);
    const draft = await this.list(version.id, "draft");
    const confirmed = draft ? null : await this.list(version.id, "confirmed");
    return { state: version.chaptersState as ChaptersState, pages: version.pages, chapters: draft ?? confirmed ?? [], confirmed: confirmed !== null };
  }

  async saveDraft(bookId: number, input: unknown): Promise<void> {
    const version = await this.latestVersion(bookId);
    const list = checkChapters(input, version.pages);
    await this.prisma.$transaction([
      this.prisma.chapterSet.deleteMany({ where: { versionId: version.id, status: "draft" } }),
      this.prisma.chapterSet.create({ data: { versionId: version.id, status: "draft", chapters: { create: list.map((chapter, i) => ({ n: i + 1, ...chapter })) } } }),
    ]);
  }

  /** Readers get the draft, and the newest version becomes the current one (001-AC36, 001-AC40). */
  async confirm(bookId: number): Promise<void> {
    const version = await this.latestVersion(bookId);
    const draft = await this.list(version.id, "draft");
    if (!draft && (await this.list(version.id, "confirmed"))) return;
    if (!draft?.length) throw new AppError("validation", { chapters: "required" });

    const versionId = version.id;
    await this.prisma.$transaction([
      this.prisma.chapterSet.deleteMany({ where: { versionId, status: "confirmed" } }),
      this.prisma.chapterSet.updateMany({ where: { versionId, status: "draft" }, data: { status: "confirmed" } }),
      this.prisma.bookVersion.update({ where: { id: versionId }, data: { confirmedAt: version.confirmedAt ?? now() } }),
      this.prisma.book.update({ where: { id: bookId }, data: { currentVersionId: versionId } }),
    ]);
  }

  /** `null` when the version has no such set; an empty draft is a set too. */
  private async list(versionId: number, status: SetStatus): Promise<Chapter[] | null> {
    const set = await this.prisma.chapterSet.findUnique({
      where: { versionId_status: { versionId, status } },
      select: { chapters: { select: { title: true, startPage: true }, orderBy: { n: "asc" } } },
    });
    return set && set.chapters;
  }
}

/** The rows of the editor in the order of their pages, or a refusal that names every wrong row. */
function checkChapters(input: unknown, pages: number): Chapter[] {
  if (!Array.isArray(input) || input.length > 500) throw new AppError("validation", { chapters: "invalid" });
  const fields: Record<string, string> = {};
  const list = input.map((item, index) => {
    const { title, startPage } = (item ?? {}) as Record<string, unknown>;
    const clean = typeof title === "string" ? title.trim().replace(/\s+/g, " ") : "";
    const page = typeof startPage === "number" ? startPage : NaN;
    if (!clean || clean.length > 200) fields[index] = "title";
    else if (!Number.isInteger(page) || page < 1 || page > pages) fields[index] = "page";
    return { title: clean, startPage: page };
  });
  if (Object.keys(fields).length > 0) throw new AppError("validation", fields);
  return list.sort((a, b) => a.startPage - b.startPage);
}
