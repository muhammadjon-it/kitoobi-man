import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { bookVersions, books } from "@/db/schema";
import { AppError } from "../errors";
import { requestChapters } from "../ai/find-chapters";
import { checkBook, type BookInput } from "./book-rules";
import { findUpload } from "./uploads";

async function existing(dedupeKey: string): Promise<AppError> {
  const [book] = await getDb().select({ id: books.id }).from(books).where(eq(books.dedupeKey, dedupeKey));
  // The screen offers to add a new version to this one instead (AC32).
  return new AppError("conflict", { title: "exists" }, { bookId: book?.id });
}

export async function createBook(input: BookInput & { uploadId: string }): Promise<{ id: number }> {
  const row = await checkBook(input);
  const upload = await findUpload(input.uploadId);
  const id = await getDb().transaction(async (tx) => {
    const [book] = await tx.insert(books).values(row).onConflictDoNothing({ target: books.dedupeKey }).returning({ id: books.id });
    if (!book) return null;
    const [version] = await tx.insert(bookVersions).values({ bookId: book.id, n: 1, ...upload }).returning({ id: bookVersions.id });
    await tx.update(books).set({ currentVersionId: version!.id }).where(eq(books.id, book.id));
    return { id: book.id, versionId: version!.id };
  });
  if (id === null) throw await existing(row.dedupeKey);
  await requestChapters(id.versionId);
  return { id: id.id };
}

const isClash = (error: unknown): boolean => {
  const cause = error instanceof Error ? (error.cause ?? error) : null;
  return (cause as { code?: string } | null)?.code === "23505";
};

/** Who may open the book is always counted from these data, so a new age works at once (AC44). */
export async function updateBook(id: number, input: BookInput): Promise<{ id: number }> {
  if (!(await findBook(id))) throw new AppError("not_found");
  const row = await checkBook(input);
  try {
    await getDb().update(books).set(row).where(eq(books.id, id));
  } catch (error) {
    if (isClash(error)) throw await existing(row.dedupeKey);
    throw error;
  }
  return { id };
}

const view = {
  id: books.id,
  title: books.title,
  author: books.author,
  year: books.year,
  categoryId: books.categoryId,
  lang: books.lang,
  age: books.age,
  isTextbook: books.isTextbook,
  grade: books.grade,
  subjectId: books.subjectId,
  status: books.status,
  hasPermission: books.hasPermission,
  pages: bookVersions.pages,
  coverKey: bookVersions.coverKey,
};

const withVersion = () => getDb().select(view).from(books).innerJoin(bookVersions, eq(bookVersions.id, books.currentVersionId));

/** All books of every status, newest first: for the owner only. */
export const listBooks = () => withVersion().orderBy(desc(books.id));

export async function findBook(id: number) {
  const [book] = Number.isInteger(id) && id > 0 && id < 2 ** 31 ? await withVersion().where(eq(books.id, id)) : [];
  return book ?? null;
}
