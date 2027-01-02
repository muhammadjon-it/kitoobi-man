"use client";

import { useTranslations } from "next-intl";
import { useEffect, useId, useRef, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { closeDialog, useClearedOnLeave } from "@/state/ui";
import styles from "./dialog.module.css";
import { Icon } from "./icon";

type Props = { open: boolean; title: string; sheet?: boolean; onClose?: () => void; children: ReactNode };

/**
 * The browser's own modal dialog: it traps focus and closes on Escape.
 * With `sheet` it stands at the bottom of a phone, and a press beside it closes it too.
 */
export function Dialog({ open, title, sheet = false, onClose = closeDialog, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const pressedBeside = useRef(false);
  const titleId = useId();
  const t = useTranslations("common");

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  useClearedOnLeave("dialog");

  const beside = ({ clientX: x, clientY: y }: { clientX: number; clientY: number }) => {
    const { left, right, top, bottom } = ref.current!.getBoundingClientRect();
    return x < left || x > right || y < top || y > bottom;
  };
  // Both halves of the press must be outside: choosing words with the mouse often ends beside the window.
  const press = sheet && {
    onPointerDown: (event: PointerEvent) => void (pressedBeside.current = beside(event)),
    onClick: (event: MouseEvent) => {
      if (event.target === ref.current && pressedBeside.current && beside(event)) onClose();
    },
  };

  // The browser tells about a closing a moment later: by then the window may be open again with another aim.
  const closed = () => open && !ref.current!.open && onClose();

  return (
    <dialog ref={ref} className={sheet ? `${styles.dialog} ${styles.sheet}` : styles.dialog} aria-labelledby={titleId} onClose={closed} {...press}>
      <header>
        <h2 id={titleId}>{title}</h2>
        <button type="button" className={styles.close} aria-label={t("close")} onClick={onClose}>
          <Icon name="cross" size={22} />
        </button>
      </header>
      {children}
    </dialog>
  );
}
