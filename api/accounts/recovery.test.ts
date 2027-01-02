import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cookieFrom, request } from "../test/request";
import { setNowForTests } from "@/shared/clock";
import { setMailForTests } from "../ports/mail";
import { readOutbox } from "../ports/outbox";
import { resetServicesForTests, setSmsForTests } from "../ports/sms";
import { at, useApp } from "../test/app";
import { findSessionUser, register } from "../test/services";

const loginRoute = at("POST", "/api/auth/login");
const recoverRoute = at("POST", "/api/auth/recover");
const confirmRoute = at("POST", "/api/auth/recover/confirm");

const PHONE = "+992901234567";
const MAIL = "ali@example.com";
const old = "old-password-1";
const fresh = "new-password-2";

const call = async (route: typeof recoverRoute, body: unknown) => {
  const response = await route(request("/api/auth/recover", { body }));
  return { status: response.status, body: await response.json(), cookie: cookieFrom(response) };
};
const ask = (login: string) => call(recoverRoute, { login });
const confirm = (body: Record<string, string>) => call(confirmRoute, body);
const signIn = (login: string, password: string) => call(loginRoute, { login, password });
const lastCode = async () => /\d{6}/.exec((await readOutbox())[0]!.text)![0];
/** A letter goes out after the answer. */
const letters = (count: number) => vi.waitFor(async () => expect(await readOutbox()).toHaveLength(count));
const lastToken = async () => /token=([\w-]+)/.exec((await readOutbox())[0]!.text)![1]!;
const WRONG = { ok: false, error: { code: "validation", fields: { code: "wrong" } } };

async function person(login: string): Promise<void> {
  await register({ firstName: "Али", lastName: "Раҳимов", birthDate: "2000-01-01", login, password: old, lang: "tg" });
}

describe("password recovery", () => {
  useApp();
  beforeEach(() => {
    vi.stubEnv("OUTBOX_DIR", mkdtempSync(path.join(tmpdir(), "outbox-")));
    setNowForTests("2026-12-30T10:00:00Z");
  });
  afterEach(() => {
    setNowForTests(null);
    setMailForTests(null);
    resetServicesForTests();
    vi.unstubAllEnvs();
  });

  it("[001-AC60] sends a code that works once and for 10 minutes", async () => {
    await person(PHONE);
    expect((await ask("901234567")).body).toEqual({ ok: true, data: { kind: "phone" } });
    expect((await readOutbox())[0]).toMatchObject({ kind: "sms", to: PHONE });
    const code = await lastCode();

    setNowForTests("2026-12-30T10:10:01Z");
    expect((await confirm({ login: PHONE, code, password: fresh })).body).toEqual(WRONG);

    await ask(PHONE);
    const next = await lastCode();
    expect((await confirm({ login: PHONE, code: next, password: fresh })).status).toBe(200);
    expect((await confirm({ login: PHONE, code: next, password: "third-password" })).body).toEqual(WRONG);
  });

  it("[018-AC4] puts the page a guest came for into the link, and no address of another site", async () => {
    await person(MAIL);
    const sent = [["/catalog?grade=9&age=12", "&next=%2Fcatalog%3Fgrade%3D9%26age%3D12"], ["//evil.example", ""], [undefined, ""]] as const;
    for (const [n, [next, link]] of sent.entries()) {
      await call(recoverRoute, { login: MAIL, ...(next && { next }) });
      await letters(n + 1);
      expect((await readOutbox())[0]!.text).toMatch(new RegExp(`/recover\\?token=[\\w-]+${link}$`));
    }
  });

  it("[001-AC61] sends a link that works once and for 1 hour", async () => {
    await person(MAIL);
    expect((await ask(MAIL)).body).toEqual({ ok: true, data: { kind: "email" } });
    await letters(1);
    expect((await readOutbox())[0]).toMatchObject({ kind: "mail", to: MAIL });
    expect((await readOutbox())[0]!.text).toContain("http://localhost:3000/recover?token=");
    const token = await lastToken();

    setNowForTests("2026-12-30T11:00:01Z");
    expect((await confirm({ token, password: fresh })).body).toEqual(WRONG);

    await ask(MAIL);
    await letters(2);
    const next = await lastToken();
    expect((await confirm({ token: next, password: fresh })).status).toBe(200);
    expect((await confirm({ token: next, password: "third-password" })).body).toEqual(WRONG);
  });

  it("[001-AC62] accepts only the new password and ends the other sessions", async () => {
    await person(PHONE);
    const other = (await signIn(PHONE, old)).cookie;
    await ask(PHONE);
    const answer = await confirm({ login: PHONE, code: await lastCode(), password: fresh });

    expect(await findSessionUser(other.slice(4))).toBeNull();
    expect(await findSessionUser(answer.cookie.slice(4))).toMatchObject({ phone: PHONE });
    expect((await signIn(PHONE, old)).status).toBe(401);
    expect((await signIn(PHONE, fresh)).status).toBe(200);
  });

  it("[001-AC63] keeps the password when the code or link is wrong, late or used, and kills a code after 5 tries", async () => {
    await person(PHONE);
    await ask(PHONE);
    const code = await lastCode();
    const bad = code === "000000" ? "111111" : "000000";
    for (let i = 0; i < 5; i++) expect((await confirm({ login: PHONE, code: bad, password: fresh })).body).toEqual(WRONG);
    expect((await confirm({ login: PHONE, code, password: fresh })).body).toEqual(WRONG);
    expect((await confirm({ token: "made-up-token", password: fresh })).body).toEqual(WRONG);
    expect((await signIn(PHONE, old)).status).toBe(200);
  });

  it("[001-AC63] ends the other links of the person once the password is new", async () => {
    await person(MAIL);
    await ask(MAIL);
    await letters(1);
    const first = await lastToken();
    setNowForTests("2026-12-30T10:05:00Z");
    await ask(MAIL);
    await letters(2);
    expect((await confirm({ token: await lastToken(), password: fresh })).status).toBe(200);
    expect((await confirm({ token: first, password: "third-password" })).body).toEqual(WRONG);
    expect((await signIn(MAIL, fresh)).status).toBe(200);
  });

  it("[001-AC64] answers an unknown account exactly like a known one and sends nothing", async () => {
    expect((await ask("909999999")).body).toEqual({ ok: true, data: { kind: "phone" } });
    expect((await ask("nobody@example.com")).body).toEqual({ ok: true, data: { kind: "email" } });
    expect(await readOutbox()).toEqual([]);
    expect((await confirm({ login: "909999999", code: "123456", password: fresh })).body).toEqual(WRONG);
    for (let i = 0; i < 4; i++) await ask("909999999");
    expect(await ask("909999999")).toMatchObject({ status: 429, body: { ok: false, error: { code: "limit" } } });
  });

  it("[001-AC64] does not show by its slowness that an e-mail has an account", async () => {
    await person(MAIL);
    setMailForTests({ probe: async () => {}, send: () => new Promise(() => {}) });
    expect((await ask(MAIL)).body).toEqual({ ok: true, data: { kind: "email" } });
  });

  it("[001-AC65] stops after 5 codes for one number in a Dushanbe day", async () => {
    await person(PHONE);
    for (let i = 0; i < 5; i++) expect((await ask(PHONE)).status).toBe(200);
    expect(await ask("90 123 45 67")).toMatchObject({ status: 429, body: { ok: false, error: { code: "limit" } } });
    expect(await readOutbox()).toHaveLength(5);

    setNowForTests("2026-12-30T19:00:00Z"); // midnight in Dushanbe
    expect((await ask(PHONE)).status).toBe(200);
  });

  it("[001-AC66] reports a failed send and does not count the try", async () => {
    await person(PHONE);
    setSmsForTests({ probe: async () => {}, send: async () => Promise.reject(new Error("down")) });
    for (const login of [PHONE, "909999999"]) {
      expect(await ask(login)).toMatchObject({ status: 503, body: { ok: false, error: { code: "service_down" } } });
    }
    resetServicesForTests();
    for (let i = 0; i < 5; i++) expect((await ask(PHONE)).status).toBe(200);
  });

  it("[001-AC8] lifts the pause after a recovery", async () => {
    await person(PHONE);
    for (let i = 0; i < 5; i++) await signIn(PHONE, "wrong-password");
    await ask(PHONE);
    await confirm({ login: PHONE, code: await lastCode(), password: fresh });
    expect((await signIn(PHONE, fresh)).status).toBe(200);
  });
});
