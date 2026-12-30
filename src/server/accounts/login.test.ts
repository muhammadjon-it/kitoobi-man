import { describe, expect, it } from "vitest";
import { POST as loginRoute } from "@/app/api/auth/login/route";
import { POST as logoutRoute } from "@/app/api/auth/logout/route";
import { useTestDb } from "@/test/db";
import { cookieFrom, request } from "@/test/request";
import { register } from "./register";
import { safeNext } from "./login";
import { findSessionUser } from "./sessions";

const password = "secret-pass-1";
const person = { firstName: "Али", lastName: "Раҳимов", birthDate: "2000-01-01", password, lang: "tg" };
const signIn = (body: unknown) => loginRoute(request("/api/auth/login", { body }));

describe("sign-in", () => {
  useTestDb();

  it("[001-AC5] signs in with phone or e-mail and returns to the previous page", async () => {
    await register({ ...person, login: "901234567" });
    await register({ ...person, login: "ali@example.com" });
    for (const login of ["+992 90 123 45 67", "Ali@Example.com"]) {
      const response = await signIn({ login, password, next: "/books/3" });
      expect(await response.json()).toEqual({ ok: true, data: { next: "/books/3" } });
      expect(await findSessionUser(cookieFrom(response).slice(4))).toMatchObject({ firstName: "Али" });
    }
  });

  it("[001-AC5] returns only to addresses of our own site", () => {
    expect(safeNext("/books/3?x=1")).toBe("/books/3?x=1");
    for (const bad of ["https://evil.example", "//evil.example", "/\\evil.example", "javascript:alert(1)", "", undefined]) expect(safeNext(bad)).toBe("/");
  });

  it("[001-AC6] answers a wrong phone, e-mail and password with the same message", async () => {
    await register({ ...person, login: "901234567" });
    const answers = await Promise.all(
      [
        { login: "901234567", password: "wrong-password" },
        { login: "907654321", password },
        { login: "nobody@example.com", password },
        { login: "not a login", password },
      ].map(async (body) => {
        const response = await signIn(body);
        return { status: response.status, body: await response.json(), cookie: cookieFrom(response) };
      }),
    );
    for (const answer of answers) expect(answer).toEqual({ status: 401, body: { ok: false, error: { code: "auth_required" } }, cookie: "" });
  });

  it("[001-AC7] remembers the person after the browser is closed and forgets after sign-out", async () => {
    await register({ ...person, login: "901234567" });
    const response = await signIn({ login: "901234567", password });
    const set = response.headers.getSetCookie().join();
    expect(set).toContain("Max-Age=31536000");
    expect(set).toContain("HttpOnly");
    const cookie = cookieFrom(response);

    const out = await logoutRoute(request("/api/auth/logout", { method: "POST", cookie }));
    expect(out.status).toBe(303);
    expect(out.headers.getSetCookie().join()).toContain("Max-Age=0");
    expect(await findSessionUser(cookie.slice(4))).toBeNull();
  });
});
