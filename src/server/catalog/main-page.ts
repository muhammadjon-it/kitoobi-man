import { and, desc, eq, isNotNull, min } from "drizzle-orm";
import { getDb } from "@/db/client";
import { books } from "@/db/schema";

const SHELF_MIN = 5;
const SHELF_MAX = 7;

export type ShelfBook = { id: number; title: string };

/** The covers of the shelf. With too few books it is empty, and the page shows our own samples instead (014-D3). */
export async function newestBooks(): Promise<ShelfBook[]> {
  const found = await getDb()
    .select({ id: books.id, title: books.title })
    .from(books)
    .where(eq(books.status, "published"))
    .orderBy(desc(books.createdAt), desc(books.id))
    .limit(SHELF_MAX);
  return found.length < SHELF_MIN ? [] : found;
}

/** The class the page starts with: the lowest one that has a book to show. */
export async function firstGrade(): Promise<number> {
  const [lowest] = await getDb()
    .select({ grade: min(books.grade) })
    .from(books)
    .where(and(eq(books.status, "published"), isNotNull(books.grade)));
  return lowest?.grade ?? 1;
}
