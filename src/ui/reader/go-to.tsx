"use client";

import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import type { Reading } from "@/data/answers";
import { Button } from "../button";
import { askedPage } from "./pager";
import styles from "./reader.module.css";

type Props = { pages: number; chapters: Reading["chapters"]; chapter: number; onGo: (page: number) => void };

/** Opens a page by its number or a chapter by its name (003-AC4). A page that is not in the book leaves everything in place (003-AC5). */
export function GoTo({ pages, chapters, chapter, onGo }: Props) {
  const t = useTranslations("reader");
  const [typed, setTyped] = useState("");
  const [wrong, setWrong] = useState(false);
  const message = useId();

  const options = chapters.map(({ title, startPage }, index) => (
    <option key={index} value={index}>
      {title} ({startPage})
    </option>
  ));
  // What is shown is not a choice, so the open chapter can be chosen too. It stands after that chapter: the keys go on from here.
  options.splice(
    chapter + 1,
    0,
    <option key="shown" value="" hidden>
      {chapters[chapter]?.title ?? t("chooseChapter")}
    </option>,
  );

  return (
    <div className={styles.goTo}>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          const page = askedPage(typed, pages);
          setWrong(page === null);
          if (page === null) return;
          setTyped("");
          onGo(page);
        }}
      >
        <label>
          <span>{t("goTo")}</span>
          <input
            inputMode="numeric"
            autoComplete="off"
            value={typed}
            aria-invalid={wrong}
            aria-describedby={wrong ? message : undefined}
            onChange={({ target }) => {
              setTyped(target.value);
              setWrong(false);
            }}
          />
        </label>
        <Button type="submit" look="soft" small>
          {t("go")}
        </Button>
      </form>
      {chapters.length > 0 && (
        <label>
          <span>{t("chapter")}</span>
          <select value="" onChange={({ target }) => onGo(chapters[Number(target.value)]!.startPage)}>
            {options}
          </select>
        </label>
      )}
      {wrong && (
        <p id={message} role="alert">
          {t("noSuchPage", { total: pages })}
        </p>
      )}
    </div>
  );
}
