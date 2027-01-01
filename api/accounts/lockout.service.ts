import { Injectable } from "@nestjs/common";
import { createHash } from "node:crypto";
import { now } from "@/shared/clock";
import { AppError } from "../common/errors";
import { PrismaService } from "../prisma/prisma.service";
import { parseIdentifier } from "./identifiers";

const LIMIT = 5;
const PAUSE_MS = 15 * 60 * 1000;

// Kept by what was typed, not by account (001-D3): an unknown phone behaves like a known one.
export const identifierHash = (login: string): string =>
  createHash("sha256")
    .update(parseIdentifier(login)?.value ?? login.trim().toLowerCase())
    .digest("hex");

const locked = (until: Date) => new AppError("locked", undefined, { until: until.toISOString() });

@Injectable()
export class LockoutService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Counts the attempt before the password is checked, so parallel guesses cannot pass the limit.
   * Returns what to call when the password was wrong or right.
   */
  async takeAttempt(login: string) {
    const key = identifierHash(login);
    const at = now();
    // One statement, so two attempts at the same moment are both counted.
    const [row] = await this.prisma.$queryRaw<[{ fails: number; lockedUntil: Date | null }]>`
      insert into login_attempts as a (identifier_hash, fails) values (${key}, 1)
      on conflict (identifier_hash) do update set
        fails = case when a.locked_until <= ${at} then 1 else a.fails + 1 end,
        locked_until = case when a.locked_until <= ${at} then null else a.locked_until end
      returning fails, locked_until as "lockedUntil"`;

    const pause = async (): Promise<Date> => {
      const until = new Date(at.getTime() + PAUSE_MS);
      const [kept] = await this.prisma.$queryRaw<[{ until: Date }]>`
        update login_attempts set locked_until = coalesce(locked_until, ${until}) where identifier_hash = ${key} returning locked_until as until`;
      return kept.until;
    };

    if (row.lockedUntil) throw locked(row.lockedUntil);
    if (row.fails > LIMIT) throw locked(await pause());

    return {
      wrong: async (): Promise<AppError> => (row.fails >= LIMIT ? locked(await pause()) : new AppError("auth_required")),
      right: () => this.clear(login),
    };
  }

  /** What to answer without counting an attempt: the pause while there is one. */
  async refusal(login: string): Promise<AppError> {
    const paused = await this.prisma.loginAttempt.findFirst({ where: { identifierHash: identifierHash(login), lockedUntil: { gt: now() } } });
    return paused?.lockedUntil ? locked(paused.lockedUntil) : new AppError("auth_required");
  }

  async clear(login: string): Promise<void> {
    await this.prisma.loginAttempt.deleteMany({ where: { identifierHash: identifierHash(login) } });
  }
}
