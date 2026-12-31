"use client";

import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import type { Card } from "@/server/catalog/search";
import { callApi } from "./api";
import { BookCard } from "./book-card";
import { ButtonLink } from "./button";
import { catalogAddress } from "./filter-values";
import styles from "./main-page.module.css";
import { ErrorState } from "./states";

const GRADES = Array.from({ length: 11 }, (_, i) => i + 1);
const SHOWN = 5;

/** The classes 1–11 and a few books of the chosen one; the rest are in the catalogue. */
export function GradePicker({ first, initial }: { first: number; initial: Card[] }) {
  const t = useTranslations("main");
  const [grade, setGrade] = useState(first);
  const [books, setBooks] = useState(initial);
  const [state, setState] = useState<"ready" | "loading" | "failed">("ready");
  // Only the answer about the class chosen last is shown.
  const asked = useRef(0);

  async function choose(next: number) {
    const number = ++asked.current;
    setGrade(next);
    setState("loading");
    const result = await callApi<{ books: Card[] }>(`/api/books?grade=${next}`);
    if (number !== asked.current) return;
    if (result.ok) setBooks(result.data.books);
    setState(result.ok ? "ready" : "failed");
  }

  return (
    <section className={styles.section} aria-labelledby="grades">
      <div className={styles.in}>
        <h2 id="grades">{t("chooseGrade")}</h2>
        <div className={styles.chips} role="group" aria-labelledby="grades">
          {GRADES.map((n) => (
            <button key={n} type="button" aria-pressed={n === grade} onClick={() => void choose(n)}>
              {n}
            </button>
          ))}
        </div>
        {state === "failed" ? (
          <ErrorState onRetry={() => void choose(grade)} />
        ) : (
          <div className={styles.found} aria-busy={state === "loading"} aria-live="polite">
            {books.length > 0 ? (
              <ul className={styles.books}>
                {books.slice(0, SHOWN).map((book) => (
                  <li key={book.id}>
                    <BookCard book={book} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.none}>{t("gradeEmpty")}</p>
            )}
          </div>
        )}
        {state === "ready" && books.length > 0 && (
          <ButtonLink href={catalogAddress({ grade: String(grade) })} look="soft">
            {t("gradeAll", { n: grade })}
          </ButtonLink>
        )}
      </div>
    </section>
  );
}
