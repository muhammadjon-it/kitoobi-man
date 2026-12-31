import styles from "./avatar.module.css";

/** A circle with the first letter of the name; the name itself always stands next to it. */
export function Avatar({ name, look = "amber" }: { name: string; look?: "amber" | "pale" | "big" }) {
  return (
    <span className={`${styles.avatar} ${styles[look]}`} aria-hidden="true">
      {name.trim().slice(0, 1).toUpperCase()}
    </span>
  );
}
