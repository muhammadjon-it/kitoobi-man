import { asc, eq, ne, and, or, sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { categories, subjects } from "@/db/schema";
import { AppError } from "../errors";

export type Kind = "categories" | "subjects";
export type Names = { nameTg: string; nameRu: string; nameEn: string };

const KEYS = ["nameTg", "nameRu", "nameEn"] as const;
const tables = { categories, subjects };

/** What the book form and the catalogue filters offer. */
export async function listDictionaries() {
  const db = getDb();
  const [allCategories, allSubjects] = await Promise.all([
    db.select().from(categories).orderBy(asc(categories.nameTg)),
    db.select().from(subjects).orderBy(asc(subjects.nameTg)),
  ]);
  return { categories: allCategories, subjects: allSubjects };
}

export async function saveEntry(kind: Kind, input: Names, id?: number): Promise<{ id: number }> {
  const table = tables[kind];
  const clean = Object.fromEntries(KEYS.map((key) => [key, input[key].trim().replace(/\s+/g, " ")])) as Names;
  const wrong = KEYS.filter((key) => !clean[key] || clean[key].length > 60);
  if (wrong.length > 0) throw new AppError("validation", Object.fromEntries(wrong.map((key) => [key, clean[key] ? "long" : "required"])));

  const same = (key: (typeof KEYS)[number]) => sql<boolean>`lower(${table[key]}) = lower(${clean[key]})`;
  const clashes = await getDb()
    .select({ nameTg: same("nameTg"), nameRu: same("nameRu"), nameEn: same("nameEn") })
    .from(table)
    .where(and(id === undefined ? undefined : ne(table.id, id), or(...KEYS.map(same))));
  if (clashes.length > 0) {
    throw new AppError("conflict", Object.fromEntries(KEYS.filter((key) => clashes.some((row) => row[key])).map((key) => [key, "taken"])));
  }

  // The unique indexes stop two equal names saved at the same moment.
  const [row] =
    id === undefined
      ? await getDb().insert(table).values(clean).onConflictDoNothing().returning({ id: table.id })
      : await getDb().update(table).set(clean).where(eq(table.id, id)).returning({ id: table.id });
  if (!row) throw id === undefined ? new AppError("conflict", { nameTg: "taken" }) : new AppError("not_found");
  return row;
}
