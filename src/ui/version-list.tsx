import { useTranslations } from "next-intl";
import { showDay } from "./dates";
import styles from "./version-list.module.css";

type Version = { n: number; note: string | null; date: string; waiting?: boolean };

/** The history of a book, newest first (AC20, AC40). */
export function VersionList({ versions }: { versions: Version[] }) {
  const t = useTranslations("book");
  return (
    <ul className={styles.list}>
      {versions.map((version) => (
        <li key={version.n}>
          <b>{t("version", { n: version.n })}</b>
          <span className={styles.note}>
            {version.n === 1 ? t("firstVersion") : version.note}
            {version.waiting && version.n > 1 && <em>{t("versionWaiting")}</em>}
          </span>
          <span className={styles.day}>{showDay(version.date)}</span>
        </li>
      ))}
    </ul>
  );
}
