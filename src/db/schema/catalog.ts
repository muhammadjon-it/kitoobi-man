import { sql } from "drizzle-orm";
import { boolean, integer, pgTable, text, uniqueIndex } from "drizzle-orm/pg-core";

const names = () => ({
  nameTg: text("name_tg").notNull(),
  nameRu: text("name_ru").notNull(),
  nameEn: text("name_en").notNull(),
});

// A book of a textbook category also has a grade and a subject.
export const categories = pgTable(
  "categories",
  { id: integer("id").primaryKey().generatedAlwaysAsIdentity(), ...names(), textbook: boolean("textbook").notNull().default(false) },
  (table) => [
    uniqueIndex("categories_name_tg").on(sql`lower(${table.nameTg})`),
    uniqueIndex("categories_name_ru").on(sql`lower(${table.nameRu})`),
    uniqueIndex("categories_name_en").on(sql`lower(${table.nameEn})`),
  ],
);

export const subjects = pgTable(
  "subjects",
  { id: integer("id").primaryKey().generatedAlwaysAsIdentity(), ...names() },
  (table) => [
    uniqueIndex("subjects_name_tg").on(sql`lower(${table.nameTg})`),
    uniqueIndex("subjects_name_ru").on(sql`lower(${table.nameRu})`),
    uniqueIndex("subjects_name_en").on(sql`lower(${table.nameEn})`),
  ],
);
