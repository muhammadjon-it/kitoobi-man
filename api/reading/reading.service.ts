import { Injectable } from "@nestjs/common";
import type { SessionUser } from "@/shared/roles";
import { AccessService } from "../catalog/access.service";
import { ChaptersService } from "../catalog/chapters.service";
import { AppError } from "../common/errors";
import { fileStore } from "../files/file-store";
import { isId, PrismaService } from "../prisma/prisma.service";
import { PlacesService } from "./places.service";

@Injectable()
export class ReadingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly access: AccessService,
    private readonly chapters: ChaptersService,
    private readonly places: PlacesService,
  ) {}

  /** What the reader needs to show a book. */
  async open(reader: SessionUser | null, bookId: number) {
    await this.access.requireOpen(reader, bookId);
    const { title, version } = await this.current(bookId);
    return { book: { id: bookId, title }, version: version.id, pages: version.pages, chapters: await this.chapters.forReaders(bookId), place: await this.places.find(reader!.id, bookId, version) };
  }

  /** `opened` is the version on the reader's screen: pages of two versions must not mix. */
  async page(reader: SessionUser | null, bookId: number, n: number, opened: number | null): Promise<Buffer> {
    await this.access.requireOpen(reader, bookId);
    const { version } = await this.current(bookId);
    if (opened !== null && opened !== version.id) throw new AppError("conflict");
    if (!isId(n) || n > version.pages) throw new AppError("not_found");
    const page = await this.prisma.bookPage.findUnique({ where: { versionId_n: { versionId: version.id, n } } });
    if (!page) throw new AppError("service_down", undefined, { preparing: true });
    return fileStore().readAll(page.imageKey);
  }

  /** The version readers see now. */
  private async current(bookId: number) {
    const book = await this.prisma.book.findUniqueOrThrow({ where: { id: bookId }, select: { title: true, currentVersionId: true } });
    const version = await this.prisma.bookVersion.findUniqueOrThrow({ where: { id: book.currentVersionId! }, select: { id: true, pages: true } });
    return { title: book.title, version };
  }
}
