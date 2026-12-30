import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

export type Db = NodePgDatabase<typeof schema>;

const DEFAULT_URL = "postgres://kitobi@127.0.0.1:5439/kitobi";

// Kept on globalThis so that the development server's reloads do not open new pools.
const holder = globalThis as unknown as { kitobiDb?: { url: string; pool: Pool; db: Db } };

export function databaseUrl(): string {
  return process.env.DATABASE_URL ?? DEFAULT_URL;
}

export function getDb(): Db {
  const url = databaseUrl();
  if (holder.kitobiDb?.url !== url) {
    const pool = new Pool({ connectionString: url, max: 10 });
    holder.kitobiDb = { url, pool, db: drizzle(pool, { schema }) };
  }
  return holder.kitobiDb.db;
}

export async function closeDb(): Promise<void> {
  const current = holder.kitobiDb;
  holder.kitobiDb = undefined;
  await current?.pool.end();
}
