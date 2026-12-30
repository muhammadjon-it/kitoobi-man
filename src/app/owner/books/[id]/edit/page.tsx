import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { hasRole } from "@/server/access/roles";
import { currentUser } from "@/server/accounts/current-user";
import { findBook } from "@/server/catalog/books";
import { listDictionaries } from "@/server/catalog/dictionaries";
import { EditBook } from "./edit-book";

export default async function EditBookPage({ params }: { params: Promise<{ id: string }> }) {
  if (!hasRole(await currentUser(), "owner")) return null;
  const book = await findBook(Number((await params).id));
  if (!book) notFound();
  const t = await getTranslations("owner");
  const written = (value: number | null) => (value === null ? "" : String(value));
  return (
    <>
      <h1>{t("editBook")}</h1>
      <EditBook
        id={book.id}
        dictionaries={await listDictionaries()}
        initial={{
          title: book.title,
          author: book.author,
          year: written(book.year),
          categoryId: written(book.categoryId),
          lang: book.lang,
          age: written(book.age),
          grade: written(book.grade),
          subjectId: written(book.subjectId),
        }}
      />
    </>
  );
}
