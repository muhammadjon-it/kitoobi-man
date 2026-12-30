import { eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { users } from "@/db/schema";
import { isLanguage } from "@/i18n/choose-language";
import { requireUser } from "@/server/access/roles";
import { myRequest } from "@/server/accounts/birth-date";
import { AppError } from "@/server/errors";
import { ok, readJson, route } from "@/server/http";

export const GET = route(async (request) => {
  const { id, firstName, lastName, phone, email, birthDate, lang, role } = await requireUser(request);
  return ok({ firstName, lastName, phone, email, birthDate, lang, role, request: await myRequest(id) });
});

// Only the language: the birth date needs permission (AC70), and a role is never one's own to change.
export const PATCH = route(async (request) => {
  const user = await requireUser(request);
  const { lang } = await readJson(request);
  if (!isLanguage(lang)) throw new AppError("validation", { lang: "invalid" });
  await getDb().update(users).set({ lang }).where(eq(users.id, user.id));
  return ok();
});
