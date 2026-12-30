// The project's own PostgreSQL cluster in .data/pg (ADR-0002): `npm run db:start` / `npm run db:stop`.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, openSync, readdirSync } from "node:fs";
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

  // Detached with its output in a file: a server attached to our pipes keeps the shell waiting.
  const log = openSync(path.join(root, ".data", "pg.log"), "a");
  spawn(tool("postgres"), ["-D", data, "-h", "127.0.0.1", "-p", port], {
    detached: true,
    stdio: ["ignore", log, log],
    windowsHide: true,
  }).unref();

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

const command = process.argv[2];
if (command === "start") start();
else if (command === "stop") stop();
else {
  console.error("Use: node scripts/db.mjs start|stop");
  process.exit(1);
}
