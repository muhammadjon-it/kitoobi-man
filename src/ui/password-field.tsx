"use client";

import { useTranslations } from "next-intl";
import { useId, useState, type ComponentProps, type ReactNode } from "react";
import styles from "./field.module.css";
import { Icon } from "./icon";

/** A password that can be shown and hidden again with the eye. */
export function PasswordField({ label, error, hint, ...props }: ComponentProps<"input"> & { label: string; error?: ReactNode; hint?: ReactNode }) {
  const t = useTranslations("auth");
  const id = useId();
  const [shown, setShown] = useState(false);
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <span className={styles.secret}>
        <input id={id} aria-invalid={error ? true : undefined} aria-describedby={error || hint ? `${id}-note` : undefined} {...props} type={shown ? "text" : "password"} />
        <button type="button" aria-label={t("showTyped")} aria-pressed={shown} onClick={() => setShown(!shown)}>
          <Icon name={shown ? "eyeOff" : "eye"} size={22} />
        </button>
      </span>
      {(error || hint) && (
        <small id={`${id}-note`} className={error ? styles.error : undefined}>
          {error ?? hint}
        </small>
      )}
    </div>
  );
}
