"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import type { OwnerBook } from "@/data/answers";
import { type ApiFailure, callApi } from "@/data/api";
import { Button } from "./button";
import styles from "./owner.module.css";
import { SendFailed } from "./states";
import { RETRYABLE } from "./use-api-form";

type Props = Pick<OwnerBook, "book"> & Record<"data" | "chapters" | "versions", ReactNode>;

/** Publishing at the top (001-AC37 to 001-AC39) and the three parts of the page. */
export function PublishPanel({ book, data, chapters, versions }: Props) {
  const t = useTranslations("owner");
  const client = useQueryClient();
  const [permission, setPermission] = useState(book.hasPermission);
  const action = book.status === "published" ? "hide" : "publish";
  const { mutate, error, isPending } = useMutation<unknown, ApiFailure>({
    mutationFn: () => callApi(`/api/owner/books/${book.id}/${action}`, { body: { permission } }),
    // "Conflict" means it was hidden meanwhile, for example in another window: then the page shows it.
    onError: ({ code }) => code === "conflict" && client.invalidateQueries(),
  });
  const missing = Object.keys(error?.fields ?? {});

  return (
    <>
      <header className={styles.head}>
        <div>
          <h1>{book.title}</h1>
          <p className="muted">{t(`statusLong.${book.status}`)}</p>
        </div>
        <Button look={action === "hide" ? "outline" : "primary"} disabled={isPending} onClick={() => mutate()}>
          {t(action)}
        </Button>
      </header>
      {missing.length > 0 && (
        <ul role="alert" className={styles.problem}>
          {missing.map((name) => (
            <li key={name}>{t(`publishErrors.${name}`)}</li>
          ))}
        </ul>
      )}
      {error && RETRYABLE.has(error.code) && <SendFailed code={error.code} onRetry={() => mutate()} />}
      <div className={`${styles.two} ${styles.desk}`}>
        <div className={`${styles.stack} ${styles.wide}`}>{data}</div>
        <div className={styles.stack}>
          {chapters}
          <label className={styles.tick}>
            {/* The permission is given together with publishing, so a published book already has it. */}
            <input type="checkbox" checked={permission} disabled={book.status === "published"} onChange={(event) => setPermission(event.target.checked)} />
            {t("permission")}
          </label>
        </div>
        {versions}
      </div>
    </>
  );
}
