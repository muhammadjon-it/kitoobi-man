import { Injectable } from "@nestjs/common";
import { dushanbeDay, now } from "@/shared/clock";
import type { SessionUser } from "@/shared/roles";
import { AccessService } from "../catalog/access.service";
import { decideBookAccess } from "../catalog/book-access";
import { ChaptersService } from "../catalog/chapters.service";
import { coverColour } from "../catalog/cover-colour";
import { AppError } from "../common/errors";
import { isId, PrismaService } from "../prisma/prisma.service";

/** A place from a moment ago counts as read now: the time of its way here would else make it look older or newer than the next one. */
const MOMENT = 5;

const whole = (value: unknown): number => (typeof value === "number" && Number.isInteger(value) ? value : NaN);

/** Where each person stopped, and which books they have read to the end. */
@Injectable()
export class PlacesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly access: AccessService,
    private readonly chapters: ChaptersService,
  ) {}

  /** The page to open. A place in an older version leads to the same page of this one, or to its last (003-AC24). */
  async find(userId: number, bookId: number, version: { id: number; pages: number }): Promise<{ page: number; updated: boolean }> {
    const place = await this.prisma.readingPlace.findUnique({ where: { userId_bookId: { userId, bookId } } });
    return place ? { page: Math.min(place.page, version.pages), updated: place.versionId !== version.id } : { page: 1, updated: false };
  }

  /**
   * Keeps the place of the latest reading (003-D4). `page` to `through` are the pages on the screen.
   * A device that had no connection says how long ago it read: its own clock may be wrong.
   */
  async save(reader: SessionUser | null, bookId: number, body: Record<string, unknown>): Promise<void> {
    const arrived = now().getTime();
    await this.access.requireOpen(reader, bookId);
    const [versionId, page, through] = [whole(body.version), whole(body.page), whole(body.through)];
    // A version that readers do not see yet has a larger id than the current one.
    const { currentVersionId } = await this.prisma.book.findUniqueOrThrow({ where: { id: bookId }, select: { currentVersionId: true } });
    const known = isId(versionId) && versionId <= currentVersionId!;
    const version = known ? await this.prisma.bookVersion.findFirst({ where: { id: versionId, bookId }, select: { pages: true } }) : null;
    const ago = body.secondsAgo ?? 0;
    const good = version && page >= 1 && (through === page || through === page + 1) && through <= version.pages && typeof ago === "number" && ago >= 0 && ago < 1e9;
    if (!good) throw new AppError("validation");

    const userId = reader!.id;
    const readAt = new Date(ago < MOMENT ? arrived : arrived - ago * 1000);
    // One statement, so two devices at the same moment cannot put the earlier place over the later one.
    await this.prisma.$executeRaw`
      insert into reading_positions (user_id, book_id, version_id, page, read_at) values (${userId}, ${bookId}, ${versionId}, ${page}, ${readAt})
      on conflict (user_id, book_id) do update set version_id = excluded.version_id, page = excluded.page, read_at = excluded.read_at
      where reading_positions.read_at <= excluded.read_at`;
    if (through === version.pages) await this.prisma.finishedBook.createMany({ data: { userId, bookId, finishedAt: readAt }, skipDuplicates: true });
  }

  /** Every book the person has begun, the last one first; also those that are closed now, without a way in (003-AC52). */
  async mine(reader: SessionUser) {
    const day = dushanbeDay();
    const places = await this.prisma.readingPlace.findMany({
      where: { userId: reader.id },
      orderBy: { readAt: "desc" },
      include: { book: { include: { versions: { select: { id: true, pages: true, coverKey: true } }, finished: { where: { userId: reader.id } } } } },
    });
    return Promise.all(
      places.map(async ({ book, page: last }) => {
        const version = book.versions.find(({ id }) => id === book.currentVersionId)!;
        const page = Math.min(last, version.pages);
        const access = decideBookAccess(reader, book, { day, started: true });
        return {
          id: book.id,
          title: book.title,
          author: book.author,
          colour: await coverColour(version.coverKey),
          page,
          pages: version.pages,
          chapter: (await this.chapters.forReaders(book.id)).findLast(({ startPage }) => startPage <= page)?.title ?? null,
          finished: book.finished.length > 0,
          closed: access.open ? null : access.reasons[0]!.code,
        };
      }),
    );
  }
}
