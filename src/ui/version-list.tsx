import { useTranslations } from "next-intl";
import { showDay } from "./dates";

type Version = { n: number; note: string | null; date: Date; waiting?: boolean };

/** The history of a book, newest first (AC20, AC40). */
export function VersionList({ versions }: { versions: Version[] }) {
  const t = useTranslations("book");
  return (
    <ul>
      {versions.map((version) => (
        <li key={version.n} style={{ display: "flex", flexWrap: "wrap", gap: "4px 14px", padding: "12px 0", borderBottom: "1px solid var(--line)" }}>
          <b>{t("version", { n: version.n })}</b>
          <span className="muted" style={{ flex: "1 1 200px", overflowWrap: "anywhere" }}>
            {version.n === 1 ? t("firstVersion") : version.note}
            {version.waiting && version.n > 1 && <em style={{ display: "block", fontStyle: "normal", color: "var(--ink)" }}>{t("versionWaiting")}</em>}
          </span>
          <span className="muted">{showDay(version.date)}</span>
        </li>
      ))}
    </ul>
  );
}
