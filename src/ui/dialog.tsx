"use client";

import { useTranslations } from "next-intl";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { closeDialog, useClearedOnLeave } from "@/state/ui";
import styles from "./dialog.module.css";
import { Icon } from "./icon";

/** The browser's own modal dialog: it traps focus and closes on Escape. */
export function Dialog({ open, title, children }: { open: boolean; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const t = useTranslations("common");

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  useClearedOnLeave("dialog");

  return (
    <dialog ref={ref} className={styles.dialog} aria-labelledby={titleId} onClose={closeDialog}>
      <header>
        <h2 id={titleId}>{title}</h2>
        <button type="button" className={styles.close} aria-label={t("close")} onClick={closeDialog}>
          <Icon name="cross" size={22} />
        </button>
      </header>
      {children}
    </dialog>
  );
}
