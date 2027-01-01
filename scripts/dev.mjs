// `npm run dev`: the backend, the background work and the site together (ADR-0013).
import { spawn } from "node:child_process";
import { statSync, watch } from "node:fs";

const api = (file) => ["node", "--import", "@swc-node/register/esm-register", file];
const PARTS = {
  backend: api("api/main.ts"),
  worker: api("api/worker.ts"),
  site: ["node", "node_modules/next/dist/bin/next", "dev"],
};
const running = new Map();

function start(name) {
  const [command, ...args] = PARTS[name];
  // No input: on Windows a child waiting on a shared input pipe stops the others from starting.
  // Without "development" the backend refuses the local stand-ins for SMS and mail.
  const env = { ...process.env, NODE_ENV: "development" };
  const child = spawn(command, args, { stdio: ["ignore", "inherit", "inherit", "ipc"], windowsHide: true, env });
  running.set(name, child);
  child.on("exit", (code) => {
    if (running.get(name) !== child) return;
    running.delete(name);
    console.error(`\n[dev] The ${name} has stopped (code ${code ?? "none"}). The reason is above. The other parts keep running.\n`);
    if (name === "site") stop(code ?? 1);
  });
  return child;
}

function restart(name) {
  const old = running.get(name);
  running.delete(name);
  if (!old) return void start(name);
  old.once("exit", () => start(name));
  old.kill();
}

function stop(code = 0) {
  const children = [...running.values()];
  running.clear();
  for (const child of children) child.kill();
  process.exit(code);
}

process.on("SIGINT", () => stop());
process.on("SIGTERM", () => stop());

// The site waits for the backend, so its first page has something to show; a backend that fails does not hold it.
const backend = start("backend");
await new Promise((resolve) => {
  backend.once("message", resolve);
  backend.once("exit", resolve);
});
start("worker");
start("site");

// The site reloads its own code; the other two start again when theirs changes.
let timer;
let newest = Date.now();
watch("api", { recursive: true }, (_event, file) => {
  if (!file?.endsWith(".ts") || file.endsWith(".test.ts")) return;
  // Windows also reports a file that was only read, so ask when it was written.
  const written = statSync(`api/${file}`, { throwIfNoEntry: false })?.mtimeMs ?? 0;
  if (written <= newest) return;
  newest = written;
  clearTimeout(timer);
  timer = setTimeout(() => ["backend", "worker"].forEach(restart), 300);
});
