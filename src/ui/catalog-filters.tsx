"use client";

import { useLocale, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import type { Dictionaries } from "@/data/answers";
import styles from "./catalogue.module.css";
import type { FilterValues } from "./filter-values";
import { Icon } from "./icon";
import { nameIn } from "./names";
import { changedBy, useTypedEarly } from "./typed-early";

export function CatalogFilters({ values, dictionaries, onChange }: { values: FilterValues; dictionaries: Dictionaries; onChange: (values: FilterValues) => void }) {
  const t = useTranslations("book");
  const locale = useLocale();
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

  return (
    <search ref={box} className={styles.filters}>
      <div className={styles.row}>
        <label className={styles.search}>
          <Icon name="search" size={22} />
          <input type="search" name="q" aria-label={t("search")} placeholder={t("searchHint")} maxLength={200} value={values.q} onChange={(event) => set("q", event.target.value)} />
        </label>
        <div className={styles.chips} role="group" aria-label={t("category")}>
          {[{ id: "", name: t("all") }, ...dictionaries.categories.map((entry) => ({ id: String(entry.id), name: nameIn(entry, locale) }))].map((entry) => (
            <button key={entry.id} type="button" aria-pressed={values.category === entry.id} onClick={() => set("category", entry.id)}>
              {entry.name}
            </button>
          ))}
        </div>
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
