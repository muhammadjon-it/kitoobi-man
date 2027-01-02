import { expect, test } from "@playwright/test";
import { execFileSync, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, utimesSync } from "node:fs";
import path from "node:path";
import { makePdf } from "../api/test/make-pdf";
import { signedIn } from "./helpers/account";
import { publishedBook } from "./helpers/book";
import { sql } from "./helpers/db";

const API_PORT = 4000;
const files = process.env.FILE_DIR ?? ".data/e2e-files";
const sum = (data: Buffer) => createHash("sha256").update(data).digest("hex");

/** The process that listens on the port of the backend, or null. */
function backendProcess(): number | null {
  const line = execFileSync("netstat", ["-ano", "-p", "tcp"], { encoding: "utf8" })
    .split("\n")
    .find((one) => new RegExp(`127\\.0\\.0\\.1:${API_PORT}\\s+0\\.0\\.0\\.0:0`).test(one));
  return line ? Number(line.trim().split(/\s+/).at(-1)) : null;
}

/** `npm run dev` starts the backend anew when its code is saved. */
async function startBackend(): Promise<void> {
  const now = new Date();
  utimesSync("api/main.ts", now, now);
  await expect.poll(backendProcess, { timeout: 60_000 }).not.toBeNull();
}

test("[016-AC4] keeps a file over 10 MB whole", async ({ page }) => {
  await signedIn(page, "owner");
  const book = makePdf(["One", "Two", "Three"], { padMb: 12 });
  await page.goto("/owner/books/new");
  const answer = page.waitForResponse((response) => response.url().endsWith("/api/owner/books/file") && response.request().method() === "POST");
  await page.getByLabel("PDF file").setInputFiles({ name: "big.pdf", mimeType: "application/pdf", buffer: book });
  await expect(page.getByText("File uploaded: 3 pages")).toBeVisible();
  const { uploadId } = (await (await answer).json()).data;
  const kept = readFileSync(path.join(files, `${uploadId}.pdf`));
  expect([kept.length, sum(kept)]).toEqual([book.length, sum(book)]);
});

test("[016-AC5] offers a retry while the backend is down and recovers", async ({ page }) => {
  test.setTimeout(150_000);
  const { title } = await publishedBook();
  await signedIn(page, "owner");
  await page.goto("/owner/books/new");
  await page.getByLabel("Title").fill("Номи китоб");
  process.kill(backendProcess()!);
  try {
    await expect.poll(backendProcess).toBeNull();
    await page.getByRole("button", { name: "Save as draft" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "Not sent" })).toBeVisible();
    await expect(page.getByLabel("Title")).toHaveValue("Номи китоб");

    await page.goto("/catalog");
    await expect(page.getByRole("heading", { name: "The page did not load" })).toBeVisible();
  } finally {
    await startBackend();
  }
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("heading", { name: "Catalogue", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
});

test("[016-AC6] shows a change everywhere on the open page", async ({ page, browser }) => {
  const { id, title } = await publishedBook();
  await sql("delete from birth_change_requests");
  const reader = await browser.newPage({ baseURL: "http://localhost:3000" });
  await signedIn(reader);
  await reader.request.post("/api/me/birth-date", { headers: { origin: "http://localhost:3000" }, data: { birthDate: "1999-01-01", reason: "Typed wrong" } });
  await reader.close();
  await signedIn(page, "owner");

  await page.goto("/owner/admins");
  await expect(page.getByText("1 request", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Allow" }).click();
  await expect(page.getByText("There are no new requests")).toBeVisible();
  await expect(page.getByText("1 request", { exact: true })).toHaveCount(0);

  await page.goto("/owner");
  const row = page.getByRole("listitem").filter({ hasText: title });
  await expect(row).toContainText("In the catalogue");
  await row.getByRole("link").click();
  await page.getByLabel("Title", { exact: true }).fill(`${title} нав`);
  await page.getByRole("button", { name: "Save the data" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(`${title} нав`);
  await page.getByRole("button", { name: "Hide", exact: true }).click();
  await expect(page.getByRole("button", { name: "Publish", exact: true })).toBeVisible();
  await expect(page).toHaveURL(`/owner/books/${id}`);

  await page.goBack();
  await expect(page.getByRole("listitem").filter({ hasText: `${title} нав` })).toContainText("Hidden");
});

test("[016-AC7] starts all parts and names the one that failed", async ({ page }) => {
  test.skip(test.info().project.name !== "desktop", "Nothing here depends on the browser.");
  // The site and the backend answer, and the worker has read the new book: with AI off it finds nothing.
  await signedIn(page);
  await page.goto("/");
  expect((await page.request.get("/api/books")).ok()).toBe(true);
  const { id } = await publishedBook();
  await expect.poll(async () => (await sql<{ state: string }>("select chapters_state as state from book_versions where book_id = $1", [id]))[0]!.state).toBe("nothing");

  // A second start finds the places taken, so its backend and its site cannot run.
  const second = spawn(process.execPath, ["scripts/dev.mjs"], { env: { ...process.env, DATABASE_URL: "postgres://kitobi@127.0.0.1:5439/kitobi_e2e" } });
  let said = "";
  for (const stream of [second.stdout, second.stderr]) stream.on("data", (part) => (said += String(part)));
  await new Promise((resolve) => second.once("exit", resolve));
  expect(said).toContain("The backend has stopped");
  expect(said).toContain("The site has stopped");
  expect(said).not.toContain("The worker has stopped");
});
