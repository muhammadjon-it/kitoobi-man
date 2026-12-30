// `npm run owner:create`: makes the one owner of the site. The password is typed here, never saved in a file.
import { eq } from "drizzle-orm";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import { closeDb, getDb } from "../src/db/client";
import { users } from "../src/db/schema";
import { register } from "../src/server/accounts/register";
import { AppError } from "../src/server/errors";

let hidden = false;
const output = new Writable({
  write(chunk, _encoding, done) {
    if (!hidden) process.stdout.write(chunk);
    done();
  },
});
const terminal = createInterface({ input: process.stdin, output, terminal: true });
const ask = (question: string) => new Promise<string>((resolve) => terminal.question(question, resolve));

async function main() {
  const [owner] = await getDb().select({ id: users.id }).from(users).where(eq(users.role, "owner"));
  if (owner) return console.log("The owner already exists.");

  const firstName = await ask("First name: ");
  const lastName = await ask("Last name: ");
  const birthDate = await ask("Date of birth (YYYY-MM-DD): ");
  const login = await ask("Phone or e-mail: ");
  process.stdout.write("Password (not shown, at least 8 characters): ");
  hidden = true;
  const password = await ask("");
  hidden = false;
  process.stdout.write("\n");

  const { userId } = await register({ firstName, lastName, birthDate, login, password, lang: "tg" });
  await getDb().update(users).set({ role: "owner" }).where(eq(users.id, userId));
  console.log("The owner is created. Sign in on the site.");
}

try {
  await main();
} catch (error) {
  if (!(error instanceof AppError)) throw error;
  console.error("Not created:", JSON.stringify(error.fields ?? error.code));
  process.exitCode = 1;
} finally {
  terminal.close();
  await closeDb();
}
