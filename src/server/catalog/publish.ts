import { and, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { books } from "@/db/schema";
import { AppError } from "../errors";
import { latestVersion, readerChapters } from "./chapters";

/** A book enters the catalogue only with confirmed chapters and the owner's word that it is allowed (AC37, AC38). */
export async function publishBook(bookId: number, permission: boolean): Promise<void> {
  await latestVersion(bookId); // Refuses a book that does not exist.
  const fields: Record<string, string> = {};
  if ((await readerChapters(bookId)).length === 0) fields.chapters = "unconfirmed";
  if (!permission) fields.permission = "required";
  if (Object.keys(fields).length > 0) throw new AppError("validation", fields);
  await getDb().update(books).set({ status: "published", hasPermission: true }).where(eq(books.id, bookId));
}

export async function hideBook(bookId: number): Promise<void> {
  await latestVersion(bookId);
  const hidden = await getDb()
    .update(books)
    .set({ status: "hidden" })
    .where(and(eq(books.id, bookId), eq(books.status, "published")))
    .returning({ id: books.id });
  if (hidden.length === 0) throw new AppError("conflict");
}
