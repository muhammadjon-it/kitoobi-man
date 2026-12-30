import { and, asc, desc, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { birthChangeRequests as requests, users } from "@/db/schema";
import { dushanbeDay } from "../clock";
import { AppError } from "../errors";
import { birthDateProblem } from "./rules";
import type { SessionUser } from "./sessions";

const reasonProblem = (text: string) => (!text ? "required" : text.length > 500 ? "long" : null);

export async function askForBirthDate(user: SessionUser, input: { birthDate: string; reason: string }): Promise<void> {
  const reason = input.reason.trim();
  const fields: Record<string, string> = {};
  const wrongDate = birthDateProblem(input.birthDate, dushanbeDay()) ?? (input.birthDate === user.birthDate ? "same" : null);
  if (wrongDate) fields.birthDate = wrongDate;
  const wrongReason = reasonProblem(reason);
  if (wrongReason) fields.reason = wrongReason;
  if (Object.keys(fields).length > 0) throw new AppError("validation", fields);
  const added = await getDb()
    .insert(requests)
    .values({ userId: user.id, oldDate: user.birthDate, newDate: input.birthDate, reason })
    .onConflictDoNothing()
    .returning({ id: requests.id });
  if (added.length === 0) throw new AppError("conflict");
}

/** What the reader's profile shows; a used request is over. */
export async function myRequest(userId: number) {
  const [last] = await getDb()
    .select({ status: requests.status, newDate: requests.newDate, answer: requests.answer })
    .from(requests)
    .where(eq(requests.userId, userId))
    .orderBy(desc(requests.id))
    .limit(1);
  return last && last.status !== "applied" ? last : null;
}

/** Sets the allowed date, once (AC72). Books open and close by it at once, because access is always counted anew. */
export async function applyBirthDate(userId: number): Promise<void> {
  await getDb().transaction(async (tx) => {
    const [allowed] = await tx
      .update(requests)
      .set({ status: "applied" })
      .where(and(eq(requests.userId, userId), eq(requests.status, "approved")))
      .returning({ newDate: requests.newDate });
    if (!allowed) throw new AppError("conflict");
    await tx.update(users).set({ birthDate: allowed.newDate }).where(eq(users.id, userId));
  });
}

/** For admins and the owner: the name, both dates and the reason, and nothing else about the person. */
export function waitingRequests() {
  return getDb()
    .select({ id: requests.id, firstName: users.firstName, lastName: users.lastName, oldDate: requests.oldDate, newDate: requests.newDate, reason: requests.reason })
    .from(requests)
    .innerJoin(users, eq(users.id, requests.userId))
    .where(eq(requests.status, "pending"))
    .orderBy(asc(requests.id));
}

export async function decideRequest(adminId: number, input: { id: number; approve: boolean; answer: string }): Promise<void> {
  const answer = input.answer.trim();
  const wrong = input.approve ? null : reasonProblem(answer);
  if (wrong) throw new AppError("validation", { answer: wrong });
  const known = Number.isInteger(input.id) && input.id > 0 && input.id < 2 ** 31;
  const decided = known
    ? await getDb()
        .update(requests)
        .set({ status: input.approve ? "approved" : "rejected", answer: input.approve ? null : answer, decidedBy: adminId })
        .where(and(eq(requests.id, input.id), eq(requests.status, "pending")))
        .returning({ id: requests.id })
    : [];
  // Somebody else has answered it meanwhile.
  if (decided.length === 0) throw new AppError("conflict");
}
