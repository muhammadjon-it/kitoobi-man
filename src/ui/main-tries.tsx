"use client";

import { useTranslations } from "next-intl";
import { type FormEvent, useRef, useState } from "react";
import { openDialog } from "@/state/ui";
import { Button } from "./button";
import { GuestLink } from "./guest-link";
import { Icon } from "./icon";
import styles from "./main-sections.module.css";
import { SampleBook } from "./sample-book";
import { Soon } from "./soon";

const QUESTIONS = 10;
const TO_PASS = 6;

/** A question to the AI teacher. It is not sent anywhere until that part exists (017-AC6); a guest is asked to sign in (018-AC1). */
export function AskTry() {
  const t = useTranslations("main");
  const common = useTranslations("common");
  const field = useRef<HTMLInputElement>(null);
  const [asked, setAsked] = useState(false);
  const ask = (event: FormEvent) => {
    event.preventDefault();
    if (!field.current?.value.trim()) return field.current?.focus();
    setAsked(true);
    openDialog({ name: "sign-in", tab: "login", next: "/catalog" });
  };
  return (
    <section className={`${styles.section} ${styles.light}`} aria-labelledby="ask">
      <div className={`${styles.in} ${styles.ask}`}>
        <div>
          <Soon />
          <h2 id="ask">{t("askTitle")}</h2>
          <p className={styles.lead}>{t("askLead")}</p>
          <form onSubmit={ask}>
            <input ref={field} aria-label={t("askLabel")} placeholder={t("askHint")} maxLength={500} autoComplete="off" />
            <Button type="submit">
              <Icon name="send" size={20} />
              {t("askSend")}
            </Button>
          </form>
          <div role="status">
            {asked && (
              <div className={styles.later}>
                <p>{t("askSoon")}</p>
                <GuestLink tab="register" look="soft" small>
                  {common("signUp")}
                </GuestLink>
              </div>
            )}
          </div>
        </div>
        <div className={styles.talk}>
          <p className={styles.question}>{t("askQuestion")}</p>
          <p>{t("askAnswer")}</p>
        </div>
      </div>
    </section>
  );
}

/** Ten squares: when is a test passed (017-AC4). */
export function TestTry() {
  const t = useTranslations("main");
  const [right, setRight] = useState(7);
  const passed = right >= TO_PASS;
  const percent = right * QUESTIONS;
  return (
    <section className={styles.section} aria-labelledby="test">
      <div className={styles.in}>
        <div>
          <Soon />
          <h2 id="test">{t("testTitle")}</h2>
        </div>
        <p className={styles.lead}>{t("testLead")}</p>
        <div className={styles.test}>
          {/* eslint-disable-next-line @next/next/no-img-element -- a small ready file */}
          <img className={styles.cover} src="/covers/tab.webp" alt="" width={600} height={848} loading="lazy" />
          <div>
            <p className={styles.score} aria-live="polite">
              {t("testRight", { n: right })} <span className={passed ? styles.good : styles.bad}>{t(passed ? "testPassed" : "testFailed")}</span>
            </p>
            <div className={styles.squares} aria-hidden="true">
              {Array.from({ length: QUESTIONS }, (_, i) => (
                <i key={i} className={i < right ? styles.filled : undefined} />
              ))}
            </div>
            <div className={styles.steps}>
              {/* Not `disabled` at the ends: the keyboard would lose its place. */}
              <Button aria-label={t("testLess")} aria-disabled={right === 0} onClick={() => setRight(Math.max(0, right - 1))}>
                <Icon name="minus" size={22} />
              </Button>
              <Button aria-label={t("testMore")} aria-disabled={right === QUESTIONS} onClick={() => setRight(Math.min(QUESTIONS, right + 1))}>
                <Icon name="plus" size={22} />
              </Button>
              <span className="muted">{t(passed ? "testPoints" : "testNeeded", { percent })}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const AGES = [7, 10, 12, 16];
const AGE_BOOKS = [
  { cover: "rob", title: "Робинзон Крузо", tile: "#f8ead8", age: 6 },
  { cover: "yod", title: "Ёддоштҳо", tile: "#f6e7e2", age: 12 },
  { cover: "ghul", title: "Ғуломон", tile: "#efe3e3", age: 16 },
];

/** Which books are locked for a reader of the chosen age (017-AC5). */
export function AgeTry() {
  const t = useTranslations("main");
  const [age, setAge] = useState(10);
  return (
    <section className={styles.section} aria-labelledby="ages">
      <div className={`${styles.in} ${styles.ages}`}>
        <div>
          <h2 id="ages">{t("agesTitle")}</h2>
          <p className="muted">{t("agesLead")}</p>
          <div className={styles.chips} role="group" aria-label={t("agesLabel")}>
            {AGES.map((n) => (
              <button key={n} type="button" aria-pressed={n === age} onClick={() => setAge(n)}>
                {n}
              </button>
            ))}
          </div>
        </div>
        <ul>
          {AGE_BOOKS.map((book) => (
            <li key={book.cover}>
              <SampleBook {...book} locked={book.age > age} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
