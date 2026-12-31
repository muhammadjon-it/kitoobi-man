import { expect, test, type Page } from "@playwright/test";
import { inEnglish, signedIn, uniqueEmail } from "./helpers/account";
import { emptyCatalogue, publishedBook } from "./helpers/book";

const isPhone = (page: Page) => page.viewportSize()!.width < 900;

/** Every picture that takes a place on the page has arrived. */
const allLoaded = (page: Page) => page.locator("img:visible").evaluateAll((all) => all.length > 0 && all.every((img) => (img as HTMLImageElement).naturalWidth > 0));

test("[015-AC1] shows covers and its own title on sign-in, registration and recovery", async ({ page }) => {
  await inEnglish(page);
  for (const [path, title] of [["/login", "Find your book"], ["/register", "Open your account"], ["/recover", "Set a new password"]] as const) {
    await page.goto(path);
    await expect(page.locator('img[src^="/covers/"]')).toHaveCount(5);
    await expect.poll(() => allLoaded(page)).toBe(true);
    if (isPhone(page)) await expect(page.getByText(title)).toBeHidden();
    else await expect(page.getByText(title)).toBeVisible();
    // The covers stand beside the form on a computer and above it on a phone.
    const cover = (await page.locator('img[src*="shoh"], img[src*="alifbo"]').first().boundingBox())!;
    const heading = (await page.getByRole("heading", { level: 1 }).boundingBox())!;
    if (isPhone(page)) expect(cover.y + cover.height).toBeLessThan(heading.y);
    else expect(cover.x + cover.width).toBeLessThan(heading.x);
  }
});

test("[015-AC2] shows and hides the typed password", async ({ page }) => {
  await inEnglish(page);
  await page.goto("/login");
  await page.getByLabel("Phone or e-mail").fill(uniqueEmail());
  const password = page.getByLabel("Password");
  await password.fill("secret-pass-1");
  await expect(password).toHaveAttribute("type", "password");
  const eye = page.getByRole("button", { name: "Show characters" });
  await eye.click();
  await expect(password).toHaveAttribute("type", "text");
  await expect(password).toHaveValue("secret-pass-1");
  await expect(eye).toHaveAttribute("aria-pressed", "true");
  await eye.click();
  await expect(password).toHaveAttribute("type", "password");
});

const thisYear = new Date().getFullYear();

/** The menu stands at the side on a computer and opens with a button on a phone. */
async function openMenu(page: Page) {
  if (isPhone(page)) await page.getByRole("button", { name: "Menu" }).click();
  return page.getByRole("complementary");
}

test("[015-AC3] shows icons, the open section, the person and the sign-out in the menu", async ({ page }) => {
  await signedIn(page, "owner", `${thisYear - 30}-01-01`);
  await page.goto("/owner/admins");
  const menu = await openMenu(page);
  const links = menu.getByRole("navigation").getByRole("link");
  await expect(links).toHaveText(["Catalogue", "Books", "Categories", "Admins", "My profile"]);
  await expect(links.locator("svg")).toHaveCount(5);
  await expect(menu.locator('[aria-current="page"]')).toHaveText("Admins");
  await expect(menu.getByText("Али Р.")).toBeVisible();
  await expect(menu.getByText("30 years old")).toBeVisible();
  await expect(menu.getByText("А", { exact: true })).toBeVisible();
  await menu.getByRole("link", { name: "My profile" }).click();
  await expect(page).toHaveURL("/profile");

  await page.goto("/catalog");
  await (await openMenu(page)).getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("heading", { name: "Find your book" })).toBeVisible();
});

test("[015-AC3] shows a reader only the sections that work, and a guest the way in", async ({ page }) => {
  await signedIn(page);
  await page.goto("/catalog");
  await expect((await openMenu(page)).getByRole("navigation").getByRole("link")).toHaveText(["Catalogue", "My profile"]);
  await page.context().clearCookies({ name: "sid" });
  await page.reload();
  const menu = await openMenu(page);
  await expect(menu.getByRole("link", { name: "Sign in" })).toBeVisible();
  await expect(menu.getByRole("link", { name: "Sign up" })).toBeVisible();
});

test("[015-AC4] puts four books in a row on a computer and two on a phone", async ({ page }) => {
  await emptyCatalogue();
  for (const title of ["А", "Б", "В", "Г", "Д"]) await publishedBook({ title: `${title} ${Date.now()}` });
  await inEnglish(page);
  await page.goto("/catalog");
  const tops = await page.getByRole("main").getByRole("listitem").evaluateAll((all) => all.map((card) => Math.round(card.getBoundingClientRect().top)));
  expect(tops).toHaveLength(5);
  expect(tops.filter((top) => top === tops[0])).toHaveLength(isPhone(page) ? 2 : 4);
  await expect.poll(() => allLoaded(page)).toBe(true);

  const search = page.getByRole("search");
  await expect(search.locator("label svg")).toBeVisible();
  const field = (await search.getByRole("searchbox").boundingBox())!;
  const chip = (await search.getByRole("button", { name: "All" }).boundingBox())!;
  const filter = (await search.getByRole("combobox").first().boundingBox())!;
  if (isPhone(page)) expect(chip.y).toBeGreaterThan(field.y + field.height);
  else expect(chip.y).toBeLessThan(field.y + field.height);
  expect(filter.y).toBeGreaterThan(chip.y);
});

test("[015-AC5] shows the book in the colour of its cover and leads back to the catalogue", async ({ page }) => {
  const book = await publishedBook({ paint: "0.8 0.1 0.1" });
  await signedIn(page);
  await page.goto(`/books/${book.id}`);
  const title = page.getByRole("heading", { level: 1, name: book.title });
  await expect(title).toBeVisible();
  const colourOf = (selector: string) => page.locator(selector).evaluate((element) => getComputedStyle(element).backgroundColor.match(/\d+/g)!.map(Number));
  const [red, green, blue] = await colourOf("main > header");
  expect(red).toBeGreaterThan(Math.max(green!, blue!) * 2);
  const cover = page.getByRole("img", { name: `Cover of ${book.title}` });
  await expect.poll(() => allLoaded(page)).toBe(true);
  const coverBox = (await cover.boundingBox())!;
  const titleBox = (await title.boundingBox())!;
  if (isPhone(page)) {
    expect(await colourOf("header >> nth=0")).toEqual([red, green, blue]);
    expect(coverBox.y + coverBox.height).toBeLessThan(titleBox.y);
    expect(Math.abs(coverBox.x + coverBox.width / 2 - page.viewportSize()!.width / 2)).toBeLessThan(3);
  } else expect(coverBox.x + coverBox.width).toBeLessThan(titleBox.x);
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(["Chapters", "Versions"]);
  await page.getByRole("link", { name: "To the catalogue" }).click();
  await expect(page).toHaveURL("/catalog");
});

test("[015-AC6] shows the person, their data and the sign-out button", async ({ page }) => {
  await signedIn(page, "reader", `${thisYear - 13}-01-01`);
  await page.goto("/profile");
  const main = page.getByRole("main");
  const top = main.getByRole("banner").or(main.locator("> header"));
  await expect(top.getByRole("heading", { level: 1 })).toHaveText("Али Раҳимов");
  await expect(top.getByText("Reader, 13 years old")).toBeVisible();
  await expect(top.locator("svg pattern")).toHaveCount(1);
  expect(await top.evaluate((element) => getComputedStyle(element).backgroundColor)).toBe("rgb(59, 80, 178)");
  await expect(main.getByText(`01.01.${thisYear - 13}`)).toBeVisible();
  await expect(main.getByRole("button", { name: "Send" })).toBeVisible();
  await main.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("heading", { name: "Find your book" })).toBeVisible();
});
