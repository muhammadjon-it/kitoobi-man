import { expect, test } from "@playwright/test";
import { inEnglish, PASSWORD, signedIn } from "./helpers/account";
import { emptyCatalogue, publishedBook } from "./helpers/book";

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
