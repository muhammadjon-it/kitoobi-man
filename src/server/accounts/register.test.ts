import { describe, expect, it } from "vitest";
import { POST } from "@/app/api/auth/register/route";
import { getDb } from "@/db/client";
import { users } from "@/db/schema";
import { useTestDb } from "@/test/db";
import { cookieFrom, request } from "@/test/request";
import { findSessionUser } from "./sessions";

const person = { firstName: "Фирӯза", lastName: "Каримова", birthDate: "2001-05-20", login: "+992 90 123 45 67", password: "secret-pass-1", lang: "ru" };
const register = (body: unknown) => POST(request("/api/auth/register", { body }));

describe("registration", () => {
  useTestDb();

  it("[001-AC1] creates a reader account and signs the person in", async () => {
    const response = await register(person);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, data: { underAge: false } });

    const user = await findSessionUser(cookieFrom(response).slice(4));
    expect(user).toMatchObject({ role: "reader", phone: "+992901234567", email: null, firstName: "Фирӯза", lang: "ru" });
    const [row] = await getDb().select().from(users);
    expect(row!.passwordHash).toMatch(/^\$argon2id\$/);
    expect(row!.passwordHash).not.toContain(person.password);
  });

  it("[001-AC3] refuses a taken phone or e-mail and offers sign-in or recovery", async () => {
    await register(person);
    await register({ ...person, login: "ali@example.com" });
    for (const login of ["901234567", "Ali@Example.com"]) {
      const response = await register({ ...person, login });
      expect(response.status).toBe(409);
      expect(await response.json()).toEqual({ ok: false, error: { code: "conflict", fields: { login: "taken" } } });
    }
    expect(await getDb().select().from(users)).toHaveLength(2);
  });

  it("[001-AC2] names the wrong field and creates nothing", async () => {
    const response = await register({ ...person, password: "123", birthDate: "2090-01-01" });
    expect(await response.json()).toEqual({ ok: false, error: { code: "validation", fields: { password: "short", birthDate: "future" } } });
    expect(await getDb().select().from(users)).toHaveLength(0);
  });
});
