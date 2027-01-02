import { expect, test } from "@playwright/test";
import { inEnglish, signedIn } from "./helpers/account";
import { emptyCatalogue, publishedBook } from "./helpers/book";
import { openFilters } from "./helpers/filters";
import { expectNoSideScroll } from "./helpers/walk";

test("[001-AC20] shows the data, the chapters and the history with the first version", async ({ page }) => {
  const book = await publishedBook({ category: "Textbook", subject: "Mathematics", grade: "4" });
  await signedIn(page);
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
  await expect(page).toHaveURL(`/?next=${encodeURIComponent(`/books/${book.id}`)}`);
  await expect(page.getByRole("dialog", { name: "Sign in to go on" })).toBeVisible();
  await expect(page.getByText(book.title)).toHaveCount(0);
});

test("[001-AC22] locks a book older than the reader and names its age", async ({ page }) => {
  const book = await publishedBook({ age: "16" });
  await signedIn(page, "reader", `${new Date().getFullYear() - 13}-01-01`);
  await page.goto(`/books/${book.id}`);
  await expect(page.getByText("This book is for 16+, it is closed for now")).toBeVisible();
  await expect(page.getByRole("link", { name: "Read", exact: true })).toHaveCount(0);
  await expectNoSideScroll(page);
});

// Part 003 replaced "Reading comes soon" with the button (its delta to specs/catalog.md).
test("[001-AC24] [003-AC1] offers to read an open book", async ({ page }) => {
  const book = await publishedBook({ age: "16" });
  await signedIn(page);
  await page.goto(`/books/${book.id}`);
  await expect(page.getByRole("link", { name: "Read", exact: true })).toHaveAttribute("href", `/books/${book.id}/read`);
});

test("[001-AC51] says that a missing book was not found, with a way to the catalogue", async ({ page }) => {
  await signedIn(page);
  const answer = await page.goto("/books/999999");
  expect(answer!.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Book not found" })).toBeVisible();
  await expect(page.getByRole("link", { name: "To the catalogue" })).toHaveAttribute("href", "/catalog");
  await expectNoSideScroll(page);
});

/** Every test of the list starts with an empty catalogue; other tests make their own books. */

test("[001-AC10] lists published books by the alphabet with all their data", async ({ page }) => {
  await emptyCatalogue();
  const mark = Date.now();
  const last = await publishedBook({ title: `Ҷашн ${mark}`, author: "Лоиқ Шералӣ", age: "12" });
  await publishedBook({ title: `Чашма ${mark}`, category: "Textbook", subject: "Mathematics", grade: "4" });
  await signedIn(page);
  await page.goto("/catalog");
  const cards = page.getByRole("listitem").filter({ has: page.getByRole("img") });
  await expect(cards).toHaveCount(2);
  await expect(cards.nth(0)).toContainText(`Чашма ${mark}`);
  await expect(cards.nth(0)).toContainText("Grade 4, Mathematics");
  await expect(cards.nth(1)).toContainText("Лоиқ Шералӣ, 2024");
  await expect(cards.nth(1)).toContainText("12+");
  await expectNoSideScroll(page);
  await cards.nth(1).getByRole("link").click();
  await expect(page).toHaveURL(`/books/${last.id}`);
});

test("[001-AC22] shows a lock on a card for a reader who is too young", async ({ page }) => {
  await emptyCatalogue();
  await publishedBook({ age: "16" });
  await signedIn(page, "reader", `${new Date().getFullYear() - 13}-01-01`);
  await page.goto("/catalog");
  await expect(page.getByText("16+, closed for now")).toBeVisible();
});

test("[001-AC13] says that nothing was found and resets the search", async ({ page }) => {
  await emptyCatalogue();
  const { title } = await publishedBook();
  await signedIn(page);
  await page.goto("/catalog");
  await page.getByRole("searchbox").fill("no such book");
  await openFilters(page);
  await page.getByLabel("Age", { exact: true }).selectOption("18");
  await expect(page.getByRole("heading", { name: "Nothing was found" })).toBeVisible();
  await expectNoSideScroll(page);
  await page.getByRole("button", { name: "Reset search and filters" }).click();
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
  await expect(page.getByRole("searchbox")).toHaveValue("");
});

test("[001-AC12] keeps the search and the filters when the address is opened again", async ({ page }) => {
  await emptyCatalogue();
  const { title } = await publishedBook({ age: "12" });
  await publishedBook({ age: "16" });
  await signedIn(page);
  await page.goto("/catalog");
  await openFilters(page);
  await page.getByLabel("Age", { exact: true }).selectOption("12");
  await expect(page).toHaveURL("/catalog?age=12");
  await page.reload();
  await expect(page.getByLabel("Age", { exact: true })).toHaveValue("12");
  await expect(page.getByRole("listitem").filter({ has: page.getByRole("heading") })).toHaveCount(1);
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
  // Back from a book: the address, the filters and the list still agree.
  await openFilters(page);
  await page.getByLabel("Age", { exact: true }).selectOption("");
  await expect(page).toHaveURL("/catalog");
  await page.getByRole("searchbox").fill(title);
  await expect(page).toHaveURL(/q=/);
  await page.getByRole("heading", { name: title }).click();
  await expect(page).toHaveURL(/books/);
  await page.goBack();
  await expect(page).toHaveURL(/q=/);
  await expect(page.getByRole("searchbox")).toHaveValue(title);
  await expect(page.getByRole("listitem").filter({ has: page.getByRole("heading") })).toHaveCount(1);

  await page.goto("/catalog?q=no-such-book");
  await expect(page.getByRole("searchbox")).toHaveValue("no-such-book");
  await expect(page.getByRole("heading", { name: "Nothing was found" })).toBeVisible();
});

test("[001-AC12] filters by category, grade, subject and language on the screen, and the menu shows all books again", async ({ page }) => {
  await emptyCatalogue();
  const school = await publishedBook({ title: `Математика ${Date.now()}`, category: "Textbook", subject: "Mathematics", grade: "4", lang: "ru" });
  const other = await publishedBook({ title: `Достон ${Date.now()}` });
  await signedIn(page);
  const titles = page.getByRole("listitem").getByRole("heading");
  const choose: [string, () => Promise<unknown>][] = [
    ["grade", () => page.getByRole("group", { name: "Grade" }).getByRole("button", { name: "4", exact: true }).click()],
    ["subject", () => page.getByLabel("Subject", { exact: true }).selectOption({ label: "Mathematics" })],
    ["lang", () => page.locator("search").getByLabel("Language", { exact: true }).selectOption("ru")],
    ["category", () => page.getByRole("button", { name: "Textbook" }).click()],
  ];
  await page.goto("/catalog");
  for (const [name, act] of choose) {
    await expect(titles).toHaveCount(2);
    await openFilters(page);
    await act();
    await expect(page).toHaveURL(new RegExp(`/catalog\\?${name}=`));
    await expect(titles).toHaveText([school.title]);

    await page.getByRole("navigation").getByRole("link", { name: "Catalogue" }).click();
    await expect(page).toHaveURL("/catalog");
  }
  await expect(titles).toHaveText([other.title, school.title]);
});

test("[001-AC14] tells readers that books come soon and offers the owner the first upload", async ({ page }) => {
  await emptyCatalogue();
  await signedIn(page);
  await page.goto("/catalog");
  await expect(page.getByRole("heading", { name: "Books will appear here soon" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Upload the first book" })).toHaveCount(0);
  await signedIn(page, "owner");
  await page.goto("/catalog");
  await page.getByRole("link", { name: "Upload the first book" }).click();
  await expect(page.getByRole("heading", { name: "New book" })).toBeVisible();
});

test("[001-AC15] says that the catalogue did not load and keeps the search for a retry", async ({ page }) => {
  await emptyCatalogue();
  const { title } = await publishedBook();
  await signedIn(page);
  await page.goto("/catalog");
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
  await page.route("**/api/books?*", (route) => route.abort());
  await page.getByRole("searchbox").fill(title);
  await expect(page.getByRole("heading", { name: "The page did not load" })).toBeVisible();
  await page.unroute("**/api/books?*");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
  await expect(page.getByRole("searchbox")).toHaveValue(title);
});
