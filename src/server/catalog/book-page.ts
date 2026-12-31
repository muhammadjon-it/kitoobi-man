import { eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { bookVersions, books, categories, subjects } from "@/db/schema";
import { requireKnownBook, type Viewer } from "../access/book-access";
import { AppError } from "../errors";
import { readerChapters } from "./chapters";
import { coverColour } from "./cover-colour";
import { versionHistory } from "./versions";

/** Everything the page of a book shows. The keys of its files stay on the server. */
export async function bookPage(viewer: Viewer, id: number) {
  const access = await requireKnownBook(viewer, id);
  const [found] = await getDb()
    .select({
      id: books.id,
      title: books.title,
      author: books.author,
      year: books.year,
      age: books.age,
      lang: books.lang,
      grade: books.grade,
      pages: bookVersions.pages,
      coverKey: bookVersions.coverKey,
      category: { nameTg: categories.nameTg, nameRu: categories.nameRu, nameEn: categories.nameEn },
      subject: { nameTg: subjects.nameTg, nameRu: subjects.nameRu, nameEn: subjects.nameEn },
    })
    .from(books)
    .innerJoin(bookVersions, eq(bookVersions.id, books.currentVersionId))
    .innerJoin(categories, eq(categories.id, books.categoryId))
    .leftJoin(subjects, eq(subjects.id, books.subjectId))
    .where(eq(books.id, id));
  if (!found) throw new AppError("not_found");
  const { coverKey, ...book } = found;
  return { book, colour: await coverColour(coverKey), access, chapters: await readerChapters(id), history: await versionHistory(id) };
}
