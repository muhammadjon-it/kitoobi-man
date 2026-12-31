import { describe, expect, it } from "vitest";
import type { Role } from "@/shared/roles";
import { allRoutes, at, useApp } from "../test/app";
import { request } from "../test/request";
import { createSession, register, setRole } from "../test/services";
import { SESSION_COOKIE } from "./cookies";

async function cookieFor(role: Role, phone: string): Promise<string> {
  const { userId } = await register({ firstName: "Али", lastName: "Раҳимов", birthDate: "2000-01-01", login: phone, password: "secret-pass-1", lang: "tg" });
  await setRole(userId, role);
  return `${SESSION_COOKIE}=${await createSession(userId)}`;
}

describe("owner and admin rights", () => {
  useApp();

  it("[001-AC50] refuses guests, readers and admins on the server and says who the page is for", async () => {
    const [reader, admin, owner] = [await cookieFor("reader", "901111111"), await cookieFor("admin", "902222222"), await cookieFor("owner", "903333333")];
    const ask = async (address: string, cookie: string) => {
      const response = await at("GET", address)(request("/x", { cookie }));
      return { status: response.status, error: (await response.json()).error };
    };
    const ownerPage = "/api/owner/admins";
    const adminPage = "/api/admin/birth-requests";

    expect(await ask(ownerPage, "")).toEqual({ status: 401, error: { code: "auth_required", needs: "owner" } });
    expect(await ask(ownerPage, reader)).toEqual({ status: 403, error: { code: "forbidden", needs: "owner" } });
    expect((await ask(ownerPage, admin)).status).toBe(403);
    expect((await ask(ownerPage, owner)).status).toBe(200);
    expect(await ask(adminPage, "")).toEqual({ status: 401, error: { code: "auth_required", needs: "admin" } });
    expect(await ask(adminPage, reader)).toEqual({ status: 403, error: { code: "forbidden", needs: "admin" } });
    expect((await ask(adminPage, admin)).status).toBe(200);
    expect((await ask(adminPage, owner)).status).toBe(200);
  });

  it("[001-AC50] [016-AC3] has the check on every route of the owner, the admin and the profile", async () => {
    const [reader, admin] = [await cookieFor("reader", "901111111"), await cookieFor("admin", "902222222")];
    const refused = { "/api/owner/": ["", reader, admin], "/api/admin/": ["", reader], "/api/me": [""] };
    for (const [area, cookies] of Object.entries(refused)) {
      const inside = allRoutes().filter(({ path }) => path.startsWith(area));
      expect(inside.length, area).toBeGreaterThan(0);
      for (const { method, path } of inside) {
        for (const cookie of cookies) {
          const response = await at(method, path.replace(":kind", "categories").replace(":id", "1"))(request("/x", { method, cookie, body: method === "GET" ? undefined : {} }));
          expect(response.status, `${method} ${path}`).toBe(cookie ? 403 : 401);
        }
      }
    }
  });

  it("[016-AC3] takes a change only from our own site", async () => {
    for (const { method, path } of allRoutes().filter((route) => route.method !== "GET")) {
      const foreign = request("/x", { method, body: {}, origin: "https://evil.example", cookie: await cookieFor("reader", `90${Math.floor(Math.random() * 9_000_000 + 1_000_000)}`) });
      expect((await at(method, path.replace(":kind", "categories").replace(":id", "1"))(foreign)).status, `${method} ${path}`).toBe(403);
    }
  });
});
