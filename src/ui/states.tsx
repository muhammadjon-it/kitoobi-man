"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Button } from "./button";
import styles from "./states.module.css";

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className={styles.state}>
      <h2>{title}</h2>
      {children}
    </div>
  );
}

export function ErrorState({ title, onRetry }: { title?: string; onRetry: () => void }) {
  const t = useTranslations("common");
  return (
    <div className={`${styles.state} ${styles.error}`} role="alert">
      <h2>{title ?? t("loadFailed")}</h2>
      <Button look="outline" onClick={onRetry}>
        {t("retry")}
      </Button>
    </div>
  );
}

/** Under a form whose request failed: the typed values stay above. */
export function SendFailed({ onRetry }: { onRetry: () => void }) {
  const t = useTranslations("common");
  return (
    <div className={styles.notice} role="alert">
      <p>{t("sendFailed")}</p>
      <Button look="outline" small onClick={onRetry}>
        {t("retry")}
      </Button>
    </div>
  );
}
