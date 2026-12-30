import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { bookVersions, books } from "@/db/schema";
import { requestChapters } from "../ai/find-chapters";
import { AppError } from "../errors";
import { latestVersion } from "./chapters";
import { findUpload } from "./uploads";

/** Readers keep the current version until the chapters of this one are confirmed (AC40). */
export async function addVersion(bookId: number, input: { uploadId: string; note: string }): Promise<{ n: number }> {
  await latestVersion(bookId); // Refuses a book that does not exist.
  const note = input.note.trim();
  if (!note || note.length > 1000) throw new AppError("validation", { note: note ? "long" : "required" });
  const upload = await findUpload(input.uploadId);
  const version = await getDb().transaction(async (tx) => {
    // Two uploads at the same moment wait for each other here and get different numbers.
    await tx.select({ id: books.id }).from(books).where(eq(books.id, bookId)).for("update");
    const [last] = await tx.select({ n: bookVersions.n }).from(bookVersions).where(eq(bookVersions.bookId, bookId)).orderBy(desc(bookVersions.n)).limit(1);
    const [added] = await tx
      .insert(bookVersions)
      .values({ bookId, n: last!.n + 1, note, ...upload })
      .returning({ id: bookVersions.id, n: bookVersions.n });
    return added!;
  });
  await requestChapters(version.id);
  return { n: version.n };
}

const rows = (bookId: number) => getDb().select().from(bookVersions).where(eq(bookVersions.bookId, bookId)).orderBy(desc(bookVersions.n));

export type HistoryEntry = { n: number; note: string | null; date: Date };

/** What readers see, newest first: only versions that have been theirs. The first one has no note. */
export async function versionHistory(bookId: number): Promise<HistoryEntry[]> {
  return (await rows(bookId)).flatMap(({ n, note, confirmedAt }) => (confirmedAt ? [{ n, note, date: confirmedAt }] : []));
}

/** What the owner sees: also versions whose chapters are not confirmed yet. */
export async function allVersions(bookId: number) {
  return (await rows(bookId)).map(({ id, n, note, confirmedAt, createdAt }) => ({ id, n, note, date: confirmedAt ?? createdAt, waiting: confirmedAt === null }));
}
