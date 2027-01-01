"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { setMenu, useClearedOnLeave, useUi } from "@/state/ui";
import { ButtonLink } from "./button";
import { LanguageSwitch } from "./language-switch";
import { LogoMark } from "./logo";
import styles from "./main-page.module.css";

/** One row on a computer; on a phone the links open under a menu button. */
export function MainHeader() {
  const t = useTranslations("common");
  const main = useTranslations("main");
  const open = useUi((state) => state.menuOpen);
  useClearedOnLeave("menuOpen");
  return (
    <header className={styles.header}>
      <div className={styles.in}>
        <Link href="/" className={styles.logo}>
          <LogoMark light />
          {t("appName")}
        </Link>
        <button type="button" className={styles.burger} aria-label={t("menu")} aria-expanded={open} onClick={() => setMenu(!open)}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
        <nav className={open ? `${styles.links} ${styles.open}` : styles.links} aria-label={t("menu")}>
          <Link href="/catalog">{t("catalog")}</Link>
          <Link href="/market">{main("market")}</Link>
          <Link href="/clubs">{main("clubs")}</Link>
          <LanguageSwitch />
          <ButtonLink href="/login" look="outline" small className={styles.signIn}>
            {t("signIn")}
          </ButtonLink>
        </nav>
      </div>
    </header>
  );
}
