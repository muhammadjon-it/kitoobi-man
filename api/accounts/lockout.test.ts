import { afterEach, describe, expect, it } from "vitest";
import { request } from "../test/request";
import { setNowForTests } from "@/shared/clock";
import { at, useApp } from "../test/app";
import { register } from "../test/services";

const loginRoute = at("POST", "/api/auth/login");

const password = "secret-pass-1";
const signIn = async (login: string, attempt: string) => {
  const response = await loginRoute(request("/api/auth/login", { body: { login, password: attempt } }));
  return { status: response.status, body: await response.json() };
};

describe("pause after wrong passwords", () => {
  useApp();
  afterEach(() => setNowForTests(null));

  it("[001-AC8] pauses sign-in after 5 mistakes, also for an unknown phone, and shows the time", async () => {
    await register({ firstName: "Али", lastName: "Раҳимов", birthDate: "2000-01-01", login: "901234567", password, lang: "tg" });
    setNowForTests("2026-12-30T10:00:00Z");

    for (const login of ["901234567", "909999999"]) {
      for (let i = 0; i < 4; i++) expect((await signIn(login, "wrong-password")).status, `${login} ${i}`).toBe(401);
      const locked = { status: 429, body: { ok: false, error: { code: "locked", until: "2026-12-30T10:15:00.000Z" } } };
      expect(await signIn(login, "wrong-password")).toEqual(locked);
      expect(await signIn(login, password)).toEqual(locked);
    }
    // Also without a password the person still sees when to try again.
    expect(await signIn("901234567", "")).toEqual({ status: 429, body: { ok: false, error: { code: "locked", until: "2026-12-30T10:15:00.000Z" } } });
    // The same number typed another way is paused too.
    expect((await signIn("+992 90 123 45 67", password)).status).toBe(429);

    setNowForTests("2026-12-30T10:15:01Z");
    expect((await signIn("901234567", password)).status).toBe(200);
    expect((await signIn("909999999", "wrong-password")).status).toBe(401);
  });

  it("[001-AC8] does not count a form sent without a password", async () => {
    for (let i = 0; i < 6; i++) expect(await signIn("901234567", "")).toEqual({ status: 401, body: { ok: false, error: { code: "auth_required" } } });
    expect((await signIn("901234567", "wrong-password")).status).toBe(401);
  });

  it("[001-AC8] never lets parallel guesses pass the limit", async () => {
    setNowForTests("2026-12-30T10:00:00Z");
    const answers = await Promise.all(Array.from({ length: 12 }, () => signIn("901111111", "wrong-password")));
    expect(answers.filter((a) => a.status === 401)).toHaveLength(4);
    expect(answers.filter((a) => a.status === 429)).toHaveLength(8);
  });

  it("[001-AC8] starts counting anew after a right password", async () => {
    await register({ firstName: "Али", lastName: "Раҳимов", birthDate: "2000-01-01", login: "901234567", password, lang: "tg" });
    for (let i = 0; i < 4; i++) await signIn("901234567", "wrong-password");
    expect((await signIn("901234567", password)).status).toBe(200);
    for (let i = 0; i < 4; i++) expect((await signIn("901234567", "wrong-password")).status).toBe(401);
  });
});
