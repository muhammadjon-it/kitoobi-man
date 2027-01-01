import { Injectable } from "@nestjs/common";
import { dushanbeDay, turnsOn } from "@/shared/clock";
import type { SessionUser } from "@/shared/roles";
import { AppError } from "../common/errors";
import { isId, PrismaService } from "../prisma/prisma.service";
import { type Access, decideBookAccess, refusedFor } from "./book-access";

/** Every route that returns anything made from a book asks here first (ADR-0004). */
@Injectable()
export class AccessService {
  constructor(private readonly prisma: PrismaService) {}

  /** For the cover and the data, which guests and younger readers see too; refuses only a book they must not know of. */
  async requireKnown(viewer: SessionUser | null, bookId: number): Promise<Access> {
    const book = isId(bookId) ? await this.prisma.book.findUnique({ where: { id: bookId }, select: { status: true, age: true } }) : null;
    const started = viewer !== null && book?.status === "hidden" && (await this.prisma.readingPlace.count({ where: { userId: viewer.id, bookId } })) > 0;
    const access = decideBookAccess(viewer, book, { day: dushanbeDay(), started });
    if (refusedFor(access, "not_found")) throw new AppError("not_found");
    return access;
  }

  /** For the text and everything made from it. */
  async requireOpen(viewer: SessionUser | null, bookId: number): Promise<void> {
    const access = await this.requireKnown(viewer, bookId);
    if (access.open) return;
    const age = access.reasons.find((reason) => reason.code === "age")?.age;
    const opens = viewer && age !== undefined ? { opens: turnsOn(viewer.birthDate, age) } : {};
    throw new AppError(refusedFor(access, "guest") ? "auth_required" : "forbidden", undefined, { reasons: access.reasons, ...opens });
  }
}
