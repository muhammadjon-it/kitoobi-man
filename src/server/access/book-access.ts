import { eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { books } from "@/db/schema";
import type { SessionUser } from "../accounts/sessions";
import { ageOn, dushanbeDay } from "../clock";
import { AppError } from "../errors";

export type Viewer = Pick<SessionUser, "role" | "birthDate"> | null;
export type AccessReason = { code: "not_found" } | { code: "guest" } | { code: "age"; age: number };
export type Access = { open: true } | { open: false; reasons: AccessReason[] };
type Book = Pick<typeof books.$inferSelect, "status" | "age">;

/** The one place that decides who may open a book (ADR-0004). Later parts add their facts and reasons here. */
export function decideBookAccess(viewer: Viewer, book: Book | null, facts: { day: string }): Access {
  if (viewer?.role === "owner" && book) return { open: true };
  // Nobody else learns that a draft or a hidden book exists.
  if (book?.status !== "published") return { open: false, reasons: [{ code: "not_found" }] };
  if (!viewer) return { open: false, reasons: [{ code: "guest" }] };
  if (ageOn(viewer.birthDate, facts.day) < book.age) return { open: false, reasons: [{ code: "age", age: book.age }] };
  return { open: true };
}

export async function bookAccess(viewer: Viewer, bookId: number): Promise<Access> {
  const known = Number.isInteger(bookId) && bookId > 0 && bookId < 2 ** 31;
  const [book] = known ? await getDb().select({ status: books.status, age: books.age }).from(books).where(eq(books.id, bookId)) : [];
  return decideBookAccess(viewer, book ?? null, { day: dushanbeDay() });
}

/** For the cover and the data, which guests and younger readers see too; refuses only a book they must not know of. */
export async function requireKnownBook(viewer: Viewer, bookId: number): Promise<Access> {
  const access = await bookAccess(viewer, bookId);
  if (!access.open && access.reasons.some((reason) => reason.code === "not_found")) throw new AppError("not_found");
  return access;
}

/** For everything made from the text of a book. */
export async function requireBookAccess(viewer: Viewer, bookId: number): Promise<void> {
  const access = await requireKnownBook(viewer, bookId);
  if (access.open) return;
  const guest = access.reasons.some((reason) => reason.code === "guest");
  throw new AppError(guest ? "auth_required" : "forbidden", undefined, { reasons: access.reasons });
}
