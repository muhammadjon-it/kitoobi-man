import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { getTableColumns } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET as catalogueRoute } from "@/app/api/books/route";
import { POST as loginRoute } from "@/app/api/auth/login/route";
import { POST as confirmRoute } from "@/app/api/auth/recover/confirm/route";
import { POST as registerRoute } from "@/app/api/auth/register/route";
import { GET as meRoute } from "@/app/api/me/route";
import { closeDb, getDb } from "@/db/client";
import { users } from "@/db/schema";
import { useTestDb } from "@/test/db";
import { cookieFrom, request } from "@/test/request";
import { safeNext } from "./accounts/login";

const API = path.resolve("src/app/api");
const routes = readdirSync(API, { recursive: true, encoding: "utf8" })
  .filter((file) => file.endsWith("route.ts"))
  .map((file) => ({ name: file.replaceAll("\\", "/"), code: readFileSync(path.join(API, file), "utf8") }));

const PASSWORD = "very-secret-word-1";
const person = { firstName: "Фирӯза", lastName: "Каримова", birthDate: "2001-05-20", login: "901234567", password: PASSWORD, lang: "tg" };

describe("what part 001 must not do", () => {
  useTestDb();
  let log: string[] = [];
  beforeEach(() => {
    log = [];
    for (const method of ["log", "info", "warn", "error", "debug"] as const) vi.spyOn(console, method).mockImplementation((...parts) => void log.push(parts.map(String).join(" ")));
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("[001-AC50] checks the right on the server in every route of the owner, the admin and the profile", () => {
    const guards = { "owner/": /requireOwner\(request\)|dictionaryRoutes\(/, "admin/": /requireAdmin\(request\)/, "me/": /requireUser\(request\)/ };
    for (const [folder, guard] of Object.entries(guards)) {
      const inside = routes.filter((route) => route.name.startsWith(folder));
      expect(inside.length).toBeGreaterThan(0);
      for (const { name, code } of inside) {
        const handlers = code.match(/export const (GET|POST|PUT|PATCH|DELETE)\b/g)?.length ?? 0;
        if (!code.includes("dictionaryRoutes(")) expect(code.match(new RegExp(guard, "g"))?.length, name).toBe(handlers);
      }
    }
  });

  it("[001-AC51] asks the one access function in every route about books, and gives nobody the file", () => {
    for (const { name, code } of routes.filter((route) => route.name.startsWith("books/"))) {
      expect(code, name).toMatch(/requireKnownBook\(|requireBookAccess\(|bookPage\(|searchBooks\(/);
    }
    expect(routes.filter(({ code }) => /fileKey|application\/pdf/.test(code)).map(({ name }) => name)).toEqual([]);
    // Only the cover is read from the store.
    expect(routes.filter(({ code }) => code.includes("openRead")).map(({ name }) => name)).toEqual(["books/[id]/cover/route.ts"]);
  });

  it("[001-AC1] gives no role through registration and asks for no address", async () => {
    const response = await registerRoute(request("/x", { body: { ...person, role: "owner", address: "Душанбе" } }));
    expect(response.status).toBe(200);
    expect(await getDb().select({ role: users.role }).from(users)).toEqual([{ role: "reader" }]);
    expect(Object.keys(getTableColumns(users)).filter((name) => /address|city|street/i.test(name))).toEqual([]);
  });

  it("[001-AC1] keeps only a hash of the password and writes nothing personal to the log", async () => {
    await registerRoute(request("/x", { body: person }));
    const [row] = await getDb().select().from(users);
    expect(row!.passwordHash).toMatch(/^\$argon2id\$/);
    expect(JSON.stringify(row)).not.toContain(PASSWORD);

    await loginRoute(request("/x", { body: { login: person.login, password: `${PASSWORD}x` } }));
    await confirmRoute(request("/x", { body: { login: person.login, code: "000000", password: PASSWORD } }));
    // A database that does not answer must not put the person's data into the log either.
    const url = process.env.DATABASE_URL!;
    vi.stubEnv("DATABASE_URL", "postgres://nobody@127.0.0.1:1/none");
    for (const route of [registerRoute, loginRoute]) expect((await route(request("/x", { body: person }))).status).toBe(500);
    await closeDb();
    vi.stubEnv("DATABASE_URL", url);
    expect(log.length).toBeGreaterThan(0);
    expect(log.join("\n")).not.toMatch(/very-secret|1234567|Фирӯза|Каримова|2001-05-20|argon2/);
  });

  it("[001-AC10] shows personal data to nobody but the person", async () => {
    const cookie = cookieFrom(await registerRoute(request("/x", { body: person })));
    const mine = await (await meRoute(request("/x", { cookie }))).text();
    expect(mine).toContain("+992901234567");
    expect(mine).not.toMatch(/argon2|passwordHash/);
    expect((await meRoute(request("/x"))).status).toBe(401);
    expect(await (await catalogueRoute(request("/api/books", { cookie }))).text()).not.toMatch(/1234567|2001-05-20/);
  });

  it("[001-AC5] returns only to a page of our own site", () => {
    expect(safeNext("/books/5?a=1#b")).toBe("/books/5?a=1#b");
    for (const evil of ["https://evil.example", "//evil.example", "/\\evil.example", "/\t/evil.example", "\n//evil.example", "/a/../..//evil.example", "javascript:alert(1)", "", null, 5]) {
      const next = safeNext(evil);
      expect(new URL(next, "http://localhost:3000").origin, String(evil)).toBe("http://localhost:3000");
      expect(next.startsWith("//"), String(evil)).toBe(false);
    }
  });
});
