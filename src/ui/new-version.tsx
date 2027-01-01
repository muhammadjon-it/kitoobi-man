"use client";

import { useTranslations } from "next-intl";
import { useUi } from "@/state/ui";
import { Button } from "./button";
import { TextareaField } from "./field";
import { FileUpload } from "./file-upload";
import styles from "./owner.module.css";
import { SendFailed } from "./states";
import { useApiForm } from "./use-api-form";

/** Adds a corrected file to a book that exists. After it the page draws this form anew, because the newest version is another one. */
export function NewVersion({ bookId }: { bookId: string }) {
  const t = useTranslations("owner");
  const upload = useUi((state) => state.upload);
  const form = useApiForm({ url: `/api/owner/books/${bookId}/versions`, initial: { note: "" }, extra: { uploadId: upload?.uploadId ?? "" } });
  const note = form.fieldError("note");
  const file = form.error?.fields.file;

  return (
    <form {...form.form} className={styles.stack}>
      <h3>{t("newVersion")}</h3>
      <FileUpload />
      {file && !upload && (
        <p role="alert" className={styles.problem}>
          {t(`fileErrors.${file}`, { mb: 0 })}
        </p>
      )}
      <TextareaField label={t("note")} error={note ? t(`noteErrors.${note}`) : undefined} {...form.field("note")} />
      {form.failed && <SendFailed code={form.error?.code} onRetry={form.retry} />}
      <Button type="submit" look="outline" disabled={form.pending} style={{ alignSelf: "start" }}>
        {t("addVersion")}
      </Button>
    </form>
  );
}
