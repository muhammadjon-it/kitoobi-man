import { eq } from "drizzle-orm";
import { afterEach, describe, expect, it } from "vitest";
import { GET as listRoute, POST as decideRoute } from "@/app/api/admin/birth-requests/route";
import { POST as applyRoute } from "@/app/api/me/birth-date/apply/route";
import { POST as askRoute } from "@/app/api/me/birth-date/route";
import { GET as meRoute, PATCH as changeMeRoute } from "@/app/api/me/route";
import { getDb } from "@/db/client";
import { users } from "@/db/schema";
import { useTestDb } from "@/test/db";
import { request } from "@/test/request";
import { decideBookAccess } from "../access/book-access";
import { dushanbeDay, setNowForTests } from "../clock";
import { SESSION_COOKIE } from "../http";
import { register } from "./register";
import { createSession } from "./sessions";

type Handler = typeof askRoute;
const call = async (route: Handler, cookie: string, body?: unknown, method = body === undefined ? "GET" : "POST") => {
  const response = await route(request("/x", { method, cookie, body }));
  return { status: response.status, body: await response.json() };
};

async function account(phone: string, role: "reader" | "admin" | "owner" = "reader", birthDate = "2013-05-14") {
  const { userId } = await register({ firstName: "Далер", lastName: "Назаров", birthDate, login: phone, password: "secret-pass-1", lang: "tg" });
  await getDb().update(users).set({ role }).where(eq(users.id, userId));
  return `${SESSION_COOKIE}=${await createSession(userId)}`;
}
const me = async (cookie: string) => (await call(meRoute, cookie)).body.data;
const ask = (cookie: string, birthDate = "2008-05-14", reason = "Хато навиштам") => call(askRoute, cookie, { birthDate, reason });
const waiting = async (cookie: string) => (await call(listRoute, cookie)).body.data.requests;

describe("changing the birth date", () => {
  useTestDb();
  afterEach(() => setNowForTests(null));

  it("[001-AC70] does not change the birth date without permission", async () => {
    const reader = await account("902222222");
    await call(changeMeRoute, reader, { lang: "ru", birthDate: "2000-01-01", role: "owner" }, "PATCH");
    expect(await me(reader)).toMatchObject({ birthDate: "2013-05-14", lang: "ru", role: "reader" });
    expect((await call(applyRoute, reader, {})).status).toBe(409);
    await ask(reader);
    expect((await call(applyRoute, reader, {})).status).toBe(409);
    expect(await me(reader)).toMatchObject({ birthDate: "2013-05-14", request: { status: "pending" } });
    expect((await ask("")).status).toBe(401);
  });

  it("[001-AC71] shows one request with both dates and the reason and refuses a second", async () => {
    const reader = await account("902222222");
    const admin = await account("903333333", "admin");
    const owner = await account("901111111", "owner");
    expect((await ask(reader, "", " ")).body.error.fields).toEqual({ birthDate: "required", reason: "required" });
    expect((await ask(reader, "2999-01-01")).body.error.fields).toEqual({ birthDate: "future" });
    expect((await ask(reader, "2013-05-14")).body.error.fields).toEqual({ birthDate: "same" });

    const both = await Promise.all([ask(reader), ask(reader)]);
    expect(both.map((answer) => answer.status).sort()).toEqual([200, 409]);
    for (const viewer of [admin, owner]) {
      expect(await waiting(viewer)).toEqual([
        { id: expect.any(Number), firstName: "Далер", lastName: "Назаров", oldDate: "2013-05-14", newDate: "2008-05-14", reason: "Хато навиштам" },
      ]);
    }
    expect((await call(listRoute, reader)).status).toBe(403);
    expect((await call(decideRoute, reader, { id: 1, approve: true })).status).toBe(403);
  });

  it("[001-AC72] lets the reader apply the allowed date once and reopens books by it", async () => {
    const reader = await account("902222222");
    const admin = await account("903333333", "admin");
    const opens = async () => decideBookAccess({ role: "reader", birthDate: (await me(reader)).birthDate }, { status: "published", age: 18 }, { day: dushanbeDay() }).open;
    await ask(reader);
    const [{ id }] = await waiting(admin);
    expect((await call(decideRoute, admin, { id, approve: true })).status).toBe(200);
    expect(await waiting(admin)).toEqual([]);
    expect((await call(decideRoute, admin, { id, approve: false, answer: "Не" })).status).toBe(409);

    expect(await me(reader)).toMatchObject({ birthDate: "2013-05-14", request: { status: "approved", newDate: "2008-05-14" } });
    expect(await opens()).toBe(false);
    expect((await call(applyRoute, reader, {})).status).toBe(200);
    expect(await me(reader)).toMatchObject({ birthDate: "2008-05-14", request: null });
    expect(await opens()).toBe(true);

    // The permission is used up; another change needs another request.
    expect((await call(applyRoute, reader, {})).status).toBe(409);
    expect((await ask(reader, "2007-05-14")).status).toBe(200);
  });

  it("[001-AC73] keeps the old date and shows the reason of the refusal", async () => {
    const reader = await account("902222222");
    const admin = await account("903333333", "admin");
    await ask(reader);
    const [{ id }] = await waiting(admin);
    expect((await call(decideRoute, admin, { id, approve: false, answer: " " })).body.error.fields).toEqual({ answer: "required" });
    expect((await call(decideRoute, admin, { id, approve: false, answer: "Ҳуҷҷат нест" })).status).toBe(200);
    expect(await me(reader)).toMatchObject({ birthDate: "2013-05-14", request: { status: "rejected", answer: "Ҳуҷҷат нест" } });
    expect((await call(applyRoute, reader, {})).status).toBe(409);
    expect((await ask(reader)).status).toBe(200);
  });
});
