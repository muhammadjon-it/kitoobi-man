"use client";

import { useLocale, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import type { Dictionaries } from "./book-form";
import styles from "./catalogue.module.css";
import { nameIn } from "./names";

export type FilterValues = Record<"q" | "category" | "grade" | "subject" | "lang" | "age", string>;
export const NO_FILTERS: FilterValues = { q: "", category: "", grade: "", subject: "", lang: "", age: "" };

export function CatalogFilters({ values, dictionaries, onChange }: { values: FilterValues; dictionaries: Dictionaries; onChange: (values: FilterValues) => void }) {
  const t = useTranslations("book");
  const locale = useLocale();
  const set = (name: keyof FilterValues, value: string) => onChange({ ...values, [name]: value });
  const select = (name: keyof FilterValues, label: string, options: ReactNode) => (
    <select aria-label={label} value={values[name]} onChange={(event) => set(name, event.target.value)}>
      <option value="">{label}</option>
      {options}
    </select>
  );

  return (
    <search className={styles.filters}>
      <input type="search" aria-label={t("search")} placeholder={t("searchHint")} maxLength={200} value={values.q} onChange={(event) => set("q", event.target.value)} />
      <div className={styles.chips} role="group" aria-label={t("category")}>
        {[{ id: "", name: t("all") }, ...dictionaries.categories.map((entry) => ({ id: String(entry.id), name: nameIn(entry, locale) }))].map((entry) => (
          <button key={entry.id} type="button" aria-pressed={values.category === entry.id} onClick={() => set("category", entry.id)}>
            {entry.name}
          </button>
        ))}
      </div>
      <div className={styles.selects}>
        {select("grade", t("grade"), Array.from({ length: 11 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>))}
        {select("subject", t("subject"), dictionaries.subjects.map((entry) => <option key={entry.id} value={entry.id}>{nameIn(entry, locale)}</option>))}
        {select("lang", t("language"), (["tg", "ru", "en", "other"] as const).map((lang) => <option key={lang} value={lang}>{t(`languages.${lang}`)}</option>))}
        {select("age", t("age"), [6, 12, 16, 18].map((age) => <option key={age} value={age}>{age}+</option>))}
      </div>
    </search>
  );
}
