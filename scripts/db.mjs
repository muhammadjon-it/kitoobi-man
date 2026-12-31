// The project's own PostgreSQL cluster in .data/pg (ADR-0002): `npm run db:start` / `npm run db:stop`.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const data = path.join(root, ".data", "pg");
const port = process.env.PGPORT_LOCAL ?? "5439";

function binDir() {
  if (process.env.PG_BIN) return process.env.PG_BIN;
  const base = "C:/Program Files/PostgreSQL";
  if (existsSync(base)) {
    const newest = readdirSync(base).sort((a, b) => Number(b) - Number(a))[0];
    if (newest) return path.join(base, newest, "bin");
  }
  return "";
}

const tool = (name) => (binDir() ? path.join(binDir(), name) : name);
const running = () => spawnSync(tool("pg_isready"), ["-h", "127.0.0.1", "-p", port], { stdio: "ignore" }).status === 0;

function start() {
  if (!existsSync(path.join(data, "PG_VERSION"))) {
    mkdirSync(data, { recursive: true });
    const made = spawnSync(
      tool("initdb"),
      ["-D", data, "-U", "kitobi", "--auth=trust", "--encoding=UTF8", "--locale-provider=icu", "--icu-locale=tg"],
      { stdio: "inherit" },
    );
    if (made.status !== 0) process.exit(made.status ?? 1);
  }
  if (running()) return console.log(`PostgreSQL already runs on 127.0.0.1:${port}`);

  // pg_ctl leaves the server running after this script ends. Not `detached`: on Windows that cancels
  // `windowsHide`, and then every PostgreSQL process opens a terminal window of its own.
  const log = path.join(root, ".data", "pg.log");
  spawnSync(tool("pg_ctl"), ["-D", data, "-l", log, "-o", `-h 127.0.0.1 -p ${port}`, "-W", "start"], {
    stdio: "ignore",
    windowsHide: true,
  });

  const until = Date.now() + 30_000;
  while (!running()) {
    if (Date.now() > until) {
      console.error("PostgreSQL did not start; see .data/pg.log");
      process.exit(1);
    }
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 250);
  }
  console.log(`PostgreSQL runs on 127.0.0.1:${port}`);
}

function stop() {
  spawnSync(tool("pg_ctl"), ["-D", data, "stop", "-m", "fast"], { stdio: "inherit" });
}

/** A full copy of a database in one file; `pg_restore` brings it back. */
function dump(url, file) {
  const made = spawnSync(tool("pg_dump"), ["--format=custom", `--file=${file}`, url], { stdio: "inherit", windowsHide: true });
  process.exit(made.status ?? 1);
}

const [command, ...args] = process.argv.slice(2);
if (command === "start") start();
else if (command === "stop") stop();
else if (command === "dump") dump(...args);
else {
  console.error("Use: node scripts/db.mjs start|stop|dump <address> <file>");
  process.exit(1);
}
