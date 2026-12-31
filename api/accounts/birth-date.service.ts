import { Injectable } from "@nestjs/common";
import { dushanbeDay } from "@/shared/clock";
import type { SessionUser } from "@/shared/roles";
import { AppError } from "../common/errors";
import { fromDay, isId, PrismaService, toDay, unlessTaken } from "../prisma/prisma.service";
import { birthDateProblem } from "./rules";

export type RequestStatus = "pending" | "approved" | "rejected" | "applied";

const reasonProblem = (text: string) => (!text ? "required" : text.length > 500 ? "long" : null);

@Injectable()
export class BirthDateService {
  constructor(private readonly prisma: PrismaService) {}

  async ask(user: SessionUser, input: { birthDate: string; reason: string }): Promise<void> {
    const reason = input.reason.trim();
    const fields: Record<string, string> = {};
    const wrongDate = birthDateProblem(input.birthDate, dushanbeDay()) ?? (input.birthDate === user.birthDate ? "same" : null);
    if (wrongDate) fields.birthDate = wrongDate;
    const wrongReason = reasonProblem(reason);
    if (wrongReason) fields.reason = wrongReason;
    if (Object.keys(fields).length > 0) throw new AppError("validation", fields);
    const data = { userId: user.id, oldDate: fromDay(user.birthDate), newDate: fromDay(input.birthDate), reason };
    // A unique index allows one open request per person.
    if (!(await unlessTaken(this.prisma.birthRequest.create({ data })))) throw new AppError("conflict");
  }

  /** What the reader's profile shows; a used request is over. */
  async mine(userId: number) {
    const last = await this.prisma.birthRequest.findFirst({ where: { userId }, orderBy: { id: "desc" } });
    if (!last || last.status === "applied") return null;
    return { status: last.status as Exclude<RequestStatus, "applied">, newDate: toDay(last.newDate), answer: last.answer };
  }

  /** Sets the allowed date, once (001-AC72). Books open and close by it at once, because access is always counted anew. */
  async apply(userId: number): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const [allowed] = await tx.birthRequest.updateManyAndReturn({ where: { userId, status: "approved" }, data: { status: "applied" } });
      if (!allowed) throw new AppError("conflict");
      await tx.user.update({ where: { id: userId }, data: { birthDate: allowed.newDate } });
    });
  }

  /** For admins and the owner: the name, both dates and the reason, and nothing else about the person. */
  async waiting() {
    const rows = await this.prisma.birthRequest.findMany({
      where: { status: "pending" },
      include: { user: { select: { firstName: true, lastName: true } } },
      orderBy: { id: "asc" },
    });
    return rows.map(({ id, user, oldDate, newDate, reason }) => ({ id, ...user, oldDate: toDay(oldDate), newDate: toDay(newDate), reason }));
  }

  async decide(adminId: number, input: { id: number; approve: boolean; answer: string }): Promise<void> {
    const answer = input.answer.trim();
    const wrong = input.approve ? null : reasonProblem(answer);
    if (wrong) throw new AppError("validation", { answer: wrong });
    const data = { status: input.approve ? "approved" : "rejected", answer: input.approve ? null : answer, decidedBy: adminId };
    const { count } = isId(input.id) ? await this.prisma.birthRequest.updateMany({ where: { id: input.id, status: "pending" }, data }) : { count: 0 };
    // Somebody else has answered it meanwhile.
    if (count === 0) throw new AppError("conflict");
  }
}
