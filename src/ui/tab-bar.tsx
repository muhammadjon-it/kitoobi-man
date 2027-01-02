"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import { Icon } from "./icon";
import styles from "./shell.module.css";

const PARTS = [
  { href: "/my-books", name: "myBooks", icon: "open" },
  { href: "/catalog", also: "/books/", name: "catalog", icon: "search" },
  { href: "/profile", name: "profileShort", icon: "person" },
] as const;

/** The main parts at the bottom of a phone, always under the thumb (018-AC11). */
export function TabBar() {
  const t = useTranslations("common");
  const path = usePathname();
  return (
    <nav className={styles.bar} aria-label={t("mainParts")}>
      {PARTS.map(({ href, name, icon, ...rest }) => (
        <Link key={href} href={href} aria-current={path === href || ("also" in rest && path.startsWith(rest.also)) ? "page" : undefined}>
          <Icon name={icon} size={24} />
          {t(name)}
        </Link>
      ))}
    </nav>
  );
}
