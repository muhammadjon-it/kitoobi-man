"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { BookForm, type BookValues, type Dictionaries } from "@/ui/book-form";

/** The data of a book, changed on its own page (AC44). */
export function EditBook({ id, initial, dictionaries }: { id: number; initial: BookValues; dictionaries: Dictionaries }) {
  const t = useTranslations("owner");
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  return (
    <div onInput={() => setSaved(false)}>
      <BookForm
        dictionaries={dictionaries}
        url={`/api/owner/books/${id}`}
        method="PATCH"
        initial={initial}
        look="outline"
        submitLabel={t("saveData")}
        onSaved={() => {
          setSaved(true);
          router.refresh();
        }}
      />
      {saved && (
        <p role="status" style={{ marginTop: 14 }}>
          {t("dataSaved")}
        </p>
      )}
    </div>
  );
}
