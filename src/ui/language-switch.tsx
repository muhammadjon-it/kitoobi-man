"use client";

import { useMutation } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef, useState } from "react";
import { callApi } from "@/data/api";
import { isLanguage, type Language, LANGUAGES } from "@/i18n/choose-language";
import { rememberLanguage } from "@/i18n/remember-language";
import styles from "./language-switch.module.css";
import { useTypedEarly } from "./typed-early";

const NAMES: Record<Language, string> = { tg: "Тоҷикӣ", ru: "Русский", en: "English" };

/** The new words on the screen come up softly; the pictures and the colours behind them stay still. */
function softenWords(): void {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const found = new Set<Element>();
  while (walker.nextNode()) {
    const parent = walker.currentNode.parentElement;
    if (parent && walker.currentNode.nodeValue?.trim()) found.add(parent);
  }
  const seen = [...found].filter((element) => {
    const { top, bottom, height } = element.getBoundingClientRect();
    return height > 0 && bottom > 0 && top < innerHeight;
  });
  const colours = seen.map((element) => getComputedStyle(element).color);
  seen.forEach((element, i) => element.animate({ color: [`color-mix(in srgb, ${colours[i]} 15%, transparent)`, colours[i]!] }, { duration: 400, easing: "ease-in-out" }));
}

/** The choice of a signed-in person is kept in the account, so it follows them to another device. */
export function LanguageSwitch({ signedIn = false }: { signedIn?: boolean }) {
  const current = useLocale();
  const t = useTranslations("common");
  const router = useRouter();
  // Counts only while the page is still in the language it was made from: the page can also change without this switch.
  const [choice, setChoice] = useState<{ from: string; to: string } | null>(null);
  const wanted = choice?.from === current ? choice.to : current;
  const { mutate, isError: failed } = useMutation({
    mutationFn: async (lang: Language) => signedIn && callApi("/api/me", { method: "PATCH", body: { lang } }),
    onSuccess: (_, language) => {
      rememberLanguage(language);
      router.refresh();
    },
    onError: () => setChoice(null),
  });

  // The old words stay until the new ones are here.
  const shown = useRef(current);
  useLayoutEffect(() => {
    if (shown.current === current) return;
    shown.current = current;
    softenWords();
  }, [current]);

  const choose = (language: string | undefined) => {
    if (!isLanguage(language) || language === current) return;
    setChoice({ from: current, to: language });
    mutate(language);
  };
  const box = useTypedEarly<HTMLDivElement>((typed) => choose(typed.language));

  return (
    <div className={styles.box} ref={box}>
      <select name="language" aria-label={t("language")} value={wanted} onChange={(event) => choose(event.target.value)}>
        {LANGUAGES.map((language) => (
          <option key={language} value={language} lang={language}>
            {NAMES[language]}
          </option>
        ))}
      </select>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m6 9 6 6 6-6" />
      </svg>
      {failed && <small role="alert">{t("sendFailed")}</small>}
    </div>
  );
}
