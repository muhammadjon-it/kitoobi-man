import { useTranslations } from "next-intl";
import type { MainPage } from "@/data/answers";
import { BookCard } from "./book-card";
import { catalogAddress } from "./filter-values";
import { GRADE_SAMPLES } from "./grade-samples";
import { GuestLink } from "./guest-link";
import styles from "./main-page.module.css";
import { SampleBook } from "./sample-book";

const GRADES = Array.from({ length: 11 }, (_, i) => i + 1);

/** The classes 1–11 and a few books of the lowest one that has any; everything else is in the catalogue, after signing in. */
export function GradePicker({ grade, empty, books }: Pick<MainPage, "grade" | "empty" | "books">) {
  const t = useTranslations("main");
  return (
    <section className={styles.section} aria-labelledby="grades">
      <div className={styles.in}>
        <h2 id="grades">{t("chooseGrade")}</h2>
        <div className={styles.chips} role="group" aria-labelledby="grades">
          {GRADES.map((n) => (
            <GuestLink key={n} next={catalogAddress({ grade: String(n) })} aria-current={n === grade ? "true" : undefined}>
              {n}
            </GuestLink>
          ))}
        </div>
        <div className={styles.found}>
          {books.length > 0 ? (
            <ul className={styles.books}>
              {books.map((book) => (
                <li key={book.id}>
                  <BookCard book={book} guest />
                </li>
              ))}
            </ul>
          ) : empty ? (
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
        <GuestLink next={books.length > 0 ? catalogAddress({ grade: String(grade) }) : catalogAddress()} look="soft">
          {books.length > 0 ? t("gradeAll", { n: grade }) : t("allBooks")}
        </GuestLink>
      </div>
    </section>
  );
}
