"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "./button";
import { TextareaField } from "./field";
import { FileUpload, type Uploaded } from "./file-upload";
import styles from "./owner.module.css";
import { SendFailed } from "./states";
import { useApiForm } from "./use-api-form";

/** Adds a corrected file to a book that exists. */
export function NewVersion({ bookId }: { bookId: number }) {
  const t = useTranslations("owner");
  const router = useRouter();
  const [upload, setUpload] = useState<Uploaded | null>(null);
  const form = useApiForm({
    url: `/api/owner/books/${bookId}/versions`,
    initial: { note: "" },
    extra: { uploadId: upload?.uploadId ?? "" },
    // The page draws this form anew, because the newest version is another one.
    onSuccess: () => router.refresh(),
  });
  const note = form.fieldError("note");
  const file = form.error?.fields?.file;

  return (
    <form {...form.form} className={styles.stack}>
      <h3>{t("newVersion")}</h3>
      <FileUpload onUploaded={setUpload} />
      {file && !upload && <p role="alert" className={styles.problem}>{t(`fileErrors.${file}`, { mb: 0 })}</p>}
      <TextareaField label={t("note")} error={note ? t(`noteErrors.${note}`) : undefined} {...form.field("note")} />
      {form.failed && <SendFailed onRetry={form.retry} />}
      <Button type="submit" look="outline" disabled={form.pending} style={{ alignSelf: "start" }}>
        {t("addVersion")}
      </Button>
    </form>
  );
}
