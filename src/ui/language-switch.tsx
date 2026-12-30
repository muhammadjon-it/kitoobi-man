"use client";

import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { type Language, LANGUAGES } from "@/i18n/choose-language";
import { rememberLanguage } from "@/i18n/remember-language";
import styles from "./language-switch.module.css";

const LABELS: Record<Language, string> = { tg: "ТҶ", ru: "РУ", en: "EN" };

export function LanguageSwitch() {
  const current = useLocale();
  const t = useTranslations("common");
  const router = useRouter();

  function choose(language: Language) {
    rememberLanguage(language);
    router.refresh();
  }

  return (
    <div className={styles.group} role="group" aria-label={t("language")}>
      {LANGUAGES.map((language) => (
        <button key={language} type="button" aria-pressed={language === current} onClick={() => choose(language)}>
          {LABELS[language]}
        </button>
      ))}
    </div>
  );
}
