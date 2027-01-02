"use client";

import { useLocale, useTranslations } from "next-intl";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import type { Dictionaries } from "@/data/answers";
import { Button } from "./button";
import styles from "./catalogue.module.css";
import type { FilterValues } from "./filter-values";
import { Icon } from "./icon";
import { nameIn } from "./names";
import { changedBy, useTypedEarly } from "./typed-early";

const GRADES = ["", ...Array.from({ length: 11 }, (_, i) => String(i + 1))];

/** The search, then the category, subject, language and age, then the classes in one row; on a phone the middle part opens with a button (018-AC13). */
export function CatalogFilters({ values, dictionaries, onChange }: { values: FilterValues; dictionaries: Dictionaries; onChange: (values: FilterValues) => void }) {
  const t = useTranslations("book");
  const locale = useLocale();
  const more = useId();
  const [open, setOpen] = useState(false);
  const chosen = [values.category, values.subject, values.lang, values.age].filter(Boolean).length;
  const set = (name: keyof FilterValues, value: string) => onChange({ ...values, [name]: value });
  const box = useTypedEarly<HTMLElement>((typed) => {
    const early = changedBy(typed, values);
    if (early) onChange({ ...values, ...early });
  });
  const select = (name: keyof FilterValues, label: string, options: ReactNode) => (
    <select name={name} aria-label={label} value={values[name]} onChange={(event) => set(name, event.target.value)}>
      <option value="">{label}</option>
      {options}
    </select>
  );

  // On a phone the chosen class may stand beyond the edge of its row.
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const [one, all] = [row.current?.querySelector<HTMLElement>('[aria-pressed="true"]'), row.current];
    if (one && all) all.scrollLeft = one.offsetLeft - (all.clientWidth - one.clientWidth) / 2;
  }, [values.grade]);

  return (
    <search ref={box} className={styles.filters}>
      <div className={styles.row}>
        <label className={styles.search}>
          <Icon name="search" size={22} />
          <input type="search" name="q" aria-label={t("search")} placeholder={t("searchHint")} maxLength={200} value={values.q} onChange={(event) => set("q", event.target.value)} />
        </label>
        <Button look="outline" className={styles.filter} aria-expanded={open} aria-controls={more} aria-label={chosen ? t("filterChosen", { n: chosen }) : undefined} onClick={() => setOpen(!open)}>
          {t("filter")}
          {chosen > 0 && <b>{chosen}</b>}
        </Button>
      </div>
      <div id={more} className={open ? `${styles.more} ${styles.open}` : styles.more}>
        <div className={styles.chips} role="group" aria-label={t("category")}>
          {[{ id: "", name: t("all") }, ...dictionaries.categories.map((entry) => ({ id: String(entry.id), name: nameIn(entry, locale) }))].map((entry) => (
            <button key={entry.id} type="button" aria-pressed={values.category === entry.id} onClick={() => set("category", entry.id)}>
              {entry.name}
            </button>
          ))}
        </div>
        {select("subject", t("subject"), dictionaries.subjects.map((entry) => <option key={entry.id} value={entry.id}>{nameIn(entry, locale)}</option>))}
        {select("lang", t("language"), (["tg", "ru", "en", "other"] as const).map((lang) => <option key={lang} value={lang}>{t(`languages.${lang}`)}</option>))}
        {select("age", t("age"), [6, 12, 16, 18].map((age) => <option key={age} value={age}>{age}+</option>))}
      </div>
      <div ref={row} className={`${styles.chips} ${styles.grades}`} role="group" aria-label={t("grade")}>
        {GRADES.map((n) => (
          <button key={n} type="button" aria-pressed={values.grade === n} onClick={() => set("grade", n)}>
            {n || t("all")}
          </button>
        ))}
      </div>
    </search>
  );
}
