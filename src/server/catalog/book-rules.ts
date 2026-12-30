import { eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { categories, subjects } from "@/db/schema";
import { dushanbeDay, now } from "../clock";
import { AppError } from "../errors";
import { text } from "../http";
import { foldText } from "../text/fold";

export const AGES = [6, 12, 16, 18] as const;
export const BOOK_LANGUAGES = ["tg", "ru", "en", "other"] as const;

export type BookInput = Record<"title" | "author" | "year" | "categoryId" | "lang" | "age" | "grade" | "subjectId", string>;

const FIELDS = ["title", "author", "year", "categoryId", "lang", "age", "grade", "subjectId"] as const;

/** The form as it came over the API; anything that is not text counts as empty. */
export const bookInput = (body: Record<string, unknown>) => Object.fromEntries(FIELDS.map((name) => [name, text(body[name])])) as BookInput;

const whole = (value: string) => (/^\d{1,9}$/.test(value) ? Number(value) : NaN);
const clean = (value: string) => value.trim().replace(/\s+/g, " ");

/** Checks the form of a book and returns the row to save, or names every wrong field (AC31). */
export async function checkBook(input: BookInput) {
  const fields: Record<string, string> = {};
  const title = clean(input.title);
  const author = clean(input.author);
  for (const [name, value] of Object.entries({ title, author })) {
    if (!value) fields[name] = "required";
    else if (value.length > 200) fields[name] = "long";
  }

  const year = whole(input.year);
  if (!input.year) fields.year = "required";
  else if (!(year >= 1900 && year <= Number(String(dushanbeDay(now())).slice(0, 4)))) fields.year = "invalid";

  const lang = BOOK_LANGUAGES.find((value) => value === input.lang);
  if (!lang) fields.lang = input.lang ? "invalid" : "required";
  const age = AGES.find((value) => String(value) === input.age);
  if (!age) fields.age = input.age ? "invalid" : "required";

  const [category] = input.categoryId ? await getDb().select().from(categories).where(eq(categories.id, whole(input.categoryId) || 0)) : [];
  if (!category) fields.categoryId = input.categoryId ? "invalid" : "required";

  let grade: number | null = null;
  let subjectId: number | null = null;
  if (category?.textbook) {
    grade = whole(input.grade);
    if (!input.grade) fields.grade = "required";
    else if (!(grade >= 1 && grade <= 11)) fields.grade = "invalid";
    const [subject] = input.subjectId ? await getDb().select().from(subjects).where(eq(subjects.id, whole(input.subjectId) || 0)) : [];
    if (!subject) fields.subjectId = input.subjectId ? "invalid" : "required";
    else subjectId = subject.id;
  }

  if (Object.keys(fields).length > 0) throw new AppError("validation", fields);
  return {
    title,
    author,
    year,
    categoryId: category!.id,
    lang: lang!,
    age: age!,
    isTextbook: category!.textbook,
    grade,
    subjectId,
    searchText: foldText(`${title} ${author}`),
    dedupeKey: [foldText(title), year, lang, grade ?? ""].join("|"),
  };
}
