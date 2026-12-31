// `npm run owner:create`: makes the one owner of the site. The password is typed here, never saved in a file.
import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import { AccountsService } from "@api/accounts/accounts.service";
import { AppModule } from "@api/app.module";
import { AppError } from "@api/common/errors";
import { PrismaService } from "@api/prisma/prisma.service";

const app = await NestFactory.createApplicationContext(AppModule, { logger: ["error"] });
const users = app.get(PrismaService).user;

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
  if (await users.findFirst({ where: { role: "owner" } })) return console.log("The owner already exists.");

  const firstName = await ask("First name: ");
  const lastName = await ask("Last name: ");
  const birthDate = await ask("Date of birth (YYYY-MM-DD): ");
  const login = await ask("Phone or e-mail: ");
  process.stdout.write("Password (not shown, at least 8 characters): ");
  hidden = true;
  const password = await ask("");
  hidden = false;
  process.stdout.write("\n");

  const { userId } = await app.get(AccountsService).register({ firstName, lastName, birthDate, login, password, lang: "tg" });
  await users.update({ where: { id: userId }, data: { role: "owner" } });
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
  await app.close();
}
