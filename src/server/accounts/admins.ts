import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { users } from "@/db/schema";
import { AppError } from "../errors";
import { parseIdentifier } from "./identifiers";

const view = { id: users.id, firstName: users.firstName, lastName: users.lastName, phone: users.phone, email: users.email, role: users.role };

export function listAdmins() {
  return getDb().select(view).from(users).where(eq(users.role, "admin")).orderBy(asc(users.lastName), asc(users.firstName));
}

export async function setAdmin(login: string, admin: boolean) {
  const identifier = parseIdentifier(login);
  const [person] = identifier
    ? await getDb().select(view).from(users).where(eq(identifier.kind === "phone" ? users.phone : users.email, identifier.value))
    : [];
  if (!person) throw new AppError("not_found");
  if (person.role === "owner") throw new AppError("conflict", { login: "owner" });
  const role = admin ? ("admin" as const) : ("reader" as const);
  await getDb().update(users).set({ role }).where(eq(users.id, person.id));
  return { ...person, role };
}
