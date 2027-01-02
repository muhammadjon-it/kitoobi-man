"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { useMe } from "@/data/use-me";
import { ageOn } from "@/shared/clock";
import { hasRole } from "@/shared/roles";
import { setMenu, useClearedOnLeave, useUi } from "@/state/ui";
import { Avatar } from "./avatar";
import { ButtonLink } from "./button";
import { Icon, type IconName } from "./icon";
import { LanguageSwitch } from "./language-switch";
import { LogoMark } from "./logo";
import styles from "./shell.module.css";
import { SignInLink } from "./sign-in-link";
import { TabBar } from "./tab-bar";

/** `also` is the beginning of other addresses that belong to the same section; `inBar` is already in the bar of a phone. */
type NavItem = { href: string; also?: string; label: string; icon: IconName; inBar?: boolean };

/** Sidebar on a computer; on a phone a menu button above and the main parts below (design v5, 018-AC11). */
export function Shell({ children, colour }: { children: ReactNode; colour?: string }) {
  const t = useTranslations("common");
  const path = usePathname();
  const user = useMe();
  const open = useUi((state) => state.menuOpen);
  useClearedOnLeave("menuOpen");
  const name = user && `${user.firstName} ${user.lastName.slice(0, 1)}.`;
  const owner = hasRole(user, "owner");

  const items: NavItem[] = [
    ...(user ? ([{ href: "/my-books", label: t("myBooks"), icon: "open", inBar: true }] as const) : []),
    { href: "/catalog", also: "/books", label: t("catalog"), icon: "book", inBar: !!user },
    ...(owner
      ? ([
          { href: "/owner", also: "/owner/books", label: t("ownerBooks"), icon: "open" },
          { href: "/owner/dictionaries", label: t("categories"), icon: "list" },
          { href: "/owner/admins", label: t("admins"), icon: "people" },
        ] as const)
      : []),
    // The owner answers these requests on the page of the admins.
    ...(!owner && hasRole(user, "admin") ? ([{ href: "/admin/requests", label: t("birthDates"), icon: "date" }] as const) : []),
    ...(user ? ([{ href: "/profile", label: t("profile"), icon: "person", inBar: true }] as const) : []),
  ];

  return (
    <div className={styles.shell}>
      <header className={styles.top} style={colour ? { background: colour, borderColor: colour, color: "#fff" } : undefined}>
        <Link href="/" className={styles.logo}>
          <LogoMark light={!!colour} />
          {t("appName")}
        </Link>
        <button type="button" className={styles.burger} aria-label={t("menu")} aria-expanded={open} onClick={() => setMenu(!open)}>
          <Icon name={open ? "cross" : "menu"} size={24} />
        </button>
      </header>
      <aside className={open ? `${styles.side} ${styles.open}` : styles.side}>
        <Link href="/" className={`${styles.logo} ${styles.sideLogo}`}>
          <LogoMark />
          {t("appName")}
        </Link>
        <nav className={styles.nav} aria-label={t("menu")}>
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={item.inBar ? styles.inBar : undefined}
              aria-current={path === item.href || (item.also && path.startsWith(item.also)) ? "page" : undefined}
              onClick={() => setMenu(false)}
            >
              <Icon name={item.icon} />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className={styles.language}>
          <LanguageSwitch signedIn={!!user} />
        </div>
        {user && name ? (
          <div className={styles.me}>
            <Avatar name={name} />
            <span className={styles.who}>
              <b>{name}</b>
              <span>{t("age", { age: ageOn(user.birthDate) })}</span>
            </span>
            <form action="/api/auth/logout" method="post">
              <button type="submit" className={styles.out} aria-label={t("signOut")} title={t("signOut")}>
                <Icon name="out" />
              </button>
            </form>
          </div>
        ) : (
          <div className={styles.guest}>
            <SignInLink small>{t("signIn")}</SignInLink>
            <ButtonLink href="/register" look="outline" small>
              {t("signUp")}
            </ButtonLink>
          </div>
        )}
      </aside>
      <main className={user ? `${styles.main} ${styles.overBar}` : styles.main}>{children}</main>
      {user && <TabBar />}
    </div>
  );
}
