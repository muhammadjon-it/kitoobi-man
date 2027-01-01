import { Injectable } from "@nestjs/common";
import { AppError } from "../common/errors";
import type { Prisma } from "../prisma/generated/client";
import { isId, PrismaService, unlessTaken } from "../prisma/prisma.service";
import { type BookInput, checkBook } from "./book-rules";
import { ChapterFinder } from "./chapter-finder.service";
import { ChaptersService } from "./chapters.service";
import { DictionariesService } from "./dictionaries.service";
import { PageMaker } from "./page-maker.service";
import { findUpload } from "./uploads";

export type BookStatus = "draft" | "published" | "hidden";

/** The work of the owner on books: making, changing, publishing and hiding them. */
@Injectable()
export class BooksService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly dictionaries: DictionariesService,
    private readonly chapters: ChaptersService,
    private readonly finder: ChapterFinder,
    private readonly pictures: PageMaker,
  ) {}

  /** All books of every status, newest first, or the ones that fit. */
  async list(where: Prisma.BookWhereInput = {}) {
    const books = await this.prisma.book.findMany({ where, include: { versions: true }, orderBy: { id: "desc" } });
    return books.map(({ versions, status, searchText, dedupeKey, createdAt, ...book }) => {
      void [searchText, dedupeKey, createdAt];
      const { pages, coverKey } = versions.find(({ id }) => id === book.currentVersionId)!;
      return { ...book, status: status as BookStatus, pages, coverKey };
    });
  }

  async find(id: number) {
    return isId(id) ? ((await this.list({ id }))[0] ?? null) : null;
  }

  async create(input: BookInput & { uploadId: string }): Promise<{ id: number }> {
    const row = checkBook(input, await this.dictionaries.list());
    const upload = await findUpload(input.uploadId);
    const made = await unlessTaken(
      this.prisma.$transaction(async (tx) => {
        const { id, versions } = await tx.book.create({ data: { ...row, versions: { create: { n: 1, ...upload } } }, include: { versions: true } });
        const versionId = versions[0]!.id;
        await tx.book.update({ where: { id }, data: { currentVersionId: versionId } });
        return { id, versionId };
      }),
    );
    if (!made) throw await this.sameBook(row.dedupeKey);
    await this.finder.request(made.versionId);
    await this.pictures.request(made.versionId);
    return { id: made.id };
  }

  /** Who may open the book is always counted from these data, so a new age works at once (001-AC44). */
  async update(id: number, input: BookInput): Promise<{ id: number }> {
    await this.chapters.latestVersion(id);
    const data = checkBook(input, await this.dictionaries.list());
    if (!(await unlessTaken(this.prisma.book.update({ where: { id }, data })))) throw await this.sameBook(data.dedupeKey);
    return { id };
  }

  /** A book enters the catalogue only with confirmed chapters and the owner's word that it is allowed (001-AC37, 001-AC38). */
  async publish(id: number, permission: boolean): Promise<void> {
    await this.chapters.latestVersion(id);
    const fields: Record<string, string> = {};
    if ((await this.chapters.forReaders(id)).length === 0) fields.chapters = "unconfirmed";
    if (!permission) fields.permission = "required";
    if (Object.keys(fields).length > 0) throw new AppError("validation", fields);
    await this.prisma.book.update({ where: { id }, data: { status: "published", hasPermission: true } });
  }

  async hide(id: number): Promise<void> {
    await this.chapters.latestVersion(id);
    const { count } = await this.prisma.book.updateMany({ where: { id, status: "published" }, data: { status: "hidden" } });
    if (count === 0) throw new AppError("conflict");
  }

  /** The screen offers to add a new version to the book that is already there (001-AC32). */
  private async sameBook(dedupeKey: string): Promise<AppError> {
    const book = await this.prisma.book.findUnique({ where: { dedupeKey }, select: { id: true } });
    return new AppError("conflict", { title: "exists" }, { bookId: book?.id });
  }
}
