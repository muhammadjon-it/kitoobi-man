"use client";

import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { queries } from "@/data/queries";
import { ButtonLink } from "./button";
import styles from "./catalogue.module.css";

/** The last book the reader has begun and may go on with. Without one, or without an answer, there is no card (018-AC12). */
export function ContinueCard() {
  const t = useTranslations("reader");
  // Read again each time: a page turned a moment ago must be here.
  const { data } = useQuery({ ...queries.myBooks, staleTime: 0 });
  const book = data?.books.find((one) => !one.finished && !one.closed);
  if (!book) return null;
  return (
    <section className={styles.goOn} style={{ background: book.colour }} aria-label={t("goOn")}>
      {/* eslint-disable-next-line @next/next/no-img-element -- served by our own checked route */}
      <img src={`/api/books/${book.id}/cover`} alt="" width={64} height={90} />
      <div>
        <p>{t("stoppedAt", { page: book.page, pages: book.pages })}</p>
        <h2>{book.title}</h2>
      </div>
      <ButtonLink href={`/books/${book.id}/read`} look="amber">
        {t("continue")}
      </ButtonLink>
    </section>
  );
}
