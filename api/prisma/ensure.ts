import { spawnSync } from "node:child_process";
import { mkdirSync, readdirSync } from "node:fs";
import path from "node:path";
import { Client } from "pg";

const BASELINE = "0_baseline";
const OLD_MIGRATIONS = 10;

function prisma(url: string, ...args: string[]): void {
  const { status, stdout, stderr } = spawnSync(process.execPath, ["node_modules/prisma/build/index.js", ...args], { env: { ...process.env, DATABASE_URL: url }, encoding: "utf8" });
  if (status !== 0) throw new Error(`prisma ${args.join(" ")} failed\n${stdout}${stderr}`);
}

/** A full copy of the database, made before anything in it changes. */
function backUp(url: string): string {
  const folder = path.resolve(".data/backup");
  mkdirSync(folder, { recursive: true });
  const file = path.join(folder, `${new URL(url).pathname.slice(1)}-before-prisma.dump`);
  const { status, stderr } = spawnSync(process.execPath, ["scripts/db.mjs", "dump", url, file], { encoding: "utf8" });
  if (status !== 0) throw new Error(`No copy of the database could be made, so nothing was changed.\n${stderr}`);
  return file;
}

/** Creates the database if it is missing and brings it to the newest migration. Every row that is there stays. */
export async function ensureDatabase(url: string, { backup = true } = {}): Promise<void> {
  const name = new URL(url).pathname.slice(1);
  const admin = new URL(url);
  admin.pathname = "/postgres";
  const server = new Client({ connectionString: admin.toString() });
  await server.connect();
  try {
    const { rowCount } = await server.query("select 1 from pg_database where datname = $1", [name]);
    if (rowCount === 0) await server.query(`create database "${name.replaceAll('"', "")}"`);
  } finally {
    await server.end();
  }

  const client = new Client({ connectionString: url });
  await client.connect();
  try {
    const has = async (table: string) => (await client.query("select to_regclass($1) as found", [table])).rows[0].found !== null;
    const count = async (sql: string) => Number((await client.query(sql)).rows[0].count);
    if (await has("public._prisma_migrations")) {
      const wanted = readdirSync("prisma/migrations", { withFileTypes: true }).filter((entry) => entry.isDirectory()).length;
      if ((await count("select count(*) from _prisma_migrations where finished_at is not null")) === wanted) return;
    } else if (await has("public.users")) {
      // Made before Prisma (ADR-0014): the tables are the same, so the first migration only has to be marked as done.
      if ((await count("select count(*) from drizzle.__drizzle_migrations")) !== OLD_MIGRATIONS) throw new Error("This database is older than part 015: bring it up to date with that version first.");
      if (backup) console.log("A copy of the database is in", backUp(url));
      prisma(url, "migrate", "resolve", "--applied", BASELINE);
    }
  } finally {
    await client.end();
  }
  prisma(url, "migrate", "deploy");
}
