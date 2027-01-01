import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { draftBook, ownerCookie } from "../test/catalog";
import { request } from "../test/request";
import { setQueueForTests, type Job } from "../jobs";
import { at, useApp } from "../test/app";
import { readerChapters } from "../test/services";

const GET = at("GET", "/api/owner/books/:id/chapters");
const POST = at("POST", "/api/owner/books/:id/chapters");
const PUT = at("PUT", "/api/owner/books/:id/chapters");

let owner = "";
let book = 0;
let jobs: Job[] = [];

const context = () => ({ params: Promise.resolve({ id: String(book) }) });
const call = async (route: typeof GET, method: string, body?: unknown) => {
  const response = await route(request("/x", { method, cookie: owner, body }), context());
  return { status: response.status, body: await response.json() };
};
const save = (chapters: unknown) => call(PUT, "PUT", { chapters });
const read = async () => (await call(GET, "GET")).body.data;

describe("chapter editor", () => {
  useApp();
  beforeEach(async () => {
    vi.stubEnv("FILE_DIR", mkdtempSync(path.join(tmpdir(), "files-")));
    jobs = [];
    setQueueForTests({ send: async (job) => void (job.name === "book.findChapters" && jobs.push(job)) });
    owner = await ownerCookie();
    book = await draftBook();
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    setQueueForTests(null);
  });

  it("[001-AC35] lets the owner type the chapters and ask AI again", async () => {
    expect(await read()).toMatchObject({ state: "waiting", pages: 4, chapters: [], confirmed: false });
    await call(POST, "POST", { action: "retry" });
    expect(jobs).toHaveLength(2);
    expect((await save([{ title: "Муқаддима", startPage: 1 }])).status).toBe(200);
    expect((await read()).chapters).toEqual([{ title: "Муқаддима", startPage: 1 }]);
  });

  it("[001-AC36] saves edits, refuses a page outside the book and shows readers the list only after confirmation", async () => {
    expect((await save([{ title: "Дуюм", startPage: 3 }, { title: " Якум ", startPage: 1 }])).status).toBe(200);
    expect((await read()).chapters).toEqual([{ title: "Якум", startPage: 1 }, { title: "Дуюм", startPage: 3 }]);

    for (const wrong of [{ title: "Берун", startPage: 5 }, { title: "Берун", startPage: 0 }, { title: " ", startPage: 1 }, { title: "А", startPage: "x" }, { title: "А", startPage: true }, { title: "А", startPage: [2] }]) {
      const answer = await save([{ title: "Якум", startPage: 1 }, wrong]);
      expect(answer.status).toBe(400);
      expect(Object.keys(answer.body.error.fields)).toEqual(["1"]);
    }
    expect((await read()).chapters).toHaveLength(2);
    expect(await readerChapters(book)).toEqual([]);

    expect((await call(POST, "POST", { action: "confirm" })).status).toBe(200);
    expect((await readerChapters(book)).map((c) => c.title)).toEqual(["Якум", "Дуюм"]);
    expect((await read()).confirmed).toBe(true);

    await save([{ title: "Нав", startPage: 2 }]);
    expect((await readerChapters(book)).map((c) => c.title)).toEqual(["Якум", "Дуюм"]);
    expect((await read()).confirmed).toBe(false);
    await call(POST, "POST", { action: "confirm" });
    expect((await readerChapters(book)).map((c) => c.title)).toEqual(["Нав"]);
  });

  it("[001-AC36] does not confirm an empty list", async () => {
    await save([]);
    expect((await call(POST, "POST", { action: "confirm" })).body.error.fields).toEqual({ chapters: "required" });
  });
});
