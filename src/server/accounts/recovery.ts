import { hash } from "@node-rs/argon2";
import { and, count, desc, eq, gt, isNotNull, isNull, sql } from "drizzle-orm";
import { createHash, randomBytes, randomInt } from "node:crypto";
import { getDb } from "@/db/client";
import { recoveryRequests, sessions, users } from "@/db/schema";
import { chooseLanguage } from "@/i18n/choose-language";
import { loadMessages } from "@/i18n/load-messages";
import { dushanbeDay, now } from "../clock";
import { AppError } from "../errors";
import { mailService } from "../ports/mail";
import { smsService } from "../ports/sms";
import { parseIdentifier, type Identifier } from "./identifiers";
import { clearAttempts, identifierHash } from "./lockout";
import { passwordProblem } from "./rules";

const CODE_MINUTES = 10;
const LINK_MINUTES = 60;
const CODE_TRIES = 5;
const CODES_A_DAY = 5;

const digest = (secret: string) => createHash("sha256").update(secret).digest("hex");
const siteUrl = () => process.env.SITE_URL ?? "http://localhost:3000";
const wrong = () => new AppError("validation", { code: "wrong" });

async function accountOf(identifier: Identifier) {
  const column = identifier.kind === "phone" ? users.phone : users.email;
  const [user] = await getDb().select({ id: users.id, lang: users.lang }).from(users).where(eq(column, identifier.value));
  return user;
}

export async function requestRecovery(login: string, language: string | null): Promise<{ kind: "phone" | "email" }> {
  const identifier = parseIdentifier(login);
  if (!identifier) throw new AppError("validation", { login: login.includes("@") ? "email" : "phone" });
  const service = identifier.kind === "phone" ? smsService() : mailService();
  // Asked for every request: a broken service is reported to strangers and owners alike (D4).
  await service.probe();

  const key = identifierHash(identifier.value);
  const day = dushanbeDay();
  const secret = identifier.kind === "phone" ? String(randomInt(0, 1_000_000)).padStart(6, "0") : randomBytes(32).toString("base64url");
  const user = await accountOf(identifier);
  const minutes = identifier.kind === "phone" ? CODE_MINUTES : LINK_MINUTES;

  const id = await getDb().transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${key}))`);
    if (identifier.kind === "phone") {
      const [sent] = await tx
        .select({ n: count() })
        .from(recoveryRequests)
        .where(and(eq(recoveryRequests.identifierHash, key), eq(recoveryRequests.day, day)));
      if (sent!.n >= CODES_A_DAY) throw new AppError("limit");
    }
    const [row] = await tx
      .insert(recoveryRequests)
      .values({
        identifierHash: key,
        kind: identifier.kind,
        userId: user?.id ?? null,
        secretHash: digest(secret),
        expiresAt: new Date(now().getTime() + minutes * 60_000),
        day,
      })
      .returning({ id: recoveryRequests.id });
    return row!.id;
  });

  if (user) {
    const messages = (await loadMessages(chooseLanguage({ account: user.lang, cookie: language }))) as Record<string, Record<string, string>>;
    try {
      if (identifier.kind === "phone") await smsService().send(identifier.value, `${messages.auth!.smsCode} ${secret}`);
      else await mailService().send(identifier.value, messages.auth!.mailSubject!, `${messages.auth!.mailText}\n${siteUrl()}/recover?token=${secret}`);
    } catch (error) {
      // Not sent, so it does not count towards the five (AC66).
      await getDb().delete(recoveryRequests).where(eq(recoveryRequests.id, id));
      throw error;
    }
  }
  return { kind: identifier.kind };
}

async function findByCode(login: string, code: string) {
  const [row] = await getDb()
    .select()
    .from(recoveryRequests)
    .where(and(eq(recoveryRequests.identifierHash, identifierHash(login)), eq(recoveryRequests.kind, "phone")))
    .orderBy(desc(recoveryRequests.id))
    .limit(1);
  if (!row) return null;
  // The try is counted before the code is compared, so parallel guesses cannot pass five.
  const [counted] = await getDb()
    .update(recoveryRequests)
    .set({ tries: sql`${recoveryRequests.tries} + 1` })
    .where(eq(recoveryRequests.id, row.id))
    .returning({ tries: recoveryRequests.tries });
  return counted!.tries <= CODE_TRIES && row.secretHash === digest(code) ? row : null;
}

async function findByToken(token: string) {
  const [row] = await getDb()
    .select()
    .from(recoveryRequests)
    .where(and(eq(recoveryRequests.secretHash, digest(token)), eq(recoveryRequests.kind, "email"), isNotNull(recoveryRequests.userId)));
  return row ?? null;
}

export async function confirmRecovery(input: { login: string; code: string; token: string; password: string }): Promise<{ userId: number }> {
  const problem = passwordProblem(input.password);
  if (problem) throw new AppError("validation", { password: problem });

  const row = input.token ? await findByToken(input.token) : await findByCode(input.login, input.code.trim());
  if (!row?.userId) throw wrong();
  const passwordHash = await hash(input.password);

  return getDb().transaction(async (tx) => {
    const [used] = await tx
      .update(recoveryRequests)
      .set({ usedAt: now() })
      .where(and(eq(recoveryRequests.id, row.id), isNull(recoveryRequests.usedAt), gt(recoveryRequests.expiresAt, now())))
      .returning({ id: recoveryRequests.id });
    if (!used) throw wrong();
    const [user] = await tx.update(users).set({ passwordHash }).where(eq(users.id, row.userId!)).returning();
    await tx.delete(sessions).where(eq(sessions.userId, user!.id));
    for (const login of [user!.phone, user!.email]) if (login) await clearAttempts(login);
    return { userId: user!.id };
  });
}
