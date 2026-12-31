"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { ButtonLink } from "./button";
import { LanguageSwitch } from "./language-switch";
import { LogoMark } from "./logo";
import styles from "./shell.module.css";

export type ShellUser = { name: string } | null;
export type NavItem = { href: string; label: string };

/** Sidebar on a computer, a bar with a menu button on a phone (design v5). */
export function Shell({ children, user, extra = [] }: { children: ReactNode; user?: ShellUser; extra?: NavItem[] }) {
  const t = useTranslations("common");
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const items: NavItem[] = [{ href: "/catalog", label: t("catalog") }, ...(user ? [{ href: "/profile", label: t("profile") }] : []), ...extra];

  const logo = (
    <Link href="/" className={styles.logo}>
      <LogoMark />
      {t("appName")}
    </Link>
  );

  return (
    <div className={styles.shell}>
      <header className={styles.top}>
        {logo}
        <button type="button" className={styles.burger} aria-label={t("menu")} aria-expanded={open} onClick={() => setOpen(!open)}>
          ☰
        </button>
      </header>
      <aside className={open ? `${styles.side} ${styles.open}` : styles.side}>
        <div className={styles.sideLogo}>{logo}</div>
        <nav className={styles.nav} aria-label={t("menu")}>
          {items.map((item) => (
            <Link key={item.href} href={item.href} aria-current={path === item.href ? "page" : undefined} onClick={() => setOpen(false)}>
              {item.label}
            </Link>
          ))}
        </nav>
        <LanguageSwitch signedIn={!!user} />
        {user ? (
          <div className={styles.me}>
            <span>{user.name}</span>
            <form action="/api/auth/logout" method="post">
              <button type="submit" className={styles.out}>
                {t("signOut")}
              </button>
            </form>
          </div>
        ) : (
          <div className={styles.guest}>
            <ButtonLink href="/login" small>
              {t("signIn")}
            </ButtonLink>
            <ButtonLink href="/register" look="outline" small>
              {t("signUp")}
            </ButtonLink>
          </div>
        )}
      </aside>
      <main className={styles.main}>{children}</main>
    </div>
  );
}
