import { eq } from "drizzle-orm";
import { readdirSync, existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getDb } from "@/db/client";
import { users } from "@/db/schema";
import { useTestDb } from "@/test/db";
import { request } from "@/test/request";
import { SESSION_COOKIE } from "../http";
import { register } from "../accounts/register";
import { createSession } from "../accounts/sessions";
import { requireAdmin, requireOwner } from "./roles";

async function cookieFor(role: "reader" | "admin" | "owner", phone: string): Promise<string> {
  const { userId } = await register({ firstName: "Али", lastName: "Раҳимов", birthDate: "2000-01-01", login: phone, password: "secret-pass-1", lang: "tg" });
  await getDb().update(users).set({ role }).where(eq(users.id, userId));
  return `${SESSION_COOKIE}=${await createSession(userId)}`;
}

/** Every route file under src/app/api/<area>, so a new one cannot forget the check. */
function routeFiles(area: string): string[] {
  const root = path.resolve(__dirname, "../../app/api", area);
  if (!existsSync(root)) return [];
  return readdirSync(root, { recursive: true, encoding: "utf8" })
    .filter((name) => name.endsWith("route.ts"))
    .map((name) => path.join(root, name));
}

describe("owner and admin rights", () => {
  useTestDb();

  it("[001-AC50] refuses guests, readers and admins on the server and says who the page is for", async () => {
    const [reader, admin, owner] = [await cookieFor("reader", "901111111"), await cookieFor("admin", "902222222"), await cookieFor("owner", "903333333")];
    const as = (cookie: string) => request("/x", { cookie });

    await expect(requireOwner(as(""))).rejects.toMatchObject({ code: "auth_required", extra: { needs: "owner" } });
    await expect(requireOwner(as(reader))).rejects.toMatchObject({ code: "forbidden", extra: { needs: "owner" } });
    await expect(requireOwner(as(admin))).rejects.toMatchObject({ code: "forbidden" });
    await expect(requireOwner(as(owner))).resolves.toMatchObject({ role: "owner" });
    await expect(requireAdmin(as(""))).rejects.toMatchObject({ code: "auth_required", extra: { needs: "admin" } });
    await expect(requireAdmin(as(reader))).rejects.toMatchObject({ code: "forbidden", extra: { needs: "admin" } });
    await expect(requireAdmin(as(admin))).resolves.toMatchObject({ role: "admin" });
    await expect(requireAdmin(as(owner))).resolves.toMatchObject({ role: "owner" });
  });

  it("[001-AC50] has the check on every owner and admin route", async () => {
    const [reader, admin] = [await cookieFor("reader", "901111111"), await cookieFor("admin", "902222222")];
    for (const [area, refused] of [["owner", ["", reader, admin]], ["admin", ["", reader]]] as const) {
      for (const file of routeFiles(area)) {
        const handlers = (await import(file)) as Record<string, (r: Request, c: unknown) => Promise<Response>>;
        for (const method of ["GET", "POST", "PUT", "PATCH", "DELETE"]) {
          if (!handlers[method]) continue;
          for (const cookie of refused) {
            const response = await handlers[method](request("/x", { method, cookie, body: method === "GET" ? undefined : {} }), { params: Promise.resolve({ id: "1" }) });
            expect([401, 403], `${method} ${file}`).toContain(response.status);
          }
        }
      }
    }
  });
});
