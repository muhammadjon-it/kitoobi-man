import { expect, type Page, test } from "@playwright/test";
import { inEnglish, PASSWORD, signedIn } from "./helpers/account";
import { emptyCatalogue, publishedBook } from "./helpers/book";
import { expectNoSideScroll } from "./helpers/walk";

test("[014-AC8] takes a signed-in person to the catalogue, or back to the page they came from", async ({ page }) => {
  const login = await signedIn(page);
  await page.goto("/");
  await expect(page).toHaveURL("/catalog");
  await expect(page.getByRole("heading", { level: 1, name: "Catalogue" })).toBeVisible();

  const signIn = async (address: string) => {
    await page.context().clearCookies({ name: "sid" });
    await page.goto(address);
    await page.getByLabel("Phone or e-mail").fill(login);
    await page.getByLabel("Password").fill(PASSWORD);
    await page.getByLabel("Password").press("Enter");
  };
  await signIn("/login");
  await expect(page).toHaveURL("/catalog");
  await signIn("/login?next=%2Fprofile");
  await expect(page).toHaveURL("/profile");
});

test("[014-AC9] opens an old catalogue link with the same search and filters", async ({ page }) => {
  await inEnglish(page);
  await page.goto("/?q=no-such-book&age=12");
  await expect(page).toHaveURL("/catalog?q=no-such-book&age=12");
  await expect(page.getByRole("searchbox")).toHaveValue("no-such-book");
  await expect(page.getByLabel("Age", { exact: true })).toHaveValue("12");
});

test("[014-AC2] opens the catalogue with the typed search, or all of it when nothing is typed", async ({ page }) => {
  await emptyCatalogue();
  const { title } = await publishedBook();
  await publishedBook({ title: `Дигар ${Date.now()}` });
  await inEnglish(page);
  await page.goto("/");
  await page.getByRole("searchbox").fill(title);
  await page.getByRole("button", { name: "Find" }).click();
  await expect(page).toHaveURL(/\/catalog\?q=/);
  await expect(page.getByRole("searchbox")).toHaveValue(title);
  await expect(page.getByRole("listitem").filter({ has: page.getByRole("heading") })).toHaveCount(1);
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
  await page.goto("/");
  await page.getByRole("button", { name: "Find" }).click();
  await expect(page).toHaveURL(/\/catalog(\?q=)?$/);
  await expect(page.getByRole("listitem").filter({ has: page.getByRole("heading") })).toHaveCount(2);
});

test("[014-AC4] shows sample covers with a caption and no links while there are fewer than five books", async ({ page }) => {
  await emptyCatalogue();
  await publishedBook();
  await inEnglish(page);
  await page.goto("/");
  const shelf = page.getByRole("figure", { name: "Sample covers" });
  await expect(shelf).toBeVisible();
  await expect(shelf.locator("img")).toHaveCount(7);
  await expect(shelf.getByRole("link")).toHaveCount(0);
  await expect.poll(() => shelf.locator("img").evaluateAll((all) => all.every((img) => (img as HTMLImageElement).naturalWidth > 0))).toBe(true);
});

test("[014-AC3] opens the book of a cover on the shelf", async ({ page }) => {
  await emptyCatalogue();
  const books = [];
  for (let n = 0; n < 5; n++) books.push(await publishedBook({ title: `Раф ${n} ${Date.now()}` }));
  await inEnglish(page);
  await page.goto("/");
  await expect(page.getByText("Sample covers")).toHaveCount(0);
  const shelf = page.getByRole("list", { name: "New books" });
  await expect(shelf.getByRole("link")).toHaveCount(5);
  await shelf.getByRole("link", { name: books[2]!.title }).click();
  await expect(page).toHaveURL(`/books/${books[2]!.id}`);
});

/** The part of the main page with the classes. */
const classes = (page: Page) => page.getByRole("region", { name: "Choose your grade" });
const textbook = (title: string, grade: string) => publishedBook({ title: `${title} ${Date.now()}`, category: "Textbook", subject: "Mathematics", grade });

test("[014-AC5] shows up to five books of the chosen class and leads to the catalogue of that class", async ({ page }) => {
  await emptyCatalogue();
  const fourth = await textbook("Чорум", "4");
  for (const name of ["Е", "Д", "Г", "В", "Б", "А"]) await textbook(name, "7");
  await inEnglish(page);
  await page.goto("/");
  const part = classes(page);
  await expect(part.getByRole("button", { name: "4", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(part.getByRole("heading", { name: fourth.title })).toBeVisible();
  await part.getByRole("button", { name: "7", exact: true }).click();
  await expect(part.getByRole("heading", { level: 3 })).toHaveCount(5);
  await expect(part.getByRole("heading", { level: 3 }).first()).toHaveText(/^А /);
  await part.getByRole("link", { name: "All books of grade 7" }).click();
  await expect(page).toHaveURL("/catalog?grade=7");
  await expect(page.getByRole("heading", { level: 3 })).toHaveCount(6);
});

test("[014-AC6] says that books of an empty class are being added", async ({ page }) => {
  await emptyCatalogue();
  const { title } = await textbook("Дуюм", "2");
  await inEnglish(page);
  await page.goto("/");
  const part = classes(page);
  await part.getByRole("button", { name: "11", exact: true }).click();
  await expect(part.getByText("Books of this grade are being added")).toBeVisible();
  await part.getByRole("button", { name: "2", exact: true }).click();
  await expect(part.getByRole("heading", { name: title })).toBeVisible();
  await emptyCatalogue();
  await page.reload();
  await expect(part.getByRole("button", { name: "1", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(part.getByText("Books of this grade are being added")).toBeVisible();
});

test("[014-AC7] keeps the chosen class and retries when its books did not load", async ({ page }) => {
  await emptyCatalogue();
  const { title } = await textbook("Нӯҳум", "9");
  await textbook("Сеюм", "3");
  await inEnglish(page);
  await page.goto("/");
  const part = classes(page);
  await page.route("**/api/books?*", (route) => route.abort());
  await part.getByRole("button", { name: "9", exact: true }).click();
  await expect(part.getByRole("alert")).toBeVisible();
  await expect(part.getByRole("button", { name: "9", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.unroute("**/api/books?*");
  await part.getByRole("button", { name: "Try again" }).click();
  await expect(part.getByRole("heading", { name: title })).toBeVisible();
});

/** On a phone the links wait under the menu button. */
async function openMenu(page: Page): Promise<void> {
  const button = page.getByRole("button", { name: "Menu" });
  if (await button.isVisible()) await button.click();
}

test("[014-AC1] shows a guest the title, search, shelf, classes, invitation, language and links", async ({ page }) => {
  await inEnglish(page);
  await page.goto("/");
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("heading", { level: 1, name: "Find your book" })).toBeVisible();
  await expect(page.getByRole("searchbox", { name: "Search for a book" })).toBeVisible();
  await expect(page.getByRole("figure", { name: "Sample covers" }).or(page.getByRole("list", { name: "New books" }))).toBeVisible();
  await expect(classes(page).getByRole("group").getByRole("button")).toHaveCount(11);
  await expect(page.getByRole("heading", { name: "Find your first book today" })).toBeVisible();
  await openMenu(page);
  const header = page.getByRole("banner");
  for (const name of ["ТҶ", "РУ", "EN"]) await expect(header.getByRole("button", { name, exact: true })).toBeVisible();
  await expect(header.getByRole("link", { name: "Sign in" })).toBeVisible();
  await header.getByRole("link", { name: "Catalogue" }).click();
  await expect(page).toHaveURL("/catalog");
});

test("[014-AC11] leads to registration and to sign-in", async ({ page }) => {
  await inEnglish(page);
  await page.goto("/");
  await page.getByRole("link", { name: "Sign up" }).click();
  await expect(page).toHaveURL("/register");
  await page.goto("/");
  await openMenu(page);
  await page.getByRole("banner").getByRole("link", { name: "Sign in" }).click();
  await expect(page).toHaveURL("/login");
});

test("[014-AC10] speaks three languages and has no sideways scroll at 360 px and on a computer", async ({ page }) => {
  test.setTimeout(120_000);
  const long = "Ҷ".repeat(60);
  const walk = async () => {
    for (const [name, lang, title, invitation] of [
      ["ТҶ", "tg", "Китоби худро ёбед", "Китоби аввалатонро имрӯз ёбед"],
      ["РУ", "ru", "Найдите свою книгу", "Найдите первую книгу сегодня"],
      ["EN", "en", "Find your book", "Find your first book today"],
    ] as const) {
      const button = page.getByRole("banner").getByRole("button", { name, exact: true });
      if (!(await button.isVisible())) await page.getByRole("banner").getByRole("button").first().click();
      await button.click();
      await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
      await expect(page.getByRole("heading", { name: invitation })).toBeVisible();
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      expect(await page.locator("body").innerText()).not.toMatch(/\b(common|book|main)\.[a-z]\w*/);
      await expectNoSideScroll(page);
    }
  };
  await emptyCatalogue();
  await page.goto("/");
  await walk();
  for (let n = 0; n < 5; n++) await publishedBook({ title: `${long} ${n} ${Date.now()}`, author: long, category: "Textbook", subject: "Mathematics", grade: "1" });
  await page.reload();
  await walk();
});

test("[014-AC1] shows no made-up readers and no parts that do not work yet", async ({ page }) => {
  await inEnglish(page);
  await page.goto("/");
  await page.context().addCookies([{ name: "lang", value: "tg", url: "http://localhost:3000" }]);
  await page.reload();
  const text = await page.locator("body").innerText();
  expect(text).not.toMatch(/AI|Бозор|Клуб|рейтинг|имтиҳон|тест|хонда шуд|саҳифаи \d|%/i);
});
