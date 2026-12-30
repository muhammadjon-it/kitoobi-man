"use client";

import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { type Language, LANGUAGES } from "@/i18n/choose-language";
import { rememberLanguage } from "@/i18n/remember-language";
import { useState } from "react";
import { callApi } from "./api";
import styles from "./language-switch.module.css";

const LABELS: Record<Language, string> = { tg: "ТҶ", ru: "РУ", en: "EN" };

/** The choice of a signed-in person is kept in the account, so it follows them to another device. */
export function LanguageSwitch({ signedIn = false }: { signedIn?: boolean }) {
  const current = useLocale();
  const t = useTranslations("common");
  const router = useRouter();

  const [failed, setFailed] = useState(false);

  async function choose(language: Language) {
    const saved = signedIn ? await callApi("/api/me", { method: "PATCH", body: { lang: language } }) : null;
    setFailed(saved !== null && !saved.ok);
    if (saved && !saved.ok) return;
    rememberLanguage(language);
    router.refresh();
  }

  return (
    <div className={styles.group} role="group" aria-label={t("language")}>
      {LANGUAGES.map((language) => (
        <button key={language} type="button" aria-pressed={language === current} onClick={() => void choose(language)}>
          {LABELS[language]}
        </button>
      ))}
      {failed && <small role="alert">{t("sendFailed")}</small>}
    </div>
  );
}
