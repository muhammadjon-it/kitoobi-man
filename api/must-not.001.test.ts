import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Prisma } from "./prisma/generated/client";
import { cookieFrom, request } from "./test/request";
import { safeNext } from "@/shared/safe-next";
import { allRoutes, at, db, useApp, withoutDatabase } from "./test/app";

const catalogueRoute = at("GET", "/api/books");
const loginRoute = at("POST", "/api/auth/login");
const confirmRoute = at("POST", "/api/auth/recover/confirm");
const registerRoute = at("POST", "/api/auth/register");
const meRoute = at("GET", "/api/me");

const controllers = readdirSync("api", { recursive: true, encoding: "utf8" })
  .filter((file) => file.endsWith(".controller.ts"))
  .map((file) => ({ name: path.basename(file), code: readFileSync(path.join("api", file), "utf8") }));

const PASSWORD = "very-secret-word-1";
const person = { firstName: "Фирӯза", lastName: "Каримова", birthDate: "2001-05-20", login: "901234567", password: PASSWORD, lang: "tg" };

describe("what part 001 must not do", () => {
  useApp();
  let log: string[] = [];
  beforeEach(() => {
    log = [];
    for (const method of ["log", "info", "warn", "error", "debug"] as const) vi.spyOn(console, method).mockImplementation((...parts) => void log.push(parts.map(String).join(" ")));
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("[001-AC51] answers every address of a book that nobody may know of in the same way, and gives nobody the file", async () => {
    const about = allRoutes().filter(({ path }) => path.startsWith("/api/books/"));
    expect(about.length).toBeGreaterThan(1);
    for (const { method, path } of about) expect((await at(method, path)(request("/x", { method, body: method === "GET" ? undefined : {} }), { params: Promise.resolve({ id: "999999" }) })).status, path).toBe(path.endsWith("/cover") ? 404 : 401);
    const cookie = cookieFrom(await registerRoute(request("/x", { body: person })));
    for (const { method, path } of about) expect((await at(method, path)(request("/x", { method, cookie, body: method === "GET" ? undefined : {} }), { params: Promise.resolve({ id: "999999", n: "1" }) })).status, path).toBe(404);
    expect(controllers.filter(({ code }) => /fileKey|application\/pdf/.test(code)).map(({ name }) => name)).toEqual([]);
    // Controllers read only covers from the store; pages go through the reading service, which asks for access first (003-AC53).
    expect(controllers.flatMap(({ name, code }) => Array(code.match(/fileStore\(\)/g)?.length ?? 0).fill(name))).toEqual(["catalogue.controller.ts"]);
  });

  it("[001-AC1] gives no role through registration and asks for no address", async () => {
    const response = await registerRoute(request("/x", { body: { ...person, role: "owner", address: "Душанбе" } }));
    expect(response.status).toBe(200);
    expect(await db().user.findMany({ select: { role: true } })).toEqual([{ role: "reader" }]);
    expect(Object.keys(Prisma.UserScalarFieldEnum).filter((name) => /address|city|street/i.test(name))).toEqual([]);
  });

  it("[001-AC1] keeps only a hash of the password and writes nothing personal to the log", async () => {
    await registerRoute(request("/x", { body: person }));
    const [row] = await db().user.findMany();
    expect(row!.passwordHash).toMatch(/^\$argon2id\$/);
    expect(JSON.stringify(row)).not.toContain(PASSWORD);

    await loginRoute(request("/x", { body: { login: person.login, password: `${PASSWORD}x` } }));
    await confirmRoute(request("/x", { body: { login: person.login, code: "000000", password: PASSWORD } }));
    // A database that does not answer must not put the person's data into the log either.
    await withoutDatabase(async () => {
      for (const route of [registerRoute, loginRoute]) expect((await route(request("/x", { body: person }))).status).toBe(500);
    });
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
