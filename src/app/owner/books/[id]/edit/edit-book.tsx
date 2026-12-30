"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { BookForm, type BookValues, type Dictionaries } from "@/ui/book-form";

export function EditBook({ id, initial, dictionaries }: { id: number; initial: BookValues; dictionaries: Dictionaries }) {
  const t = useTranslations("owner");
  const router = useRouter();
  return (
    <BookForm
      dictionaries={dictionaries}
      url={`/api/owner/books/${id}`}
      method="PATCH"
      initial={initial}
      submitLabel={t("save")}
      onSaved={() => {
        router.push(`/owner/books/${id}`);
        router.refresh();
      }}
    />
  );
}
