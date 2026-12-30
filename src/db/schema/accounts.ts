import { sql } from "drizzle-orm";
import { date, index, integer, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

export const users = pgTable(
  "users",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    role: text("role", { enum: ["reader", "admin", "owner"] }).notNull().default("reader"),
    firstName: text("first_name").notNull(),
    lastName: text("last_name").notNull(),
    phone: text("phone").unique(),
    email: text("email").unique(),
    passwordHash: text("password_hash").notNull(),
    birthDate: date("birth_date", { mode: "string" }).notNull(),
    lang: text("lang", { enum: ["tg", "ru", "en"] }).notNull().default("tg"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  // D5: there is one owner.
  (table) => [uniqueIndex("users_one_owner").on(table.role).where(sql`${table.role} = 'owner'`)],
);

export const sessions = pgTable(
  "sessions",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull().unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  },
  (table) => [index("sessions_user").on(table.userId)],
);

export const loginAttempts = pgTable("login_attempts", {
  identifierHash: text("identifier_hash").primaryKey(),
  fails: integer("fails").notNull().default(0),
  lockedUntil: timestamp("locked_until", { withTimezone: true }),
});
