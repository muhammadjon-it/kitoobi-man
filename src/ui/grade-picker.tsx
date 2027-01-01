"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { queries } from "@/data/queries";
import { BookCard } from "./book-card";
import { ButtonLink } from "./button";
import { catalogAddress } from "./filter-values";
import { GRADE_SAMPLES } from "./grade-samples";
import styles from "./main-page.module.css";
import { SampleBook } from "./sample-book";
import { ErrorState } from "./states";

const GRADES = Array.from({ length: 11 }, (_, i) => i + 1);
const SHOWN = 5;

/** The classes 1–11 and a few books of the chosen one; the rest are in the catalogue. */
export function GradePicker({ first, noBooks }: { first: number; noBooks: boolean }) {
  const t = useTranslations("main");
  const [grade, setGrade] = useState(first);
  // The books of the class before stay until the new ones arrive.
  const { data, isPlaceholderData: loading, refetch } = useQuery({ ...queries.books({ grade: String(grade) }), placeholderData: keepPreviousData });
  const books = data?.books ?? [];
  const samples = noBooks && grade === 1 && books.length === 0;

  return (
    <section className={styles.section} aria-labelledby="grades">
      <div className={styles.in}>
        <h2 id="grades">{t("chooseGrade")}</h2>
        <div className={styles.chips} role="group" aria-labelledby="grades">
          {GRADES.map((n) => (
            <button key={n} type="button" aria-pressed={n === grade} onClick={() => setGrade(n)}>
              {n}
            </button>
          ))}
        </div>
        {!data ? (
          <ErrorState onRetry={() => void refetch()} />
        ) : (
          <div className={styles.found} aria-busy={loading} aria-live="polite">
            {books.length > 0 ? (
              <ul className={styles.books}>
                {books.slice(0, SHOWN).map((book) => (
                  <li key={book.id}>
                    <BookCard book={book} />
                  </li>
                ))}
              </ul>
            ) : samples ? (
              <>
                <ul className={`${styles.books} ${styles.sampleBooks}`}>
                  {GRADE_SAMPLES.map((book) => (
                    <li key={book.cover}>
                      <SampleBook {...book} age={6} />
                    </li>
                  ))}
                </ul>
                <p className={styles.note}>{t("gradeSamples")}</p>
              </>
            ) : (
              <p className={styles.none}>{t("gradeEmpty")}</p>
            )}
          </div>
        )}
        {!loading && (
          <ButtonLink href={books.length > 0 ? catalogAddress({ grade: String(grade) }) : catalogAddress()} look="soft">
            {books.length > 0 ? t("gradeAll", { n: grade }) : t("allBooks")}
          </ButtonLink>
        )}
      </div>
    </section>
  );
}
