"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import type { ComponentProps, FormEvent, MouseEvent } from "react";
import { withNext } from "@/shared/safe-next";
import { openDialog, type SignInAim } from "@/state/ui";
import { Button, ButtonLink } from "./button";
import { catalogAddress } from "./filter-values";
import { Icon } from "./icon";
import styles from "./main-page.module.css";

type Props = Omit<ComponentProps<typeof ButtonLink>, "href" | "onClick"> & Partial<SignInAim> & { early?: string };

/**
 * A way inside from the main page. It opens the window; before the scripts arrive it is a link to the sign-in page (018-AC9),
 * which leads to `early` when the guest came for a page by its address.
 */
export function GuestLink({ next = "/", tab = "login", early = next, book, look, small, ...props }: Props) {
  const link = {
    ...props,
    href: withNext(tab === "login" ? "/login" : "/register", early),
    prefetch: false,
    onClick: (event: MouseEvent) => {
      // With a key held down the person wants another tab of the browser.
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openDialog({ name: "sign-in", tab, next, book });
    },
  };
  return look ? <ButtonLink look={look} small={small} {...link} /> : <Link {...link} />;
}

/** The search of the main page. Without scripts it goes to the catalogue, which asks to sign in with the same search. */
export function GuestSearch() {
  const t = useTranslations("main");
  const book = useTranslations("book");
  const search = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const q = String(new FormData(event.currentTarget).get("q")).trim();
    openDialog({ name: "sign-in", tab: "login", next: catalogAddress({ q }) });
  };
  return (
    <form action="/catalog" role="search" className={styles.search} onSubmit={search}>
      <label>
        <Icon name="search" size={22} />
        <input type="search" name="q" aria-label={book("search")} placeholder={book("searchHint")} maxLength={200} />
      </label>
      <Button type="submit" look="amber">
        {t("find")}
      </Button>
    </form>
  );
}
