import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import type { Card } from "@/server/catalog/search";
import styles from "./catalogue.module.css";
import { nameIn } from "./names";

// The backgrounds of design v5; a book keeps its own.
const TILES = ["#fbf0d6", "#e4ebf8", "#e1e8eb", "#f6e7e2", "#deeee6", "#e4f0f7", "#f3e3ee", "#f8ead8", "#ddedef", "#e5efdf", "#e8e6f5"];

export function BookCard({ book }: { book: Card }) {
  const t = useTranslations("book");
  const locale = useLocale();
  const school = [book.grade && t("gradeOf", { n: book.grade }), book.subject && nameIn(book.subject, locale)].filter(Boolean).join(", ");
  return (
    <Link href={`/books/${book.id}`} className={book.locked ? `${styles.card} ${styles.locked}` : styles.card}>
      <span className={styles.tile} style={{ background: TILES[book.id % TILES.length] }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- served by our own checked route */}
        <img src={`/api/books/${book.id}/cover`} alt={t("coverOf", { title: book.title })} width={146} loading="lazy" />
        {book.locked && (
          <span className={styles.lock} aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <rect x="5" y="11" width="14" height="9" rx="2" />
              <path d="M8 11V8a4 4 0 0 1 8 0v3" />
            </svg>
          </span>
        )}
      </span>
      <h3>{book.title}</h3>
      <p>
        {book.author}, {book.year}
      </p>
      {school && <p>{school}</p>}
      <b>{book.locked ? t("lockedAge", { age: book.age }) : `${book.age}+`}</b>
    </Link>
  );
}
