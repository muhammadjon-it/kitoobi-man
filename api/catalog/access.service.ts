import { Injectable } from "@nestjs/common";
import { dushanbeDay } from "@/shared/clock";
import { AppError } from "../common/errors";
import { isId, PrismaService } from "../prisma/prisma.service";
import { type Access, decideBookAccess, refusedFor, type Viewer } from "./book-access";

/** Every route that returns anything made from a book asks here first (ADR-0004). */
@Injectable()
export class AccessService {
  constructor(private readonly prisma: PrismaService) {}

  /** For the cover and the data, which guests and younger readers see too; refuses only a book they must not know of. */
  async requireKnown(viewer: Viewer, bookId: number): Promise<Access> {
    const book = isId(bookId) ? await this.prisma.book.findUnique({ where: { id: bookId }, select: { status: true, age: true } }) : null;
    const access = decideBookAccess(viewer, book, { day: dushanbeDay() });
    if (refusedFor(access, "not_found")) throw new AppError("not_found");
    return access;
  }

  /** For the text and everything made from it. */
  async requireOpen(viewer: Viewer, bookId: number): Promise<void> {
    const access = await this.requireKnown(viewer, bookId);
    if (!access.open) throw new AppError(refusedFor(access, "guest") ? "auth_required" : "forbidden", undefined, { reasons: access.reasons });
  }
}
