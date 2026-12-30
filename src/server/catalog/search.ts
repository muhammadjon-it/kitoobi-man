import { and, asc, eq, like, sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { books, subjects } from "@/db/schema";
import { decideBookAccess, type Viewer } from "../access/book-access";
import { dushanbeDay } from "../clock";
import { foldText } from "../text/fold";
import { BOOK_LANGUAGES } from "./book-rules";

export type Filters = Partial<Record<"q" | "category" | "grade" | "subject" | "lang" | "age", string | null>>;
export type Card = Awaited<ReturnType<typeof searchBooks>>["books"][number];

const published = eq(books.status, "published");
/** A filter that is not a number is no filter. */
const equals = (column: typeof books.categoryId | typeof books.subjectId | typeof books.grade | typeof books.age, value?: string | null) =>
  value && /^\d{1,9}$/.test(value) ? eq(column, Number(value)) : undefined;

/** Published books that fit the search and every filter, in the order of the Tajik alphabet (AC10–AC12). */
export async function searchBooks(viewer: Viewer, filters: Filters) {
  const question = foldText(filters.q ?? "").slice(0, 200);
  const lang = BOOK_LANGUAGES.find((value) => value === filters.lang);
  const found = await getDb()
    .select({
      id: books.id,
      title: books.title,
      author: books.author,
      year: books.year,
      age: books.age,
      grade: books.grade,
      subject: { nameTg: subjects.nameTg, nameRu: subjects.nameRu, nameEn: subjects.nameEn },
      status: books.status,
    })
    .from(books)
    .leftJoin(subjects, eq(subjects.id, books.subjectId))
    .where(
      and(
        published,
        question ? like(books.searchText, `%${question.replace(/[\\%_]/g, "\\$&")}%`) : undefined,
        equals(books.categoryId, filters.category),
        equals(books.grade, filters.grade),
        equals(books.subjectId, filters.subject),
        equals(books.age, filters.age),
        lang ? eq(books.lang, lang) : undefined,
      ),
    )
    .orderBy(sql`${books.title} collate tajik`, asc(books.grade), asc(books.id));

  const day = dushanbeDay();
  const cards = found.map(({ status, ...book }) => {
    const access = decideBookAccess(viewer, { status, age: book.age }, { day });
    return { ...book, locked: !access.open && access.reasons.some((reason) => reason.code === "age") };
  });
  // "Nothing fits" and "there are no books yet" are different answers (AC13, AC14).
  const empty = cards.length === 0 && (await getDb().select({ id: books.id }).from(books).where(published).limit(1)).length === 0;
  return { books: cards, empty };
}
