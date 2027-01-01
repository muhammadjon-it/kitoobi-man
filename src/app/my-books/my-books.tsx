"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { MyBooks as Answer } from "@/data/answers";
import { queries } from "@/data/queries";
import { useMe } from "@/data/use-me";
import { ButtonLink } from "@/ui/button";
import { EmptyState } from "@/ui/states";
import styles from "./my-books.module.css";

type MyBook = Answer["books"][number];
/** The colour of the page in design v5, while there is no book to take one from. */
export const PLAIN = "#5a1c1f";

/** The two last books stand large, the others in a list below (design v5, Home). */
export function MyBooks() {
  const t = useTranslations("reader");
  const common = useTranslations("common");
  // Read again each time: a page turned a moment ago must be here.
  const { books } = useSuspenseQuery({ ...queries.myBooks, staleTime: 0 }).data;
  const name = useMe()?.firstName ?? "";
  const current = books.filter((book) => !book.finished && !book.closed).length;
  const allRead = books.length > 0 && books.every((book) => book.finished);
  const others = books.slice(2);

  return (
    <>
      <section className={styles.head} style={{ background: books[0]?.colour ?? PLAIN }}>
        <div className={styles.hello}>
          <h1>{common("myBooks")}</h1>
          {current > 0 && <p>{t("hello", { name, count: current })}</p>}
          {allRead && <p>{t("helloDone", { name })}</p>}
        </div>
        {books.length > 0 && (
          <ol className={styles.last}>
            {books.slice(0, 2).map((book) => (
              <li key={book.id} style={{ background: book.colour }}>
                <Cover book={book} width={204} />
                <div className={styles.about}>
                  <b>{t("stoppedAt", { page: book.page, pages: book.pages })}</b>
                  <h2>{book.title}</h2>
                  <p>{book.chapter ?? book.author}</p>
                  <State book={book} />
                  {!book.closed && (
                    <ButtonLink href={`/books/${book.id}/read`} look="amber">
                      {t("continue")}
                    </ButtonLink>
                  )}
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>
      {books.length === 0 && (
        <EmptyState icon="open" title={t("nothingStarted")}>
          <p>{t("nothingStartedHint")}</p>
          <ButtonLink href="/catalog">{common("toCatalog")}</ButtonLink>
        </EmptyState>
      )}
      {others.length > 0 && (
        <section className={styles.others}>
          <h2>{t("earlier")}</h2>
          <ol>
            {others.map((book) => (
              <li key={book.id}>
                <Cover book={book} width={54} />
                <div className={styles.about}>
                  <h3>{book.title}</h3>
                  <p>{t("stoppedAt", { page: book.page, pages: book.pages })}</p>
                  <State book={book} />
                </div>
                {!book.closed && (
                  <ButtonLink href={`/books/${book.id}/read`} look="outline" small>
                    {t("continue")}
                  </ButtonLink>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}
    </>
  );
}

function Cover({ book, width }: { book: MyBook; width: number }) {
  const t = useTranslations("book");
  // eslint-disable-next-line @next/next/no-img-element -- served by our own checked route
  const picture = <img src={`/api/books/${book.id}/cover`} alt={t("coverOf", { title: book.title })} width={width} />;
  return <Link href={`/books/${book.id}`}>{picture}</Link>;
}

/** Closed for now, or read to the end; most books are neither. */
function State({ book }: { book: MyBook }) {
  const t = useTranslations("reader");
  if (book.closed) return <p className={styles.state}>{t(book.closed === "age" ? "closedAge" : "unavailable")}</p>;
  return book.finished ? <p className={styles.state}>{t("finished")}</p> : null;
}
