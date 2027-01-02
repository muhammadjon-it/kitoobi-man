"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { setMenu, useClearedOnLeave, useUi } from "@/state/ui";
import { GuestLink } from "./guest-link";
import { Icon } from "./icon";
import { LanguageSwitch } from "./language-switch";
import { LogoMark } from "./logo";
import styles from "./main-page.module.css";

/** One row on a computer; on a phone only the name, signing in and a menu button, and the rest under it (018-AC10). */
export function MainHeader({ wanted }: { wanted: string }) {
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
        <nav className={open ? `${styles.links} ${styles.open}` : styles.links} aria-label={t("menu")}>
          <GuestLink next="/catalog">{t("catalog")}</GuestLink>
          <GuestLink next="/market">{main("market")}</GuestLink>
          <GuestLink next="/clubs">{main("clubs")}</GuestLink>
          <LanguageSwitch />
          <GuestLink tab="register" early={wanted} look="amber" small className={styles.inMenu}>
            {t("signUp")}
          </GuestLink>
        </nav>
        <GuestLink early={wanted} look="outline" small className={styles.signIn}>
          {t("signIn")}
        </GuestLink>
        <GuestLink tab="register" early={wanted} look="amber" small className={styles.signUp}>
          {t("signUp")}
        </GuestLink>
        <button type="button" className={styles.burger} aria-label={t("menu")} aria-expanded={open} onClick={() => setMenu(!open)}>
          <Icon name={open ? "cross" : "menu"} size={24} />
        </button>
      </div>
    </header>
  );
}
