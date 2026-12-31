"use client";

import { useMutation } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { type Language, LANGUAGES } from "@/i18n/choose-language";
import { rememberLanguage } from "@/i18n/remember-language";
import { callApi } from "@/data/api";
import styles from "./language-switch.module.css";

const LABELS: Record<Language, string> = { tg: "ТҶ", ru: "РУ", en: "EN" };

/** The choice of a signed-in person is kept in the account, so it follows them to another device. */
export function LanguageSwitch({ signedIn = false }: { signedIn?: boolean }) {
  const current = useLocale();
  const t = useTranslations("common");
  const router = useRouter();
  const { mutate: choose, isError: failed } = useMutation({
    mutationFn: async (lang: Language) => signedIn && callApi("/api/me", { method: "PATCH", body: { lang } }),
    onSuccess: (_, language) => {
      rememberLanguage(language);
      router.refresh();
    },
  });

  return (
    <div className={styles.group} role="group" aria-label={t("language")}>
      {LANGUAGES.map((language) => (
        <button key={language} type="button" aria-pressed={language === current} onClick={() => choose(language)}>
          {LABELS[language]}
        </button>
      ))}
      {failed && <small role="alert">{t("sendFailed")}</small>}
    </div>
  );
}
