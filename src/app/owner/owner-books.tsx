"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { queries } from "@/data/queries";
import { ButtonLink } from "@/ui/button";
import { Icon } from "@/ui/icon";
import styles from "@/ui/owner.module.css";
import { EmptyState } from "@/ui/states";

export function OwnerBooks() {
  const t = useTranslations();
  const { books } = useSuspenseQuery(queries.ownerBooks).data;
  return (
    <>
      <header className={styles.head}>
        <div>
          <h1>{t("common.ownerBooks")}</h1>
        </div>
        <ButtonLink href="/owner/books/new">
          <Icon name="plus" size={20} />
          {t("owner.newBook")}
        </ButtonLink>
      </header>
      {books.length === 0 && <EmptyState title={t("book.uploadFirst")} />}
      <ul className={`${styles.list} ${styles.books}`}>
        {books.map((book) => (
          <li key={book.id}>
            <Link href={`/owner/books/${book.id}`}>
              {/* eslint-disable-next-line @next/next/no-img-element -- served by our own checked route */}
              <img src={`/api/books/${book.id}/cover`} alt="" width={600} height={848} loading="lazy" />
              <span className={styles.grow}>
                <b>{book.title}</b>
                <br />
                <span className="muted">
                  {book.author}, {book.year}
                </span>
              </span>
            </Link>
            <span className="muted">{t(`owner.status.${book.status}`)}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
