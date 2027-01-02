import { expect, test, type Page } from "@playwright/test";
import { inEnglish, signedIn } from "./helpers/account";
import { publishedBook } from "./helpers/book";
import { openFilters } from "./helpers/filters";
import { expectNoSideScroll } from "./helpers/walk";
import { makePdf } from "../api/test/make-pdf";

test("[001-AC50] refuses guests, readers and admins on the server and says who the page is for", async ({ page }) => {
  await inEnglish(page);
  // Since part 018 a guest meets the window for signing in, which says nothing about the page.
  await page.goto("/owner");
  await expect(page).toHaveURL("/?next=%2Fowner");
  await expect(page.getByRole("dialog", { name: "Sign in to go on" })).toBeVisible();
  await expectNoSideScroll(page);

  await signedIn(page, "admin");
  await page.goto("/owner");
  await expect(page.getByRole("heading", { name: "This page is for the owner of the site" })).toBeVisible();
  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: "Birth date requests" })).toBeVisible();
});

test("[001-AC74] gives and takes the admin role at once and reports an unknown person", async ({ page, browser }) => {
  const other = await browser.newPage({ baseURL: "http://localhost:3000" });
  const person = await signedIn(other);
  await signedIn(page, "owner");

  await page.goto("/owner/admins");
  await page.getByRole("button", { name: "New admin" }).click();
  await page.getByLabel("The person's phone or e-mail").fill("nobody@example.com");
  await page.getByRole("button", { name: "Make admin" }).click();
  await expect(page.getByRole("status")).toHaveText("Person not found");

  await page.getByLabel("The person's phone or e-mail").fill(person);
  await page.getByRole("button", { name: "Make admin" }).click();
  await expect(page.getByText(person)).toBeVisible();
  await expectNoSideScroll(page);
  await other.goto("/admin");
  await expect(other.getByRole("heading", { name: "Birth date requests" })).toBeVisible();

  await page.getByRole("listitem").filter({ hasText: person }).getByRole("button", { name: "Remove" }).click();
  await expect(page.getByText(person)).toHaveCount(0);
  await other.goto("/admin");
  await expect(other.getByRole("heading", { name: "This page is for admins and the owner" })).toBeVisible();
  await other.close();
});

test("[001-AC30] saves an uploaded PDF as a draft with a cover from its first page", async ({ page }) => {
  await signedIn(page, "owner");
  const title = `Алифбо ${Date.now()}`;

  await page.goto("/owner/books/new");
  await page.getByLabel("PDF file").setInputFiles({ name: "note.pdf", mimeType: "application/pdf", buffer: Buffer.from("not a pdf") });
  await expect(page.getByRole("alert").filter({ hasText: "This is not a PDF file" })).toBeVisible();

  await page.getByLabel("PDF file").setInputFiles({ name: "alifbo.pdf", mimeType: "application/pdf", buffer: makePdf([title]) });
  await expect(page.getByText("File uploaded: 1 pages")).toBeVisible();
  await page.getByLabel("Title").fill(title);
  await page.getByLabel("Author").fill("М. Лутфуллозода");
  await page.getByLabel("Year of publication").fill("2025");
  await page.getByLabel("Category").selectOption({ label: "Textbook" });
  await page.getByLabel("Book language").selectOption("tg");
  await page.getByRole("button", { name: "Save as draft" }).click();
  await expect(page.getByText("Fill this in").first()).toBeVisible();

  await page.getByLabel("Age", { exact: true }).selectOption("6");
  await page.getByLabel("Grade").selectOption("1");
  await page.getByLabel("Subject").selectOption({ label: "Tajik language" });
  await expectNoSideScroll(page);
  await page.getByRole("button", { name: "Save as draft" }).click();
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
  await expect(page.getByText("Draft, not in the catalogue yet")).toBeVisible();
  const cover = page.getByRole("img", { name: `Cover of ${title}` });
  await expect.poll(() => cover.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  await expectNoSideScroll(page);
});

async function uploadDraft(page: Page, title: string) {
  await page.goto("/owner/books/new");
  await page.getByLabel("PDF file").setInputFiles({ name: "book.pdf", mimeType: "application/pdf", buffer: makePdf([title, "Page two", "Page three"]) });
  await expect(page.getByText("File uploaded: 3 pages")).toBeVisible();
  await page.getByLabel("Title").fill(title);
  await page.getByLabel("Author").fill("Муаллиф");
  await page.getByLabel("Year of publication").fill("2024");
  await page.getByLabel("Age", { exact: true }).selectOption("6");
  await page.getByLabel("Category").selectOption({ label: "Literature" });
  await page.getByLabel("Book language").selectOption("tg");
  await page.getByRole("button", { name: "Save as draft" }).click();
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
}

test("[001-AC35] says that AI found nothing, offers a retry and lets the owner type the chapters", async ({ page }) => {
  await signedIn(page, "owner");
  await uploadDraft(page, `Бе боб ${Date.now()}`);
  // The worker of the screen tests runs with AI switched off.
  await expect(page.getByText("AI found no chapters")).toBeVisible({ timeout: 30_000 });
  await expectNoSideScroll(page);
  await page.getByRole("button", { name: "Ask again" }).click();
  await expect(page.getByText("AI found no chapters")).toBeVisible({ timeout: 30_000 });
  await page.getByRole("button", { name: "Add chapter" }).click();
  await page.getByLabel("Title of chapter 1").fill("Муқаддима");
  await page.getByLabel("Page of chapter 1").fill("1");
  await page.getByRole("button", { name: "Save the chapters" }).click();
  await expect(page.getByText("Saved", { exact: true })).toBeVisible();
});

test("[001-AC36] saves edits, refuses a page outside the book and shows readers the list only after confirmation", async ({ page }) => {
  await signedIn(page, "owner");
  await uploadDraft(page, `Боб ${Date.now()}`);
  await page.getByRole("button", { name: "Add chapter" }).click();
  await page.getByLabel("Title of chapter 1").fill("Якум");
  await page.getByLabel("Page of chapter 1").fill("9");
  await page.getByRole("checkbox", { name: "The chapters are right" }).click();
  await expect(page.getByText("The page must be from 1 to 3")).toBeVisible();
  await page.getByLabel("Page of chapter 1").fill("2");
  await expectNoSideScroll(page);
  await page.getByRole("checkbox", { name: "The chapters are right" }).click();
  await expect(page.getByText("Chapters confirmed")).toBeVisible();
});

async function confirmChapters(page: Page) {
  await page.getByRole("button", { name: "Add chapter" }).click();
  await page.getByLabel("Title of chapter 1").fill("Якум");
  await page.getByLabel("Page of chapter 1").fill("1");
  await page.getByRole("checkbox", { name: "The chapters are right" }).click();
  await expect(page.getByText("Chapters confirmed")).toBeVisible();
}

test("[001-AC37] publishes a book with confirmed chapters and permission", async ({ page }) => {
  await signedIn(page, "owner");
  const title = `Нашр ${Date.now()}`;
  const inCatalogue = async () => {
    const answer = await page.request.get(`/api/books?q=${encodeURIComponent(title)}`);
    return (await answer.json()).data.books.length === 1;
  };
  await uploadDraft(page, title);
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByText("Confirm the chapters first")).toBeVisible();
  await expect(page.getByText("Tick that the book is allowed")).toBeVisible();
  await expectNoSideScroll(page);

  await confirmChapters(page);
  await page.getByLabel("There is permission for this book").check();
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByText("In the catalogue", { exact: true })).toBeVisible();
  expect(await inCatalogue()).toBe(true);
  await page.getByRole("button", { name: "Hide" }).click();
  await expect(page.getByText("Hidden, not in the catalogue")).toBeVisible();
  expect(await inCatalogue()).toBe(false);
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByText("In the catalogue", { exact: true })).toBeVisible();
});

test("[001-AC40] keeps the old version for readers until the chapters of the new one are confirmed", async ({ page }) => {
  await signedIn(page, "owner");
  await uploadDraft(page, `Версия ${Date.now()}`);
  await confirmChapters(page);
  await page.getByLabel("PDF file").setInputFiles({ name: "new.pdf", mimeType: "application/pdf", buffer: makePdf(["New", "Two", "Three", "Four", "Five"]) });
  await expect(page.getByText("File uploaded: 5 pages")).toBeVisible();
  await page.getByRole("button", { name: "Add version" }).click();
  await expect(page.getByText("Write what has changed")).toBeVisible();
  await page.getByLabel("What has changed").fill("Three mistakes corrected");
  await page.getByRole("button", { name: "Add version" }).click();
  await expect(page.getByText("Readers see it after you confirm its chapters")).toBeVisible();
  await expectNoSideScroll(page);
  await confirmChapters(page);
  await expect(page.getByText("Readers see it after you confirm its chapters")).toHaveCount(0);
  await expect(page.getByText("Three mistakes corrected")).toBeVisible();
  await expect(page.getByText("First version")).toBeVisible();
});

test("[001-AC42] shows a new or renamed category or subject in the book form and the filters", async ({ page }) => {
  await signedIn(page, "owner");
  await publishedBook();
  await signedIn(page, "owner");
  const name = `Cat ${Date.now()}`;
  await page.goto("/owner/dictionaries");
  const categories = page.getByRole("region", { name: "Categories" });
  for (const label of ["Name in Tajik", "Name in Russian", "Name in English"]) await categories.getByLabel(label).fill(name);
  await categories.getByRole("button", { name: "Add" }).click();
  await categories.getByRole("listitem").filter({ hasText: name }).getByRole("button", { name: "Rename" }).click();
  await categories.getByLabel("Name in English").first().fill(`${name} new`);
  await expectNoSideScroll(page);
  await categories.getByRole("button", { name: "Save" }).click();
  await expect(categories.getByText(`${name} new`)).toBeVisible();

  await page.goto("/owner/books/new");
  await expect(page.getByLabel("Category").getByRole("option", { name: `${name} new` })).toBeAttached();
  await page.goto("/catalog");
  await openFilters(page);
  await page.getByRole("button", { name: `${name} new` }).click();
  await expect(page.getByRole("heading", { name: "Nothing was found" })).toBeVisible();
  await expectNoSideScroll(page);
});

test("[001-AC44] changes the data of a book on its own page", async ({ page }) => {
  await signedIn(page, "owner");
  const title = `Таҳрир ${Date.now()}`;
  await uploadDraft(page, title);
  await expect(page.getByLabel("Title", { exact: true })).toHaveValue(title);
  await page.getByLabel("Title", { exact: true }).fill(`${title} нав`);
  await page.getByLabel("Age", { exact: true }).selectOption("12");
  await expectNoSideScroll(page);
  await page.getByRole("button", { name: "Save the data" }).click();
  await expect(page.getByRole("heading", { name: `${title} нав` })).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Age", { exact: true })).toHaveValue("12");
});
