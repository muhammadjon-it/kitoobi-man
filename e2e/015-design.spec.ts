import { expect, test, type Page } from "@playwright/test";
import { inEnglish, signedIn, uniqueEmail } from "./helpers/account";
import { emptyCatalogue, publishedBook } from "./helpers/book";
import { sql } from "./helpers/db";
import { openFilters } from "./helpers/filters";
import { expectNoSideScroll } from "./helpers/walk";
import { makePdf } from "../api/test/make-pdf";

const isPhone = (page: Page) => page.viewportSize()!.width < 900;

/** Every picture that takes a place on the page has arrived. */
const allLoaded = async (page: Page) => {
  // A cover below the window loads when the reader comes to it, so go to each one.
  for (const picture of await page.locator("main img").all()) await picture.scrollIntoViewIfNeeded();
  return page.locator("main img").evaluateAll((all) => all.every((img) => (img as HTMLImageElement).complete && (img as HTMLImageElement).naturalWidth > 0));
};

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
  // On a phone the three main parts stand in the bar below (018-AC11).
  const names = isPhone(page) ? ["Books", "Categories", "Admins"] : ["My books", "Catalogue", "Books", "Categories", "Admins", "My profile"];
  await expect(links).toHaveText(names);
  await expect(links.locator("svg")).toHaveCount(names.length);
  await expect(menu.locator('[aria-current="page"]')).toHaveText("Admins");
  await expect(menu.getByText("Али Р.")).toBeVisible();
  await expect(menu.getByText("30 years old")).toBeVisible();
  await expect(menu.getByText("А", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: isPhone(page) ? "Profile" : "My profile", exact: true }).click();
  await expect(page).toHaveURL("/profile");

  await page.goto("/catalog");
  await (await openMenu(page)).getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("heading", { name: "Find your book" })).toBeVisible();
});

test("[015-AC3] shows a reader only the sections that work, and a guest the way in", async ({ page }) => {
  await signedIn(page);
  await page.goto("/catalog");
  const own = (await openMenu(page)).getByRole("navigation");
  if (isPhone(page)) await expect(own.getByRole("link")).toHaveCount(0);
  await expect((isPhone(page) ? page.getByRole("navigation", { name: "Main parts" }) : own).getByRole("link")).toHaveText(["My books", "Catalogue", isPhone(page) ? "Profile" : "My profile"]);
  await page.context().clearCookies({ name: "sid" });
  // A guest sees the menu only on a page that does not exist (018).
  await page.goto("/no-such-page");
  const menu = await openMenu(page);
  await expect(menu.getByRole("link", { name: "Sign in" })).toBeVisible();
  await expect(menu.getByRole("link", { name: "Sign up" })).toBeVisible();
});

test("[015-AC4] [018-AC13] puts five books in a row on a computer and two on a phone", async ({ page }) => {
  await emptyCatalogue();
  for (const title of ["А", "Б", "В", "Г", "Д", "Е"]) await publishedBook({ title: `${title} ${Date.now()}` });
  await signedIn(page);
  await page.goto("/catalog");
  const tops = await page.getByRole("main").getByRole("listitem").evaluateAll((all) => all.map((card) => Math.round(card.getBoundingClientRect().top)));
  expect(tops).toHaveLength(6);
  expect(tops.filter((top) => top === tops[0])).toHaveLength(isPhone(page) ? 2 : 5);
  await expect.poll(() => allLoaded(page)).toBe(true);

  const search = page.getByRole("search");
  await expect(search.locator("label svg")).toBeVisible();
  const field = (await search.getByRole("searchbox").boundingBox())!;
  await openFilters(page);
  // Under the search the categories, subject, language and age, and under them the classes.
  const chip = (await search.getByRole("group", { name: "Category" }).boundingBox())!;
  const filter = (await search.getByRole("combobox").last().boundingBox())!;
  const classes = (await search.getByRole("group", { name: "Grade" }).boundingBox())!;
  expect(chip.y).toBeGreaterThan(field.y + field.height);
  expect(filter.y).toBeGreaterThan(field.y + field.height);
  expect(classes.y).toBeGreaterThan(Math.max(chip.y + chip.height, filter.y + filter.height));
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

test("[015-AC7] lets the owner confirm the chapters with a tick and publish from the top of the page", async ({ page }) => {
  const book = await publishedBook({ paint: "0.1 0.3 0.7" });
  await signedIn(page, "owner");
  await page.goto(`/owner/books/${book.id}`);
  const right = page.getByRole("checkbox", { name: "The chapters are right" });
  await expect(right).toBeChecked();
  await expect(page.getByRole("checkbox", { name: "There is permission for this book" })).toBeChecked();

  // The cover and two columns of data stand on the left, the chapters on the right.
  const box = async (locator: ReturnType<Page["getByRole"]>) => (await locator.boundingBox())!;
  const cover = await box(page.getByRole("img", { name: `Cover of ${book.title}` }));
  const chapters = await box(page.getByRole("heading", { name: "Chapters" }));
  const title = await box(page.getByLabel("Title", { exact: true }));
  const author = await box(page.getByLabel("Author"));
  expect(author.y).toBe(title.y);
  expect(author.x).toBeGreaterThan(title.x);
  if (isPhone(page)) expect(chapters.y).toBeGreaterThan(author.y);
  else expect(chapters.x).toBeGreaterThan(cover.x + cover.width);
  expect((await box(page.getByRole("button", { name: "Hide" }))).y).toBeLessThan(cover.y);

  await page.getByRole("button", { name: "Edit chapter 1" }).click();
  await expect(page.getByLabel("Title of chapter 1")).toBeFocused();
  await page.getByLabel("Title of chapter 1").fill("Боби нав");
  await expect(right).not.toBeChecked();
  await right.click();
  await expect(page.getByText("Chapters confirmed")).toBeVisible();
  await expect(right).toBeChecked();

  await page.getByRole("button", { name: "Hide" }).click();
  await expect(page.getByText("Hidden, not in the catalogue")).toBeVisible();
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByText("In the catalogue", { exact: true })).toBeVisible();
});

test("[015-AC7] shows the books of the owner with covers, and the same form for a new one", async ({ page }) => {
  const book = await publishedBook();
  await signedIn(page, "owner");
  await page.goto("/owner");
  const row = page.getByRole("main").getByRole("listitem").filter({ hasText: book.title });
  await expect(row.locator("img")).toBeVisible();
  await expect(row).toContainText("In the catalogue");
  await page.getByRole("link", { name: "New book" }).click();
  await expect(page.getByRole("heading", { name: "New book" })).toBeVisible();
  await page.getByLabel("PDF file").setInputFiles({ name: "book.pdf", mimeType: "application/pdf", buffer: makePdf(["One", "Two"]) });
  await expect(page.getByText("File uploaded: 2 pages")).toBeVisible();
  await expect(page.getByText("Another file")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Chapters" })).toBeVisible();
});

test("[015-AC8] shows the admins and the birth date requests on one page", async ({ page, browser }) => {
  await sql("delete from birth_change_requests");
  const other = await browser.newPage({ baseURL: "http://localhost:3000", viewport: page.viewportSize() });
  const admin = await signedIn(other, "admin", `${thisYear - 13}-01-01`);
  await other.request.post("/api/me/birth-date", { headers: { origin: "http://localhost:3000" }, data: { birthDate: `${thisYear - 14}-01-01`, reason: "Typed wrong" } });

  await signedIn(page, "owner");
  await page.goto("/owner/admins");
  const row = page.getByRole("listitem").filter({ hasText: admin });
  await expect(row.getByText("А", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "New admin" }).click();
  await expect(page.getByRole("dialog").getByLabel("The person's phone or e-mail")).toBeVisible();
  await page.keyboard.press("Escape");

  const list = (await page.getByRole("heading", { name: "List" }).boundingBox())!;
  const requests = page.getByRole("region", { name: "Birth date changes" });
  const heading = (await requests.getByRole("heading").boundingBox())!;
  if (isPhone(page)) expect(heading.y).toBeGreaterThan(list.y);
  else expect(heading.x).toBeGreaterThan(list.x + list.width);
  await expect(requests.getByText("1 request")).toBeVisible();

  // The admin sees the same request on their own page.
  await other.goto("/admin");
  await expect(other).toHaveURL("/admin/requests");
  await expect(other.getByText("Typed wrong")).toBeVisible();
  await expect(other.getByRole("button", { name: "Refuse" })).toBeVisible();
  await other.close();

  await requests.getByRole("button", { name: "Allow" }).click();
  await expect(requests.getByText("There are no new requests")).toBeVisible();
});

test("[015-AC10] keeps the look on empty, closed, missing and failed pages", async ({ page }) => {
  await signedIn(page, "reader", `${thisYear - 13}-01-01`);
  const main = page.getByRole("main");
  /** The icon, the words and the next step stand inside the frame with the menu. */
  const looksRight = async (heading: string) => {
    await expect(main.getByRole("heading", { name: heading })).toBeVisible();
    await expect(main.locator("[data-state] svg").first()).toBeVisible();
    if (isPhone(page)) await expect(page.getByRole("button", { name: "Menu" })).toBeVisible();
    else await expect(page.getByRole("complementary")).toBeVisible();
    await expectNoSideScroll(page);
  };

  await emptyCatalogue();
  await page.goto("/catalog");
  await looksRight("Books will appear here soon");

  const book = await publishedBook({ age: "16", paint: "0.1 0.5 0.2" });
  await signedIn(page, "reader", `${thisYear - 13}-01-01`);
  await page.goto("/catalog?q=nothing-like-this");
  await looksRight("Nothing was found");
  await page.route("**/api/books?**", (route) => route.abort());
  await main.getByRole("button", { name: "Reset search and filters" }).click();
  await looksRight("The page did not load");
  await expect(main.getByRole("button", { name: "Try again" })).toBeVisible();
  await page.unroute("**/api/books?**");

  await page.goto(`/books/${book.id}`);
  await expect(main.locator("> header p").filter({ hasText: "16+" }).locator("svg")).toBeVisible();

  await page.goto("/no-such-page");
  await looksRight("Page not found");
  await page.goto("/books/999999");
  await looksRight("Book not found");
  await page.goto("/owner");
  await looksRight("This page is for the owner of the site");
  await main.getByRole("link", { name: "To the catalogue" }).click();
  await expect(page).toHaveURL("/catalog");
});

test("[015-AC9] speaks three languages and has no sideways scroll on any page", async ({ page }) => {
  test.setTimeout(180_000);
  const book = await publishedBook({ category: "Textbook", subject: "Mathematics", grade: "4" });
  await signedIn(page, "owner");
  const own = ["/catalog", `/books/${book.id}`, "/profile", "/owner", "/owner/books/new", `/owner/books/${book.id}`, "/owner/dictionaries", "/owner/admins", "/admin/requests"];
  const guest = ["/login", "/register", "/recover", "/recover?token=x", "/no-such-page"];
  for (const lang of ["tg", "ru", "en"]) {
    await page.context().addCookies([{ name: "lang", value: lang, url: "http://localhost:3000" }]);
    await page.request.patch("/api/me", { headers: { origin: "http://localhost:3000" }, data: { lang } });
    for (const path of [...own, ...guest]) {
      await test.step(`${lang} ${path}`, async () => {
        await page.goto(path);
        await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
        await expect(page.locator("html")).toHaveAttribute("lang", lang);
        await expectNoSideScroll(page);
        expect(await page.locator("body").innerText()).not.toMatch(/\b(common|auth|owner|book|profile|main)\.[a-z]\w*/);
        // Nothing is cut off inside a button or a link of the menu.
        const cut = await page.locator("nav a, main button, main a").evaluateAll((all) => all.filter((element) => element.clientWidth > 0 && element.scrollWidth > element.clientWidth + 1).map((element) => element.textContent));
        expect(cut).toEqual([]);
      });
    }
  }
});
