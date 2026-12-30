import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import path from "node:path";
import { Client } from "pg";

/** Creates the database if it is missing and brings it to the newest migration. */
export async function ensureDatabase(url: string): Promise<void> {
  const target = new URL(url);
  const name = target.pathname.slice(1);
  const admin = new URL(url);
  admin.pathname = "/postgres";

  const server = new Client({ connectionString: admin.toString() });
  await server.connect();
  try {
    const found = await server.query("select 1 from pg_database where datname = $1", [name]);
    if (found.rowCount === 0) await server.query(`create database "${name.replaceAll('"', "")}"`);
  } finally {
    await server.end();
  }

  const client = new Client({ connectionString: url });
  await client.connect();
  try {
    await migrate(drizzle(client), { migrationsFolder: path.resolve(process.cwd(), "src/db/migrations") });
  } finally {
    await client.end();
  }
}
