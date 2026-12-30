import { and, eq, gt } from "drizzle-orm";
import { createHash, randomBytes } from "node:crypto";
import { getDb } from "@/db/client";
import { sessions, users } from "@/db/schema";
import { now } from "../clock";
import { readCookie, SESSION_COOKIE } from "../http";

const YEAR_MS = 365 * 24 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export type SessionUser = Omit<typeof users.$inferSelect, "passwordHash">;

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export async function createSession(userId: number): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  await getDb().insert(sessions).values({ userId, tokenHash: hashToken(token), expiresAt: new Date(now().getTime() + YEAR_MS) });
  return token;
}

/** The signed-in person, or null. A session in use slides forward by a year (ADR-0003). */
export async function findSessionUser(token: string | null | undefined): Promise<SessionUser | null> {
  if (!token) return null;
  const tokenHash = hashToken(token);
  const [found] = await getDb()
    .select({ user: users, expiresAt: sessions.expiresAt })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, now())));
  if (!found) return null;

  const fresh = new Date(now().getTime() + YEAR_MS);
  if (fresh.getTime() - found.expiresAt.getTime() > DAY_MS) {
    await getDb().update(sessions).set({ expiresAt: fresh }).where(eq(sessions.tokenHash, tokenHash));
  }
  const { passwordHash, ...user } = found.user;
  void passwordHash;
  return user;
}

export async function endSession(token: string | null): Promise<void> {
  if (token) await getDb().delete(sessions).where(eq(sessions.tokenHash, hashToken(token)));
}

export function sessionUserOf(request: Request): Promise<SessionUser | null> {
  return findSessionUser(readCookie(request, SESSION_COOKIE));
}
