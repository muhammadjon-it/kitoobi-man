import Link from "next/link";
import { useTranslations } from "next-intl";
import type { ShelfBook } from "@/server/catalog/main-page";
import type { Card } from "@/server/catalog/search";
import { Button, ButtonLink } from "./button";
import { GradePicker } from "./grade-picker";
import { LogoMark } from "./logo";
import { MainHeader } from "./main-header";
import styles from "./main-page.module.css";

// Drawn for design v5; shown until there are enough real books.
const SAMPLES = ["math", "yod", "eng", "shoh", "rob", "zabon", "tab"];

/** What a guest sees first (design v5, screens Main and PhoneHome). */
export function MainPage({ shelf, grade, books }: { shelf: ShelfBook[]; grade: number; books: Card[] }) {
  const t = useTranslations("main");
  const book = useTranslations("book");
  const common = useTranslations("common");
  return (
    <>
      <MainHeader />
      <main>
        <section className={styles.hero}>
          <div className={`${styles.in} ${styles.top}`}>
            <h1>{t("title")}</h1>
            <div className={styles.find}>
              <p>{t("lead")}</p>
              {/* A plain form: it works before the scripts arrive. */}
              <form action="/catalog" role="search">
                <label className={styles.field}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <circle cx="11" cy="11" r="6.5" />
                    <path d="m16 16 4.5 4.5" />
                  </svg>
                  <input type="search" name="q" aria-label={book("search")} placeholder={book("searchHint")} maxLength={200} />
                </label>
                <Button type="submit" look="amber">
                  {t("find")}
                </Button>
              </form>
            </div>
          </div>
          {shelf.length > 0 ? (
            <div className={styles.shelf}>
              <ul className={`${styles.row} ${styles.real}`} aria-label={t("newBooks")}>
                {shelf.map(({ id, title }) => (
                  <li key={id}>
                    <Link href={`/books/${id}`} aria-label={title}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- served by our own checked route */}
                      <img src={`/api/books/${id}/cover`} alt="" width={600} height={848} />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <figure className={styles.shelf}>
              <div className={styles.row}>
                {SAMPLES.map((name) => (
                  // eslint-disable-next-line @next/next/no-img-element -- a small ready file
                  <img key={name} src={`/covers/${name}.webp`} alt="" width={600} height={848} />
                ))}
              </div>
              <figcaption>{t("samples")}</figcaption>
            </figure>
          )}
        </section>
        <GradePicker first={grade} initial={books} />
        <section className={styles.invite}>
          <div className={styles.in}>
            <h2>{t("invite")}</h2>
            <ButtonLink href="/register" look="amber">
              {common("signUp")}
            </ButtonLink>
          </div>
        </section>
      </main>
      <footer className={styles.footer}>
        <Ornament />
        <div className={styles.in}>
          <span className={styles.logo}>
            <LogoMark light />
            {common("appName")}
          </span>
          <Link href="/catalog">{common("catalog")}</Link>
          <Link href="/login">{common("signIn")}</Link>
        </div>
      </footer>
    </>
  );
}

/** The amber pattern of design v5. */
function Ornament() {
  return (
    <svg className={styles.ornament} width="100%" height="38" aria-hidden="true">
      <defs>
        <pattern id="ornament" width="38" height="38" patternUnits="userSpaceOnUse">
          <g transform="scale(.8636)" fill="none" stroke="#F4C152" strokeWidth="1.8">
            <path d="M9 9h26v26H9z" />
            <path d="M22 3.6 40.4 22 22 40.4 3.6 22z" />
            <circle cx="22" cy="22" r="4.5" fill="#F4C152" stroke="none" />
            <path d="M-3.6 22H3.6M40.4 22h7.2" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="38" fill="url(#ornament)" />
    </svg>
  );
}
