// One database per test worker (ADR-0002); `useTestDb()` gives each test empty tables.
import { sql } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach } from "vitest";
import { closeDb, getDb } from "@/db/client";
import { ensureDatabase } from "@/db/ensure";

const base = process.env.TEST_DATABASE_SERVER ?? "postgres://kitobi@127.0.0.1:5439";

export function useTestDb(): void {
  const url = `${base}/kitobi_test_${process.env.VITEST_POOL_ID ?? "1"}`;

  beforeAll(async () => {
    process.env.DATABASE_URL = url;
    await ensureDatabase(url);
  });

  beforeEach(async () => {
    await getDb().execute(sql`
      do $$
      declare names text;
      begin
        select string_agg(format('%I', tablename), ', ') into names from pg_tables where schemaname = 'public';
        if names is not null then execute 'truncate table ' || names || ' restart identity cascade'; end if;
      end $$`);
  });

  afterAll(async () => {
    await closeDb();
  });
}
