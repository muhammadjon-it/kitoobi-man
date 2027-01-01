"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Button, ButtonLink } from "./button";
import { Icon, type IconName } from "./icon";
import styles from "./states.module.css";

type StateProps = { icon: IconName; title: string; page?: boolean; children?: ReactNode };

/** One look for every special case (design v5, screen States): an icon, what happened and the next step. */
export function State({ icon, title, page = false, children }: StateProps) {
  const Title = page ? "h1" : "h2";
  return (
    <div className={page ? `${styles.state} ${styles.page}` : styles.state} data-state>
      <span className={styles.icon}>
        <Icon name={icon} size={24} />
      </span>
      <Title>{title}</Title>
      {children}
    </div>
  );
}

export function EmptyState({ icon = "book", ...props }: Omit<StateProps, "icon" | "page"> & { icon?: IconName }) {
  return <State icon={icon} {...props} />;
}

export function ErrorState({ title, onRetry, page }: { title?: string; onRetry: () => void; page?: boolean }) {
  const t = useTranslations("common");
  return (
    <div role="alert">
      <State icon="link" title={title ?? t("loadFailed")} page={page}>
        <p>{t("noConnection")}</p>
        <Button look="soft" small onClick={onRetry}>
          {t("retry")}
        </Button>
      </State>
    </div>
  );
}

/** Under a form whose request failed: the typed values stay above. `code` tells a lost connection from an ended sign-in. */
export function SendFailed({ code, onRetry }: { code: string | undefined; onRetry: () => void }) {
  const t = useTranslations("common");
  const ended = code === "auth_required" || code === "forbidden";
  return (
    <div className={styles.notice} role="alert">
      <p>{t(ended ? "accessEnded" : "sendFailed")}</p>
      {ended && (
        <ButtonLink href="/login" target="_blank" small>
          {t("signIn")}
        </ButtonLink>
      )}
      <Button look="outline" small onClick={onRetry}>
        {t("retry")}
      </Button>
    </div>
  );
}
