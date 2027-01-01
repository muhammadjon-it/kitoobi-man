import { Injectable } from "@nestjs/common";
import { AppError } from "../common/errors";
import { PrismaService } from "../prisma/prisma.service";
import { ChapterFinder } from "./chapter-finder.service";
import { ChaptersService } from "./chapters.service";
import { PageMaker } from "./page-maker.service";
import { findUpload } from "./uploads";

@Injectable()
export class VersionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly chapters: ChaptersService,
    private readonly finder: ChapterFinder,
    private readonly pictures: PageMaker,
  ) {}

  /** Readers keep the current version until the chapters of this one are confirmed (001-AC40). */
  async add(bookId: number, input: { uploadId: string; note: string }): Promise<{ n: number }> {
    await this.chapters.latestVersion(bookId);
    const note = input.note.trim();
    if (!note || note.length > 1000) throw new AppError("validation", { note: note ? "long" : "required" });
    const upload = await findUpload(input.uploadId);
    const version = await this.prisma.$transaction(async (tx) => {
      // Two uploads at the same moment wait for each other here and get different numbers.
      await tx.$queryRaw`select id from books where id = ${bookId} for update`;
      const last = await tx.bookVersion.aggregate({ where: { bookId }, _max: { n: true } });
      return tx.bookVersion.create({ data: { bookId, n: (last._max.n ?? 0) + 1, note, ...upload } });
    });
    await this.finder.request(version.id);
    await this.pictures.request(version.id);
    return { n: version.n };
  }

  /** What readers see, newest first: only versions that have been theirs. The first one has no note. */
  async forReaders(bookId: number) {
    return (await this.list(bookId)).flatMap(({ n, note, confirmedAt }) => (confirmedAt ? [{ n, note, date: confirmedAt }] : []));
  }

  /** What the owner sees: also versions whose chapters are not confirmed yet. */
  async forOwner(bookId: number) {
    return (await this.list(bookId)).map(({ id, n, note, confirmedAt, createdAt }) => ({ id, n, note, date: confirmedAt ?? createdAt, waiting: confirmedAt === null }));
  }

  private list(bookId: number) {
    return this.prisma.bookVersion.findMany({ where: { bookId }, orderBy: { n: "desc" } });
  }
}
