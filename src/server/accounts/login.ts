import { hash, verify } from "@node-rs/argon2";
import { eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { users } from "@/db/schema";
import { parseIdentifier } from "./identifiers";
import { takeAttempt } from "./lockout";

// Checked when there is no account, so that the answer takes as long as for a real one (D3).
let dummy: Promise<string> | undefined;

/** Only a path on our own site; anything else goes to the front page. */
export function safeNext(next: unknown): string {
  return typeof next === "string" && /^\/(?![/\\])/.test(next) ? next : "/";
}

export async function login(input: { login: string; password: string }): Promise<{ userId: number; lang: string }> {
  const attempt = await takeAttempt(input.login);
  const identifier = parseIdentifier(input.login);
  const [user] = identifier
    ? await getDb().select().from(users).where(eq(identifier.kind === "phone" ? users.phone : users.email, identifier.value))
    : [];
  dummy ??= hash("no-such-account");
  const right = await verify(user?.passwordHash ?? (await dummy), input.password);
  if (!user || !right) throw await attempt.wrong();
  await attempt.right();
  return { userId: user.id, lang: user.lang };
}
