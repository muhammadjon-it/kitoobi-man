import { expect, test } from "@playwright/test";
import { inEnglish, signedIn } from "./helpers/account";
import { publishedBook } from "./helpers/book";
import { expectNoSideScroll } from "./helpers/walk";

test("[001-AC20] shows the data, the chapters and the history with the first version", async ({ page }) => {
  const book = await publishedBook({ category: "Textbook", subject: "Mathematics", grade: "4" });
  await inEnglish(page);
  await page.goto(`/books/${book.id}`);
  await expect(page.getByRole("heading", { name: book.title })).toBeVisible();
  await expect(page.getByText("Садриддин Айнӣ")).toBeVisible();
  await expect(page.getByRole("listitem").filter({ hasText: "Боби якум" })).toContainText("p. 2");
  await expect(page.getByRole("listitem").filter({ hasText: "Version 1" })).toContainText("First version");
  for (const [name, value] of [["Grade", "4"], ["Subject", "Mathematics"], ["Year", "2024"], ["Pages", "3"], ["Age", "6+"], ["Language", "Tajik"]]) {
    await expect(page.locator("dl > div").filter({ has: page.getByText(name!, { exact: true }) })).toContainText(value!);
  }
  const cover = page.getByRole("img", { name: `Cover of ${book.title}` });
  await expect.poll(() => cover.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  await expectNoSideScroll(page);
});

test("[001-AC21] offers a guest to sign in instead of reading", async ({ page }) => {
  const book = await publishedBook();
  await inEnglish(page);
  await page.goto(`/books/${book.id}`);
  await expect(page.getByRole("link", { name: "Sign in to read" })).toHaveAttribute("href", `/login?next=${encodeURIComponent(`/books/${book.id}`)}`);
  await expect(page.getByText("Reading comes soon")).toHaveCount(0);
});

test("[001-AC22] locks a book older than the reader and names its age", async ({ page }) => {
  const book = await publishedBook({ age: "16" });
  await signedIn(page, "reader", `${new Date().getFullYear() - 13}-01-01`);
  await page.goto(`/books/${book.id}`);
  await expect(page.getByText("This book is for 16+, it is closed for now")).toBeVisible();
  await expect(page.getByText("Reading comes soon")).toHaveCount(0);
  await expectNoSideScroll(page);
});

test("[001-AC24] says that reading comes soon on an open book", async ({ page }) => {
  const book = await publishedBook({ age: "16" });
  await signedIn(page);
  await page.goto(`/books/${book.id}`);
  await expect(page.getByText("Reading comes soon")).toBeVisible();
});

test("[001-AC51] says that a missing book was not found, with a way to the catalogue", async ({ page }) => {
  await inEnglish(page);
  const answer = await page.goto("/books/999999");
  expect(answer!.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Book not found" })).toBeVisible();
  await expect(page.getByRole("link", { name: "To the catalogue" })).toHaveAttribute("href", "/");
  await expectNoSideScroll(page);
});
