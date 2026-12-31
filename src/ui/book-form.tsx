"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "./button";
import { Field, SelectField } from "./field";
import { nameIn, type Named } from "./names";
import styles from "./owner.module.css";
import { SendFailed } from "./states";
import { useApiForm } from "./use-api-form";

export type Dictionaries = { categories: (Named & { id: number; textbook: boolean })[]; subjects: (Named & { id: number })[] };
export type BookValues = Record<"title" | "author" | "year" | "categoryId" | "lang" | "age" | "grade" | "subjectId", string>;

export const EMPTY_BOOK: BookValues = { title: "", author: "", year: "", categoryId: "", lang: "", age: "", grade: "", subjectId: "" };

/** The data of a book, for adding one and for changing it. */
export function BookForm(props: {
  dictionaries: Dictionaries;
  url: string;
  method?: string;
  initial?: BookValues;
  /** Sent with the fields, such as the id of the uploaded file. */
  extra?: Record<string, string>;
  submitLabel: string;
  look?: "primary" | "outline";
  onSaved: (data: { id: number }) => void;
}) {
  const t = useTranslations("owner");
  const locale = useLocale();
  const form = useApiForm<Record<string, string>, { id: number }>({
    url: props.url,
    method: props.method,
    initial: props.initial ?? EMPTY_BOOK,
    extra: props.extra,
    onSuccess: props.onSaved,
  });
  const problem = (name: string) => {
    const code = form.fieldError(name);
    return code ? t(`bookErrors.${code}`) : undefined;
  };
  const textbook = props.dictionaries.categories.find((category) => String(category.id) === form.values.categoryId)?.textbook;
  const exists = form.error?.code === "conflict" ? Number(form.error.bookId) : 0;
  const choose = <option value="">{t("choose")}</option>;

  return (
    <form {...form.form} className={`${styles.stack} ${styles.wide}`}>
      {problem("file") && <p role="alert" className={styles.problem}>{problem("file")}</p>}
      <div className={styles.fields}>
        <Field label={t("title")} error={problem("title")} {...form.field("title")} />
        <Field label={t("author")} error={problem("author")} {...form.field("author")} />
        <Field label={t("year")} inputMode="numeric" error={problem("year")} {...form.field("year")} />
        <SelectField label={t("age")} error={problem("age")} {...form.field("age")}>
          {choose}
          {[6, 12, 16, 18].map((age) => (
            <option key={age} value={age}>
              {age}+
            </option>
          ))}
        </SelectField>
        <SelectField label={t("category")} error={problem("categoryId")} {...form.field("categoryId")}>
          {choose}
          {props.dictionaries.categories.map((category) => (
            <option key={category.id} value={category.id}>
              {nameIn(category, locale)}
            </option>
          ))}
        </SelectField>
        <SelectField label={t("bookLanguage")} error={problem("lang")} {...form.field("lang")}>
          {choose}
          {(["tg", "ru", "en", "other"] as const).map((lang) => (
            <option key={lang} value={lang}>
              {t(`languages.${lang}`)}
            </option>
          ))}
        </SelectField>
        {textbook && (
          <>
            <SelectField label={t("grade")} error={problem("grade")} {...form.field("grade")}>
              {choose}
              {Array.from({ length: 11 }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1}
                </option>
              ))}
            </SelectField>
            <SelectField label={t("subject")} error={problem("subjectId")} {...form.field("subjectId")}>
              {choose}
              {props.dictionaries.subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {nameIn(subject, locale)}
                </option>
              ))}
            </SelectField>
          </>
        )}
      </div>
      {exists > 0 && (
        <p>
          <Link href={`/owner/books/${exists}`} style={{ color: "var(--blue)", fontWeight: 600 }}>{t("addVersionInstead")}</Link>
        </p>
      )}
      {form.failed && <SendFailed onRetry={form.retry} />}
      <Button type="submit" look={props.look} disabled={form.pending} style={{ alignSelf: "start" }}>
        {props.submitLabel}
      </Button>
    </form>
  );
}
