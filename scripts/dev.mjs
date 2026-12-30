// `npm run dev`: the site and the background worker together (ADR-0001).
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";

const children = [spawn("npx next dev", { stdio: "inherit", shell: true })];
if (existsSync("src/worker/index.ts")) {
  children.push(spawn("npx tsx watch src/worker/index.ts", { stdio: "inherit", shell: true }));
}

const stop = () => children.forEach((child) => child.kill());
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
children[0].on("exit", (code) => {
  stop();
  process.exit(code ?? 0);
});
