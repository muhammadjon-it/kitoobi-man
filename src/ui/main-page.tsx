import Link from "next/link";
import { useTranslations } from "next-intl";
import type { MainPage as Data } from "@/data/answers";
import { Button, ButtonLink } from "./button";
import { GradePicker } from "./grade-picker";
import { LogoMark } from "./logo";
import { ClubSection, ParentsSection, PlaceSection, PriceSection, QuestionsSection, ReadSection } from "./main-sections";
import { AgeTry, AskTry, TestTry } from "./main-tries";
import { MainHeader } from "./main-header";
import { Ornament } from "./ornament";
import styles from "./main-page.module.css";

// Drawn for design v5, with its made-up readers; shown until there are enough real books (017-AC2).
const SAMPLES = [
  { cover: "math", reader: "Лайло К.", did: "read" },
  { cover: "yod", reader: "Фирӯза К.", did: "page", n: 64 },
  { cover: "eng", reader: "Далер Н.", did: "test", n: 90 },
  { cover: "shoh", reader: "Мадина С.", did: "exam", n: 95 },
  { cover: "rob", reader: "Умед Р.", did: "page", n: 112 },
  { cover: "zabon", reader: "Сомон Ҷ.", did: "read" },
  { cover: "tab", reader: "Нигина К.", did: "page", n: 34 },
] as const;
const DID = { read: "sampleRead", page: "samplePage", test: "sampleTest", exam: "sampleExam" } as const;
const LAST = ["eng", "yod", "shoh", "tab", "rob", "zabon", "math"];

/** What a guest sees first (design v5, screens Main and PhoneHome). */
export function MainPage({ shelf, grade, empty }: Data) {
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
              <div className={`${styles.row} ${styles.sample}`}>
                {SAMPLES.map(({ cover, reader, did, ...rest }) => (
                  <div key={cover}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- a small ready file */}
                    <img src={`/covers/${cover}.webp`} alt="" width={600} height={848} />
                    <p>
                      <b>{reader}</b>
                      <span className={did === "test" || did === "exam" ? styles.good : undefined}>{t(DID[did], { n: "n" in rest ? rest.n : 0 })}</span>
                    </p>
                  </div>
                ))}
              </div>
              <figcaption>{t("samples")}</figcaption>
            </figure>
          )}
        </section>
        <PlaceSection />
        <GradePicker first={grade} noBooks={empty} />
        <AskTry />
        <ReadSection />
        <TestTry />
        <ClubSection />
        <AgeTry />
        <ParentsSection />
        <PriceSection />
        <QuestionsSection />
        <section className={styles.invite}>
          <div className={styles.in}>
            <h2>{t("invite")}</h2>
            <ButtonLink href="/register" look="amber">
              {common("signUp")}
            </ButtonLink>
          </div>
          <div className={`${styles.row} ${styles.last}`}>
            {LAST.map((cover) => (
              // eslint-disable-next-line @next/next/no-img-element -- a small ready file
              <img key={cover} src={`/covers/${cover}.webp`} alt="" width={600} height={848} loading="lazy" />
            ))}
          </div>
        </section>
      </main>
      <footer className={styles.footer}>
        <Ornament className={styles.ornament} />
        <div className={styles.in}>
          <span className={styles.logo}>
            <LogoMark light />
            {common("appName")}
          </span>
          <Link href="/catalog">{common("catalog")}</Link>
          <Link href="/market">{t("market")}</Link>
          <Link href="/login">{common("signIn")}</Link>
        </div>
      </footer>
    </>
  );
}
