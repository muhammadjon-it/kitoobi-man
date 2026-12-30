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

// One row per request, also for phones and e-mails without an account, so both are limited alike.
export const recoveryRequests = pgTable(
  "recovery_requests",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    identifierHash: text("identifier_hash").notNull(),
    kind: text("kind", { enum: ["phone", "email"] }).notNull(),
    userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }),
    secretHash: text("secret_hash").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    usedAt: timestamp("used_at", { withTimezone: true }),
    tries: integer("tries").notNull().default(0),
    day: date("day", { mode: "string" }).notNull(),
  },
  (table) => [index("recovery_identifier").on(table.identifierHash, table.day), index("recovery_secret").on(table.secretHash)],
);

// The birth date changes only through a request that an admin or the owner allows.
export const birthChangeRequests = pgTable(
  "birth_change_requests",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    oldDate: date("old_date", { mode: "string" }).notNull(),
    newDate: date("new_date", { mode: "string" }).notNull(),
    reason: text("reason").notNull(),
    status: text("status", { enum: ["pending", "approved", "rejected", "applied"] }).notNull().default("pending"),
    answer: text("answer"),
    decidedBy: integer("decided_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  // One open request per person, also when two are sent at the same moment.
  (table) => [uniqueIndex("birth_requests_one_open").on(table.userId).where(sql`${table.status} in ('pending', 'approved')`)],
);
