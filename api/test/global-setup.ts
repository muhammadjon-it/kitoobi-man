import { execFileSync } from "node:child_process";

export default function setup(): void {
  if (!process.env.TEST_DATABASE_SERVER) execFileSync(process.execPath, ["scripts/db.mjs", "start"], { stdio: "inherit" });
}
