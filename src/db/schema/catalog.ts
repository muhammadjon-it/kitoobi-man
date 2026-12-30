import { sql } from "drizzle-orm";
import { boolean, index, integer, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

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

export const books = pgTable(
  "books",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    title: text("title").notNull(),
    author: text("author").notNull(),
    year: integer("year").notNull(),
    categoryId: integer("category_id").notNull().references(() => categories.id),
    lang: text("lang", { enum: ["tg", "ru", "en", "other"] }).notNull(),
    age: integer("age").notNull(),
    isTextbook: boolean("is_textbook").notNull().default(false),
    grade: integer("grade"),
    subjectId: integer("subject_id").references(() => subjects.id),
    status: text("status", { enum: ["draft", "published", "hidden"] }).notNull().default("draft"),
    hasPermission: boolean("has_permission").notNull().default(false),
    // The version readers see; a plain number, because versions point back to their book.
    currentVersionId: integer("current_version_id"),
    searchText: text("search_text").notNull(),
    dedupeKey: text("dedupe_key").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("books_dedupe").on(table.dedupeKey), index("books_search").using("gin", sql`${table.searchText} gin_trgm_ops`)],
);

export const bookVersions = pgTable(
  "book_versions",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    bookId: integer("book_id").notNull().references(() => books.id, { onDelete: "cascade" }),
    n: integer("n").notNull(),
    fileKey: text("file_key").notNull(),
    coverKey: text("cover_key").notNull(),
    pages: integer("pages").notNull(),
    note: text("note"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
  },
  (table) => [uniqueIndex("book_versions_n").on(table.bookId, table.n)],
);
