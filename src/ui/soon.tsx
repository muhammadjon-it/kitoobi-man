import { useTranslations } from "next-intl";
import styles from "./main-sections.module.css";

/** Marks a part of the main page whose function does not work yet (017-AC9). */
export function Soon() {
  const t = useTranslations("main");
  return <span className={styles.soon}>{t("soon")}</span>;
}
