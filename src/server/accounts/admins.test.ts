import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { GET, POST } from "@/app/api/owner/admins/route";
import { getDb } from "@/db/client";
import { users } from "@/db/schema";
import { useTestDb } from "@/test/db";
import { request } from "@/test/request";
import { requireAdmin } from "../access/roles";
import { SESSION_COOKIE } from "../http";
import { register } from "./register";
import { createSession } from "./sessions";

async function account(phone: string, owner = false) {
  const { userId } = await register({ firstName: "Али", lastName: "Раҳимов", birthDate: "2000-01-01", login: phone, password: "secret-pass-1", lang: "tg" });
  if (owner) await getDb().update(users).set({ role: "owner" }).where(eq(users.id, userId));
  return `${SESSION_COOKIE}=${await createSession(userId)}`;
}

describe("admins", () => {
  useTestDb();

  it("[001-AC74] gives and takes the admin role at once and reports an unknown person", async () => {
    const owner = await account("901111111", true);
    const reader = await account("902222222");
    const change = async (login: string, admin: boolean) => POST(request("/api/owner/admins", { body: { login, admin }, cookie: owner }));

    expect(await (await change("90 222 22 22", true)).json()).toMatchObject({ ok: true, data: { role: "admin" } });
    await expect(requireAdmin(request("/x", { cookie: reader }))).resolves.toBeTruthy();
    const list = await (await GET(request("/api/owner/admins", { cookie: owner }))).json();
    expect(list.data.admins).toMatchObject([{ firstName: "Али", phone: "+992902222222" }]);

    await change("+992902222222", false);
    await expect(requireAdmin(request("/x", { cookie: reader }))).rejects.toMatchObject({ code: "forbidden" });

    const unknown = await change("909999999", true);
    expect(unknown.status).toBe(404);
    // The owner stays the owner.
    expect((await change("901111111", false)).status).toBe(409);
  });
});
