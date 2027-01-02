import { Injectable } from "@nestjs/common";
import { hash } from "@node-rs/argon2";
import { createHash, randomBytes, randomInt } from "node:crypto";
import { chooseLanguage } from "@/i18n/choose-language";
import { loadMessages } from "@/i18n/load-messages";
import { dushanbeDay, now } from "@/shared/clock";
import { safeNext } from "@/shared/safe-next";
import { AppError } from "../common/errors";
import { mailService } from "../ports/mail";
import { smsService } from "../ports/sms";
import { fromDay, PrismaService } from "../prisma/prisma.service";
import { AccountsService } from "./accounts.service";
import { type Identifier, parseIdentifier } from "./identifiers";
import { identifierHash, LockoutService } from "./lockout.service";
import { passwordProblem } from "./rules";

const CODE_MINUTES = 10;
const LINK_MINUTES = 60;
const CODE_TRIES = 5;
const CODES_A_DAY = 5;

const digest = (secret: string) => createHash("sha256").update(secret).digest("hex");
const siteUrl = () => process.env.SITE_URL ?? "http://localhost:3000";
const wrong = () => new AppError("validation", { code: "wrong" });

@Injectable()
export class RecoveryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly accounts: AccountsService,
    private readonly lockout: LockoutService,
  ) {}

  /** Sends a code to a phone or a link to an e-mail. An unknown one gets the same answer as a known one. `next` opens after the new password (018-AC4). */
  async request(login: string, language: string | null, next: string): Promise<{ kind: "phone" | "email" }> {
    const identifier = parseIdentifier(login);
    if (!identifier) throw new AppError("validation", { login: login.includes("@") ? "email" : "phone" });
    const byPhone = identifier.kind === "phone";
    // Asked for every request: a broken service is reported to strangers and owners alike (001-D4).
    await (byPhone ? smsService() : mailService()).probe();

    const secret = byPhone ? String(randomInt(0, 1_000_000)).padStart(6, "0") : randomBytes(32).toString("base64url");
    const user = await this.accounts.findBy(identifier);
    const id = await this.remember(identifier, secret, user?.id ?? null);
    if (user) {
      const sent = send(identifier, secret, chooseLanguage({ account: user.lang, cookie: language }), safeNext(next)).catch(async (error: unknown) => {
        // Not sent, so it does not count towards the five (001-AC66).
        await this.prisma.recoveryRequest.deleteMany({ where: { id } });
        throw error;
      });
      // A letter takes a second or more: waiting for it would show that the account exists (001-AC64).
      if (byPhone) await sent;
      else sent.catch(() => console.error("A letter was not sent."));
    }
    return { kind: identifier.kind };
  }

  /** Sets the new password, once, and ends every session of the person. */
  async confirm(input: { login: string; code: string; token: string; password: string }): Promise<{ userId: number }> {
    const problem = passwordProblem(input.password);
    if (problem) throw new AppError("validation", { password: problem });

    const row = input.token ? await this.findByToken(input.token) : await this.findByCode(input.login, input.code.trim());
    if (!row?.userId) throw wrong();
    const { id, userId } = row;
    const passwordHash = await hash(input.password);

    const user = await this.prisma.$transaction(async (tx) => {
      const { count } = await tx.recoveryRequest.updateMany({ where: { id, usedAt: null, expiresAt: { gt: now() } }, data: { usedAt: now() } });
      if (count === 0) throw wrong();
      // Another link that was sent earlier must not change the password again.
      await tx.recoveryRequest.updateMany({ where: { userId, usedAt: null }, data: { usedAt: now() } });
      await tx.session.deleteMany({ where: { userId } });
      return tx.user.update({ where: { id: userId }, data: { passwordHash } });
    });
    for (const login of [user.phone, user.email]) if (login) await this.lockout.clear(login);
    return { userId };
  }

  private remember({ kind, value }: Identifier, secret: string, userId: number | null): Promise<number> {
    const key = identifierHash(value);
    const day = fromDay(dushanbeDay());
    const minutes = kind === "phone" ? CODE_MINUTES : LINK_MINUTES;
    return this.prisma.$transaction(async (tx) => {
      // Requests for the same phone wait for each other here, so the daily limit cannot be passed.
      await tx.$executeRaw`select pg_advisory_xact_lock(hashtext(${key}))`;
      if (kind === "phone" && (await tx.recoveryRequest.count({ where: { identifierHash: key, day } })) >= CODES_A_DAY) throw new AppError("limit");
      const { id } = await tx.recoveryRequest.create({
        data: { identifierHash: key, kind, userId, secretHash: digest(secret), expiresAt: new Date(now().getTime() + minutes * 60_000), day },
      });
      return id;
    });
  }

  private async findByCode(login: string, code: string) {
    const row = await this.prisma.recoveryRequest.findFirst({ where: { identifierHash: identifierHash(login), kind: "phone" }, orderBy: { id: "desc" } });
    if (!row) return null;
    // The try is counted before the code is compared, so parallel guesses cannot pass five.
    const { tries } = await this.prisma.recoveryRequest.update({ where: { id: row.id }, data: { tries: { increment: 1 } } });
    return tries <= CODE_TRIES && row.secretHash === digest(code) ? row : null;
  }

  private findByToken(token: string) {
    return this.prisma.recoveryRequest.findFirst({ where: { secretHash: digest(token), kind: "email", userId: { not: null } } });
  }
}

async function send({ kind, value }: Identifier, secret: string, language: Parameters<typeof loadMessages>[0], next: string): Promise<void> {
  const { auth } = (await loadMessages(language)) as { auth: Record<"smsCode" | "mailSubject" | "mailText", string> };
  if (kind === "phone") await smsService().send(value, `${auth.smsCode} ${secret}`);
  else await mailService().send(value, auth.mailSubject, `${auth.mailText}\n${siteUrl()}/recover?token=${secret}${next === "/" ? "" : `&next=${encodeURIComponent(next)}`}`);
}
