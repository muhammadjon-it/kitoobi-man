import { describe, expect, it } from "vitest";
import { request } from "../test/request";
import { SESSION_COOKIE } from "../common/cookies";
import { at, useApp } from "../test/app";
import { createSession, register, setRole } from "../test/services";

const GET = at("GET", "/api/owner/admins");
const adminRoute = at("GET", "/api/admin/birth-requests");
const POST = at("POST", "/api/owner/admins");

async function account(phone: string, owner = false) {
  const { userId } = await register({ firstName: "Али", lastName: "Раҳимов", birthDate: "2000-01-01", login: phone, password: "secret-pass-1", lang: "tg" });
  if (owner) await setRole(userId, "owner");
  return `${SESSION_COOKIE}=${await createSession(userId)}`;
}

describe("admins", () => {
  useApp();

  it("[001-AC74] gives and takes the admin role at once and reports an unknown person", async () => {
    const owner = await account("901111111", true);
    const reader = await account("902222222");
    const change = async (login: string, admin: boolean) => POST(request("/api/owner/admins", { body: { login, admin }, cookie: owner }));

    expect(await (await change("90 222 22 22", true)).json()).toMatchObject({ ok: true, data: { role: "admin" } });
    expect((await adminRoute(request("/x", { cookie: reader }))).status).toBe(200);
    const list = await (await GET(request("/api/owner/admins", { cookie: owner }))).json();
    expect(list.data.admins).toMatchObject([{ firstName: "Али", phone: "+992902222222" }]);

    await change("+992902222222", false);
    expect((await adminRoute(request("/x", { cookie: reader }))).status).toBe(403);

    const unknown = await change("909999999", true);
    expect(unknown.status).toBe(404);
    // The owner stays the owner.
    expect((await change("901111111", false)).status).toBe(409);
  });
});
