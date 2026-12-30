import { useId, type ComponentProps, type ReactNode } from "react";
import styles from "./field.module.css";

type Extra = { label: string; error?: ReactNode; hint?: ReactNode };

export function Field({ label, error, hint, ...props }: ComponentProps<"input"> & Extra) {
  const id = useId();
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <input id={id} aria-invalid={error ? true : undefined} aria-describedby={error || hint ? `${id}-note` : undefined} {...props} />
      {(error || hint) && (
        <small id={`${id}-note`} className={error ? styles.error : undefined}>
          {error ?? hint}
        </small>
      )}
    </div>
  );
}

export function SelectField({ label, error, hint, children, ...props }: ComponentProps<"select"> & Extra) {
  const id = useId();
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <select id={id} aria-invalid={error ? true : undefined} aria-describedby={error || hint ? `${id}-note` : undefined} {...props}>
        {children}
      </select>
      {(error || hint) && (
        <small id={`${id}-note`} className={error ? styles.error : undefined}>
          {error ?? hint}
        </small>
      )}
    </div>
  );
}

export function TextareaField({ label, error, hint, ...props }: ComponentProps<"textarea"> & Extra) {
  const id = useId();
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <textarea id={id} rows={4} aria-invalid={error ? true : undefined} aria-describedby={error || hint ? `${id}-note` : undefined} {...props} />
      {(error || hint) && (
        <small id={`${id}-note`} className={error ? styles.error : undefined}>
          {error ?? hint}
        </small>
      )}
    </div>
  );
}
