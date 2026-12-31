import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { cache } from "react";
import { currentUser } from "@/server/accounts/current-user";
import { bookPage } from "@/server/catalog/book-page";
import { AppError } from "@/server/errors";
import { AppShell } from "@/ui/app-shell";
import { ButtonLink } from "@/ui/button";
import { nameIn } from "@/ui/names";
import { VersionList } from "@/ui/version-list";
import styles from "./book.module.css";

type Props = { params: Promise<{ id: string }> };

const load = cache(async (id: string) => {
  try {
    return await bookPage(await currentUser(), Number(id));
  } catch (error) {
    if (error instanceof AppError && error.code === "not_found") notFound();
    throw error;
  }
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await load((await params).id)).book.title };
}

export default async function BookPage({ params }: Props) {
  const { book, access, chapters, history } = await load((await params).id);
  const t = await getTranslations("book");
  const locale = await getLocale();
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
    <AppShell>
      <header className={styles.head}>
        {/* eslint-disable-next-line @next/next/no-img-element -- served by our own checked route */}
        <img src={`/api/books/${book.id}/cover`} alt={t("coverOf", { title: book.title })} width={240} />
        <div>
          <h1>{book.title}</h1>
          <p>{book.author}</p>
          {access.open && <p className={styles.note}>{t("soon")}</p>}
          {tooYoung && <p className={styles.note}>{t("closed", { age: tooYoung.age })}</p>}
          {reasons.some((reason) => reason.code === "guest") && (
            <ButtonLink href={`/login?next=${encodeURIComponent(`/books/${book.id}`)}`} className={styles.signIn}>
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
          <dl className={styles.facts}>
            {facts.map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <h2>{t("versions")}</h2>
          <VersionList versions={history} />
          <p>
            <Link href="/catalog" className={styles.back}>
              {t("toCatalog")}
            </Link>
          </p>
        </section>
      </div>
    </AppShell>
  );
}
