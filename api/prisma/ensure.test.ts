import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../app";
import { SessionsService } from "../accounts/sessions.service";
import { ensureDatabase } from "./ensure";

const server = process.env.TEST_DATABASE_SERVER ?? "postgres://kitobi@127.0.0.1:5439";
const name = "kitobi_test_before_prisma";
const url = `${server}/${name}`;
const copy = `.data/backup/${name}-before-prisma.dump`;
const TOKEN = "the-token-in-the-browser-of-a-reader";

async function sql(address: string, ...queries: string[]) {
  const client = new Client({ connectionString: address });
  await client.connect();
  try {
    const results = [];
    for (const query of queries) results.push((await client.query(query)).rows as Record<string, unknown>[]);
    return results;
  } finally {
    await client.end();
  }
}

/** Every row of every table of the site, as text. */
async function everything(): Promise<Record<string, string>> {
  const [tables] = await sql(url, "select tablename from pg_tables where schemaname = 'public' and tablename <> '_prisma_migrations' order by 1");
  const names = tables!.map(({ tablename }) => String(tablename));
  const rows = await sql(url, ...names.map((table) => `select * from "${table}" order by 1`));
  return Object.fromEntries(names.map((table, i) => [table, JSON.stringify(rows[i])]));
}

describe("a database made before the move to Prisma", () => {
  beforeAll(async () => {
    process.env.DATABASE_URL = url;
    rmSync(copy, { force: true });
    await sql(`${server}/postgres`, `drop database if exists ${name} with (force)`, `create database ${name}`);
    // The same tables and the same notes about migrations as Drizzle has left.
    await sql(
      url,
      readFileSync("prisma/migrations/0_baseline/migration.sql", "utf8"),
      "create schema drizzle",
      "create table drizzle.__drizzle_migrations (id serial primary key, hash text not null, created_at bigint)",
      "insert into drizzle.__drizzle_migrations (hash) select n::text from generate_series(1, 10) n",
      `insert into users (first_name, last_name, phone, password_hash, birth_date) values ('Фирӯза', 'Каримова', '+992901234567', 'hash', '2001-05-20')`,
      `insert into sessions (user_id, token_hash, expires_at) values (1, '${createHash("sha256").update(TOKEN).digest("hex")}', now() + interval '365 days')`,
      `insert into birth_change_requests (user_id, old_date, new_date, reason) values (1, '2001-05-20', '2000-05-20', 'Хато')`,
      `insert into categories (name_tg, name_ru, name_en) values ('Санҷиш', 'Проверка', 'Check')`,
      `insert into books (title, author, year, category_id, lang, age, search_text, dedupe_key) select 'Ёдгор', 'Айнӣ', 2024, max(id), 'tg', 6, 'едгор', 'a' from categories`,
      `insert into book_versions (book_id, n, file_key, cover_key, pages) values (1, 1, 'a.pdf', 'a.webp', 4)`,
      `insert into chapter_sets (version_id, status) values (1, 'confirmed')`,
      `insert into chapters (set_id, n, title, start_page) values (1, 1, 'Боби якум', 2)`,
      `update books set current_version_id = 1`,
    );
  });
  afterAll(async () => {
    await sql(`${server}/postgres`, `drop database if exists ${name} with (force)`);
    rmSync(copy, { force: true });
  });

  /** Newer parts only add empty tables. */
  const expectSame = (after: Record<string, string>, before: Record<string, string>) => {
    expect(after).toMatchObject(before);
    for (const [table, rows] of Object.entries(after)) if (!(table in before)) expect(rows, table).toBe("[]");
  };

  // It copies the database and starts Prisma several times, which takes long on a busy computer.
  it("[016-AC2] keeps every row and session of a database made before the move", { timeout: 120_000 }, async () => {
    const before = await everything();
    expect(Object.values(before).filter((rows) => rows !== "[]").length).toBeGreaterThanOrEqual(8);

    await ensureDatabase(url);
    expectSame(await everything(), before);
    expect(existsSync(copy)).toBe(true);
    // The tables are exactly what the program expects.
    const { status, stdout } = spawnSync(process.execPath, ["node_modules/prisma/build/index.js", "migrate", "status"], { env: { ...process.env, DATABASE_URL: url }, encoding: "utf8" });
    expect(status, stdout).toBe(0);

    const app = await createApp();
    await app.init();
    expect(await app.get(SessionsService).find(TOKEN)).toMatchObject({ firstName: "Фирӯза", birthDate: "2001-05-20" });
    await app.close();

    // Another start changes nothing.
    await ensureDatabase(url);
    expectSame(await everything(), before);
  });
});
