"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import type { OwnerBook } from "@/data/answers";
import { BookForm, type BookValues } from "@/ui/book-form";

const written = (value: number | null) => (value === null ? "" : String(value));

/** The data of a book, changed on its own page (001-AC44). */
export function EditBook({ book }: Pick<OwnerBook, "book">) {
  const t = useTranslations("owner");
  const [saved, setSaved] = useState(false);
  const { title, author, lang } = book;
  const initial: BookValues = {
    title,
    author,
    lang,
    year: written(book.year),
    categoryId: written(book.categoryId),
    age: written(book.age),
    grade: written(book.grade),
    subjectId: written(book.subjectId),
  };
  return (
    <div onInput={() => setSaved(false)}>
      <BookForm url={`/api/owner/books/${book.id}`} method="PATCH" initial={initial} look="outline" submitLabel={t("saveData")} onSaved={() => setSaved(true)} />
      {saved && (
        <p role="status" style={{ marginTop: 14 }}>
          {t("dataSaved")}
        </p>
      )}
    </div>
  );
}
