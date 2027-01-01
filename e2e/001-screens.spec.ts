// Screens of 001 that no other screen test shows; each test leaves the picture of its criterion.
import { expect, test, type Page } from "@playwright/test";
import { readFile, rm, writeFile } from "node:fs/promises";
import { inEnglish, PASSWORD, signedIn, uniqueEmail } from "./helpers/account";
import { publishedBook } from "./helpers/book";
import { makePdf } from "../api/test/make-pdf";

const uniquePhone = () => `+99290${String(Math.floor(Math.random() * 1e7)).padStart(7, "0")}`;

async function account(page: Page, login = uniqueEmail()) {
  const response = await page.request.post("/api/auth/register", {
    headers: { origin: "http://localhost:3000" },
    data: { firstName: "Али", lastName: "Раҳимов", birthDate: "2000-01-01", login, password: PASSWORD, lang: "en" },
  });
  expect(response.ok()).toBe(true);
  await page.context().clearCookies({ name: "sid" });
  return login;
}

async function fillRegistration(page: Page, login: string, password: string, birthDate = "2000-01-01") {
  await inEnglish(page);
  await page.goto("/register");
  await page.getByLabel("First name").fill("Фирӯза");
  await page.getByLabel("Last name").fill("Каримова");
  await page.getByLabel("Date of birth").fill(birthDate);
  await page.getByLabel("Phone or e-mail").fill(login);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
}

async function signIn(page: Page, login: string, password: string) {
  await page.getByLabel("Phone or e-mail").fill(login);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

async function askRecovery(page: Page, login: string) {
  await page.goto("/recover");
  await page.getByLabel("Phone or e-mail").fill(login);
  await page.getByRole("button", { name: "Send" }).click();
}

test("[001-AC2] names the wrong field and keeps the other values", async ({ page }) => {
  await fillRegistration(page, "ali@mail", "short", "2999-01-01");
  await expect(page.getByText("The password needs at least 8 characters")).toBeVisible();
  await expect(page.getByText("cannot be in the future")).toBeVisible();
  await expect(page.getByText("Check the e-mail")).toBeVisible();
  await expect(page.getByLabel("First name")).toHaveValue("Фирӯза");
  await expect(page.getByLabel("Phone or e-mail")).toHaveValue("ali@mail");
  await expect(page.getByLabel("Password")).toHaveValue("");
});

test("[001-AC3] refuses a taken e-mail and offers sign-in or recovery", async ({ page }) => {
  const login = await account(page);
  await fillRegistration(page, login, PASSWORD);
  await expect(page.getByText("There is already an account")).toBeVisible();
  const form = page.locator("form").filter({ hasText: "There is already an account" });
  await expect(form.getByRole("link", { name: "Sign in" }).first()).toHaveAttribute("href", "/login");
  await expect(form.getByRole("link", { name: "Password recovery" })).toHaveAttribute("href", "/recover");
});

test("[001-AC6] answers a wrong password with one message", async ({ page }) => {
  await inEnglish(page);
  await page.goto("/login");
  await signIn(page, uniqueEmail(), "wrong-pass-1");
  await expect(page.getByText("Wrong phone, e-mail or password")).toBeVisible();
});

test("[001-AC8] pauses sign-in after 5 mistakes and shows the time", async ({ page }) => {
  await inEnglish(page);
  await page.goto("/login");
  const login = uniqueEmail();
  for (let i = 0; i < 6; i++) {
    const answered = page.waitForResponse((response) => response.url().includes("/api/auth/login"));
    await signIn(page, login, "wrong-pass-1");
    await answered;
  }
  // 15 minutes from now on the clock of Dushanbe, whatever the clock of the computer shows.
  const times = [14, 15].map((minutes) => new Date(Date.now() + minutes * 60_000).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dushanbe" }));
  await expect(page.getByText(new RegExp(`Try again after (${times.join("|")})`))).toBeVisible();
});

test("[001-AC60] [001-AC63] sends a code by SMS and refuses a wrong one", async ({ page }) => {
  await inEnglish(page);
  const phone = await account(page, uniquePhone());
  await askRecovery(page, phone);
  await expect(page.getByText("we sent a code")).toBeVisible();
  await page.getByLabel("Code from the SMS").fill("000000x");
  await page.getByLabel("New password").fill("new-password-2");
  await page.getByRole("button", { name: "Save and sign in" }).click();
  await expect(page.getByText("The code or link is wrong or out of date")).toBeVisible();
});

test("[001-AC61] says that a link was sent by e-mail", async ({ page }) => {
  await inEnglish(page);
  await askRecovery(page, await account(page));
  await expect(page.getByText("we sent a link")).toBeVisible();
});

test("[001-AC64] answers an unknown number like a known one", async ({ page }) => {
  await inEnglish(page);
  await askRecovery(page, uniquePhone());
  await expect(page.getByText("we sent a code")).toBeVisible();
});

test("[001-AC65] stops after 5 codes in a day", async ({ page }) => {
  await inEnglish(page);
  const phone = uniquePhone();
  for (let i = 0; i < 5; i++) {
    await askRecovery(page, phone);
    await expect(page.getByText("we sent a code")).toBeVisible();
  }
  await askRecovery(page, phone);
  await expect(page.getByText("5 codes were already sent")).toBeVisible();
});

test("[001-AC66] says that the code was not sent when the service is down", async ({ page }) => {
  await inEnglish(page);
  // The server side is proven by the integration test; here the answer of a dead service is played to the screen.
  await page.route("**/api/auth/recover", (route) => route.fulfill({ status: 503, json: { ok: false, error: { code: "service_down" } } }));
  await askRecovery(page, uniquePhone());
  await expect(page.getByText("Not sent")).toBeVisible();
});

test("[001-AC70] [001-AC71] shows no way to change the date but a request, and the sent request", async ({ page }) => {
  await signedIn(page);
  await page.goto("/profile");
  await expect(page.getByText("Is the date wrong?")).toBeVisible();
  await page.getByLabel("Right date").fill("2001-02-03");
  await page.getByLabel("Reason").fill("Хато навиштам");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByText("The request is sent")).toBeVisible();
});

test("[001-AC11] finds Tajik letters by their plain pairs", async ({ page }) => {
  const { title } = await publishedBook({ title: `Химия ва ҳаёт ${Date.now()}` });
  await inEnglish(page);
  await page.goto(`/catalog?q=${encodeURIComponent(title.replace("ҳаёт", "хаёт").toLowerCase())}`);
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
});

const pdf = (pages: string[]) => ({ name: "book.pdf", mimeType: "application/pdf", buffer: makePdf(pages) });

async function fillBook(page: Page, title: string) {
  await page.goto("/owner/books/new");
  await page.getByLabel("PDF file").setInputFiles(pdf([title, "Two", "Three"]));
  await expect(page.getByText("File uploaded: 3 pages")).toBeVisible();
  await page.getByLabel("Title").fill(title);
  await page.getByLabel("Author").fill("Садриддин Айнӣ");
  await page.getByLabel("Year of publication").fill("2024");
  await page.getByLabel("Category").selectOption({ label: "Literature" });
  await page.getByLabel("Book language").selectOption("tg");
}

test("[001-AC31] shows what to fill in when the age is missing", async ({ page }) => {
  await signedIn(page, "owner");
  await fillBook(page, `Бе синну сол ${Date.now()}`);
  await page.getByRole("button", { name: "Save as draft" }).click();
  await expect(page.getByText("Fill this in").first()).toBeVisible();
});

test("[001-AC32] refuses the same book twice and offers a new version", async ({ page }) => {
  const { title } = await publishedBook();
  await signedIn(page, "owner");
  await fillBook(page, title);
  await page.getByLabel("Age", { exact: true }).selectOption("6");
  await page.getByRole("button", { name: "Save as draft" }).click();
  await expect(page.getByRole("link", { name: "This book exists. Add a new version to it" })).toBeVisible();
});

test("[001-AC33] names the reason of a wrong file", async ({ page }) => {
  await signedIn(page, "owner");
  await page.goto("/owner/books/new");
  await page.getByLabel("PDF file").setInputFiles({ name: "note.pdf", mimeType: "application/pdf", buffer: Buffer.from("not a pdf") });
  await expect(page.getByRole("alert").filter({ hasText: "This is not a PDF file" })).toBeVisible();
});

test("[001-AC33] names the allowed size of a file that is too large and keeps the typed values", async ({ page }, testInfo) => {
  await signedIn(page, "owner");
  await page.goto("/owner/books/new");
  await page.getByLabel("Title").fill("Китоби калон");
  // The browser refuses it before sending; the server refuses it too, also through the site.
  const file = testInfo.outputPath("large.pdf");
  await writeFile(file, Buffer.concat([Buffer.from("%PDF-1.7\n"), Buffer.alloc(101 * 1024 * 1024)]));
  await page.getByLabel("PDF file").setInputFiles(file);
  await expect(page.getByRole("alert").filter({ hasText: "The limit is 100 MB" })).toBeVisible({ timeout: 45_000 });
  await expect(page.getByLabel("Title")).toHaveValue("Китоби калон");
  const answer = await page.request.post("/api/owner/books/file", { headers: { origin: "http://localhost:3000" }, data: await readFile(file) });
  expect(await answer.json()).toEqual({ ok: false, error: { code: "validation", fields: { file: "tooLarge" }, maxMb: 100 } });
  await rm(file);
});

test("[001-AC38] says what is missing for publishing", async ({ page }) => {
  await signedIn(page, "owner");
  await fillBook(page, `Нашрнашуда ${Date.now()}`);
  await page.getByLabel("Age", { exact: true }).selectOption("6");
  await page.getByRole("button", { name: "Save as draft" }).click();
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByText("Confirm the chapters first")).toBeVisible();
});

test("[001-AC39] [001-AC41] hides a book and refuses a new version without a note", async ({ page }) => {
  const { id } = await publishedBook();
  await signedIn(page, "owner");
  await page.goto(`/owner/books/${id}`);
  await page.getByRole("button", { name: "Hide" }).click();
  await expect(page.getByRole("button", { name: "Publish" })).toBeVisible();
  await page.getByLabel("PDF file").setInputFiles(pdf(["New", "Two", "Three"]));
  await expect(page.getByText("File uploaded: 3 pages")).toBeVisible();
  const answered = page.waitForResponse((response) => response.url().includes("/versions") && response.request().method() === "POST");
  await page.getByRole("button", { name: /version/i }).click();
  expect((await answered).ok()).toBe(false);
});

test("[001-AC43] refuses a category without all three names", async ({ page }) => {
  await signedIn(page, "owner");
  await page.goto("/owner/dictionaries");
  const part = page.getByRole("region", { name: "Categories" });
  await part.getByLabel("Name in Tajik").fill("Танҳо тоҷикӣ");
  await part.getByRole("button", { name: "Add" }).click();
  await expect(part.getByText("Fill this in").first()).toBeVisible();
});
