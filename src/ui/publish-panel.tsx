"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { callApi } from "./api";
import { Button } from "./button";
import styles from "./owner.module.css";
import { SendFailed } from "./states";

type Props = { bookId: number; title: string; status: "draft" | "published" | "hidden"; hasPermission: boolean; data: ReactNode; chapters: ReactNode; versions: ReactNode };

/** The page of a book for its owner: publishing at the top (AC37–AC39), the data on the left, the chapters on the right. */
export function PublishPanel({ bookId, title, status, hasPermission, data, chapters, versions }: Props) {
  const t = useTranslations("owner");
  const router = useRouter();
  const [permission, setPermission] = useState(hasPermission);
  const [missing, setMissing] = useState<string[]>([]);
  const [failed, setFailed] = useState(false);
  const [pending, setPending] = useState(false);
  const action = status === "published" ? "hide" : "publish";

  async function send() {
    setPending(true);
    setFailed(false);
    setMissing([]);
    const result = await callApi(`/api/owner/books/${bookId}/${action}`, { body: { permission } });
    setPending(false);
    if (!result.ok && result.error.code === "validation") return setMissing(Object.keys(result.error.fields ?? {}));
    if (!result.ok && result.error.code !== "conflict") return setFailed(true);
    router.refresh();
  }

  return (
    <>
      <header className={styles.head}>
        <div>
          <h1>{title}</h1>
          <p className="muted">{t(`statusLong.${status}`)}</p>
        </div>
        <Button look={action === "hide" ? "outline" : "primary"} disabled={pending} onClick={() => void send()}>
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
      {failed && <SendFailed onRetry={() => void send()} />}
      <div className={`${styles.two} ${styles.desk}`}>
        <div className={`${styles.stack} ${styles.wide}`}>{data}</div>
        <div className={styles.stack}>
          {chapters}
          <label className={styles.tick}>
            {/* The permission is given together with publishing, so a published book already has it. */}
            <input type="checkbox" checked={permission} disabled={status === "published"} onChange={(event) => setPermission(event.target.checked)} />
            {t("permission")}
          </label>
        </div>
        {versions}
      </div>
    </>
  );
}
