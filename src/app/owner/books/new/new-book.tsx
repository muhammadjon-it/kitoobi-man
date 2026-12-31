"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useUi } from "@/state/ui";
import { BookForm } from "@/ui/book-form";
import { FileUpload } from "@/ui/file-upload";
import { Icon } from "@/ui/icon";
import styles from "@/ui/owner.module.css";

export function NewBook() {
  const t = useTranslations("owner");
  const router = useRouter();
  const upload = useUi((state) => state.upload);

  return (
    <div className={styles.two}>
      <div className={`${styles.stack} ${styles.wide}`}>
        <div className={styles.file}>
          <span className={styles.blank}>
            <Icon name="book" size={32} />
          </span>
          <FileUpload />
        </div>
        <BookForm
          url="/api/owner/books"
          extra={{ uploadId: upload?.uploadId ?? "" }}
          submitLabel={t("saveDraft")}
          onSaved={({ id }) => router.push(`/owner/books/${id}`)}
        />
      </div>
      <section className={styles.stack}>
        <div className={styles.title}>
          <h2>{t("chapters")}</h2>
        </div>
        <p className="muted">{t("chaptersLater")}</p>
      </section>
    </div>
  );
}
