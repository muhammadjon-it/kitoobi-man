import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { draftBook, ownerCookie } from "../test/catalog";
import { request } from "../test/request";
import { setQueueForTests } from "../jobs";
import { at, useApp } from "../test/app";
import { findBook } from "../test/services";

const chaptersRoute = at("POST", "/api/owner/books/:id/chapters");
const saveRoute = at("PUT", "/api/owner/books/:id/chapters");
const coverRoute = at("GET", "/api/books/:id/cover");
const hideRoute = at("POST", "/api/owner/books/:id/hide");
const publishRoute = at("POST", "/api/owner/books/:id/publish");

let owner = "";
let book = 0;

const call = async (route: typeof publishRoute, body: unknown = {}, method = "POST") => {
  const response = await route(request("/x", { method, cookie: owner, body }), { params: Promise.resolve({ id: String(book) }) });
  return { status: response.status, body: await response.json() };
};
const confirm = async () => {
  await call(saveRoute, { chapters: [{ title: "Якум", startPage: 1 }] }, "PUT");
  await call(chaptersRoute, { action: "confirm" });
};
const guestCover = async () => (await coverRoute(request("/x"), { params: Promise.resolve({ id: String(book) }) })).status;
const status = async () => (await findBook(book))!.status;

describe("publishing a book", () => {
  useApp();
  beforeEach(async () => {
    vi.stubEnv("FILE_DIR", mkdtempSync(path.join(tmpdir(), "files-")));
    setQueueForTests({ send: async () => {} });
    owner = await ownerCookie();
    book = await draftBook();
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    setQueueForTests(null);
  });

  it("[001-AC37] publishes a book with confirmed chapters and permission", async () => {
    await confirm();
    expect((await call(publishRoute, { permission: true })).status).toBe(200);
    expect(await findBook(book)).toMatchObject({ status: "published", hasPermission: true });
  });

  it("[001-AC38] refuses without chapters or permission and says what is missing", async () => {
    const both = await call(publishRoute, { permission: false });
    expect(both.status).toBe(400);
    expect(both.body.error.fields).toEqual({ chapters: "unconfirmed", permission: "required" });
    // Typed but not confirmed chapters are not enough.
    await call(saveRoute, { chapters: [{ title: "Якум", startPage: 1 }] }, "PUT");
    expect((await call(publishRoute, { permission: true })).body.error.fields).toEqual({ chapters: "unconfirmed" });
    await confirm();
    expect((await call(publishRoute, { permission: "yes" })).body.error.fields).toEqual({ permission: "required" });
    expect(await status()).toBe("draft");
  });

  it("[001-AC39] removes a hidden book from the catalogue and lets the owner publish it again", async () => {
    expect((await call(hideRoute)).status).toBe(409);
    await confirm();
    await call(publishRoute, { permission: true });
    expect(await guestCover()).toBe(200);
    expect((await call(hideRoute)).status).toBe(200);
    expect(await status()).toBe("hidden");
    expect(await guestCover()).toBe(404);
    expect((await call(publishRoute, { permission: true })).status).toBe(200);
    expect(await status()).toBe("published");
  });
});
