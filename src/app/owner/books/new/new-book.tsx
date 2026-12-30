"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { BookForm, type Dictionaries } from "@/ui/book-form";
import { FileUpload, type Uploaded } from "@/ui/file-upload";

export function NewBook({ dictionaries }: { dictionaries: Dictionaries }) {
  const t = useTranslations("owner");
  const router = useRouter();
  const [upload, setUpload] = useState<Uploaded | null>(null);

  return (
    <>
      <FileUpload onUploaded={setUpload} />
      <BookForm
        dictionaries={dictionaries}
        url="/api/owner/books"
        extra={{ uploadId: upload?.uploadId ?? "" }}
        submitLabel={t("saveDraft")}
        onSaved={({ id }) => router.push(`/owner/books/${id}`)}
      />
    </>
  );
}
