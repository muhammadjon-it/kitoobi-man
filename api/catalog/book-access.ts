import { ageOn } from "@/shared/clock";
import type { SessionUser } from "@/shared/roles";

export type Viewer = Pick<SessionUser, "role" | "birthDate"> | null;
export type AccessReason = { code: "not_found" } | { code: "guest" } | { code: "hidden_started" } | { code: "age"; age: number };
export type Access = { open: true } | { open: false; reasons: AccessReason[] };

/** The one place that decides who may open a book (ADR-0004). Later parts add their facts and reasons here. */
export function decideBookAccess(viewer: Viewer, book: { status: string; age: number } | null, facts: { day: string; started?: boolean }): Access {
  if (viewer?.role === "owner" && book) return { open: true };
  // Who has begun a book that was hidden later keeps the place in it (003-AC52).
  if (viewer && book?.status === "hidden" && facts.started) return { open: false, reasons: [{ code: "hidden_started" }] };
  // Nobody else learns that a draft or a hidden book exists.
  if (book?.status !== "published") return { open: false, reasons: [{ code: "not_found" }] };
  if (!viewer) return { open: false, reasons: [{ code: "guest" }] };
  if (ageOn(viewer.birthDate, facts.day) < book.age) return { open: false, reasons: [{ code: "age", age: book.age }] };
  return { open: true };
}

export const refusedFor = (access: Access, code: AccessReason["code"]): boolean => !access.open && access.reasons.some((reason) => reason.code === code);
