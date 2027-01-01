"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { queries } from "@/data/queries";
import { ButtonLink } from "@/ui/button";
import { Icon } from "@/ui/icon";
import { nameIn } from "@/ui/names";
import { VersionList } from "@/ui/version-list";
import styles from "./book.module.css";

export function Book({ id }: { id: string }) {
  const { book, colour, access, chapters, history } = useSuspenseQuery(queries.book(id)).data;
  const t = useTranslations("book");
  const reader = useTranslations("reader");
  const locale = useLocale();
  const reasons = access.open ? [] : access.reasons;
  const tooYoung = reasons.find((reason) => reason.code === "age");
  const facts: [string, string | number][] = [
    [t("category"), nameIn(book.category, locale)],
    ...(book.grade ? ([[t("grade"), book.grade]] as [string, number][]) : []),
    ...(book.subject ? ([[t("subject"), nameIn(book.subject, locale)]] as [string, string][]) : []),
    [t("year"), book.year],
    [t("pages"), book.pages],
    [t("age"), `${book.age}+`],
    [t("language"), t(`languages.${book.lang}`)],
  ];

  return (
    <>
      <header className={styles.head} style={{ background: colour }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- served by our own checked route */}
        <img src={`/api/books/${book.id}/cover`} alt={t("coverOf", { title: book.title })} width={240} />
        <div>
          <div className={styles.title}>
            <Link href="/catalog" className={styles.back} aria-label={t("toCatalog")}>
              <Icon name="back" size={26} />
            </Link>
            <h1>{book.title}</h1>
          </div>
          <p>{book.author}</p>
          {access.open && (
            <ButtonLink href={`/books/${book.id}/read`} look="amber">
              <Icon name="open" size={20} />
              {t("read")}
            </ButtonLink>
          )}
          {reasons.some((reason) => reason.code === "hidden_started") && <p className={styles.note}>{reader("unavailable")}</p>}
          {tooYoung && (
            <p className={styles.note}>
              <Icon name="lock" size={20} />
              {t("closed", { age: tooYoung.age })}
            </p>
          )}
          {reasons.some((reason) => reason.code === "guest") && (
            <ButtonLink href={`/login?next=${encodeURIComponent(`/books/${book.id}`)}`} look="amber">
              {t("signInToRead")}
            </ButtonLink>
          )}
        </div>
      </header>
      <div className={styles.columns}>
        <section>
          <h2>{t("chapters")}</h2>
          <ol className={styles.chapters}>
            {chapters.map((chapter, index) => (
              <li key={index}>
                <span>{chapter.title}</span>
                <span className="muted">{t("page", { n: chapter.startPage })}</span>
              </li>
            ))}
          </ol>
        </section>
        <section>
          <h2>{t("versions")}</h2>
          <VersionList versions={history} />
          <dl className={styles.facts}>
            {facts.map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </>
  );
}
