import { eq, sql } from "drizzle-orm";
import { createHash } from "node:crypto";
import { getDb } from "@/db/client";
import { loginAttempts } from "@/db/schema";
import { now } from "../clock";
import { AppError } from "../errors";
import { parseIdentifier } from "./identifiers";

const LIMIT = 5;
const PAUSE_MS = 15 * 60 * 1000;

// Kept by what was typed, not by account (D3): an unknown phone behaves like a known one.
export const identifierHash = (login: string): string =>
  createHash("sha256")
    .update(parseIdentifier(login)?.value ?? login.trim().toLowerCase())
    .digest("hex");

const locked = (until: Date) => new AppError("locked", undefined, { until: until.toISOString() });

/**
 * Counts the attempt before the password is checked, so parallel guesses cannot pass the limit.
 * Returns what to call when the password was wrong or right.
 */
export async function takeAttempt(login: string) {
  const key = identifierHash(login);
  const at = now();
  const over = sql`${loginAttempts.lockedUntil} <= ${at.toISOString()}::timestamptz`;
  const [row] = await getDb()
    .insert(loginAttempts)
    .values({ identifierHash: key, fails: 1 })
    .onConflictDoUpdate({
      target: loginAttempts.identifierHash,
      set: {
        fails: sql`case when ${over} then 1 else ${loginAttempts.fails} + 1 end`,
        lockedUntil: sql`case when ${over} then null else ${loginAttempts.lockedUntil} end`,
      },
    })
    .returning();

  const pause = async (): Promise<Date> => {
    const [kept] = await getDb()
      .update(loginAttempts)
      .set({ lockedUntil: sql`coalesce(${loginAttempts.lockedUntil}, ${new Date(at.getTime() + PAUSE_MS).toISOString()}::timestamptz)` })
      .where(eq(loginAttempts.identifierHash, key))
      .returning();
    return kept!.lockedUntil!;
  };

  if (row!.lockedUntil) throw locked(row!.lockedUntil);
  if (row!.fails > LIMIT) throw locked(await pause());

  return {
    wrong: async (): Promise<AppError> => (row!.fails >= LIMIT ? locked(await pause()) : new AppError("auth_required")),
    right: () => clearAttempts(login),
  };
}

export async function clearAttempts(login: string): Promise<void> {
  await getDb().delete(loginAttempts).where(eq(loginAttempts.identifierHash, identifierHash(login)));
}
