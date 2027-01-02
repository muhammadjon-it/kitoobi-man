import { expect, type Page, test } from "@playwright/test";
import { inEnglish, signedIn, signInHere, someone } from "./helpers/account";
import { emptyCatalogue, publishedBook } from "./helpers/book";
import { chooseLanguage, languageList } from "./helpers/language";
import { expectNoSideScroll } from "./helpers/walk";

const part = (page: Page, name: string) => page.getByRole("region", { name });

/** Clicks until the page answers: a click before the scripts arrive does nothing. */
async function openMain(page: Page): Promise<void> {
  await inEnglish(page);
  await page.goto("/", { waitUntil: "networkidle" });
}

test("[017-AC1] shows every section of the design in its order", async ({ page }) => {
  await page.context().addCookies([{ name: "lang", value: "tg", url: "http://localhost:3000" }]);
  await page.goto("/");
  const titles = (await page.locator("main").locator("h1, h2").allInnerTexts()).map((text) => text.replace(/\s+/g, " ").trim());
  expect(titles).toEqual([
    "Китоби худро ёбед",
    "Аз ҳамон саҳифа давом диҳед",
    "Синфатонро интихоб кунед",
    "Аз устоди AI худи ҳозир пурсед",
    "Китоб кай хондашуда аст?",
    "Аз 10 савол 6-тоаш кофист",
    "«Чаро шоҳзода гули худро аз ҳама беҳтар медонад?»",
    "Ҳар китоб барои синни худ",
    "Волидон ҳам дар ҷараёнанд",
    "Хондан ройгон аст",
    "Саволҳо",
    "Китоби аввалатонро имрӯз ёбед",
  ]);
  await expect(page.getByText("Саволи клуб")).toBeVisible();
  // Pictures below the first screen load only when they come near.
  for (const picture of await page.locator("main img").all()) {
    if (!(await picture.isVisible())) continue;
    await picture.scrollIntoViewIfNeeded();
    await expect.poll(() => picture.evaluate((img) => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  }
  // Going to a cover beyond the edge must not move the page sideways under the title.
  for (const title of ["Китоби худро", "Китоби аввалатонро"]) expect((await page.getByRole("heading", { name: title }).boundingBox())!.x).toBeGreaterThan(0);
});

test("[017-AC2] names readers only under sample covers and says it is an example", async ({ page }) => {
  await emptyCatalogue();
  await openMain(page);
  const shelf = page.getByRole("figure", { name: "Sample covers and names" });
  await expect(shelf.getByText("Фирӯза К.")).toBeVisible();
  await expect(shelf.getByText("Sample covers and names")).toBeVisible();
  for (let n = 0; n < 5; n++) await publishedBook({ title: `Раф ${n} ${Date.now()}` });
  await page.reload();
  await expect(page.getByRole("list", { name: "New books" }).getByRole("link")).toHaveCount(5);
  await expect(page.getByText("Фирӯза К.")).toHaveCount(0);
});

test("[017-AC3] shows five sample books of class 1 while the site has no books", async ({ page }) => {
  await emptyCatalogue();
  await openMain(page);
  const classes = part(page, "Choose your grade");
  await expect(classes.getByText("These books are only an example.")).toBeVisible();
  await expect(classes.locator("h3")).toHaveCount(5);
  // The classes and "All books" lead on, the samples do not.
  await expect(classes.getByRole("link")).toHaveCount(12);
  await publishedBook();
  await page.reload();
  await expect(classes.getByText("Books of this grade are being added")).toBeVisible();
  await expect(classes.locator("h3")).toHaveCount(0);
});

test("[017-AC4] counts the answers of a test", async ({ page }) => {
  await openMain(page);
  const squares = part(page, "6 out of 10 is enough");
  const less = squares.getByRole("button", { name: "Fewer" });
  const more = squares.getByRole("button", { name: "More" });
  await expect(squares.getByText("70%, you get 70 points")).toBeVisible();
  await less.click();
  await expect(squares.getByText("Right answers: 6. Passed")).toBeVisible();
  await less.click();
  await expect(squares.getByText("Right answers: 5. Not passed yet")).toBeVisible();
  await expect(squares.getByText("50%, you need 60% to pass")).toBeVisible();
  for (let n = 0; n < 6; n++) await less.click({ force: true });
  await expect(squares.getByText("Right answers: 0.")).toBeVisible();
  for (let n = 0; n < 11; n++) await more.click({ force: true });
  await expect(squares.getByText("Right answers: 10. Passed")).toBeVisible();
  await expect(squares.getByText("100%, you get 100 points")).toBeVisible();
});

test("[017-AC5] locks the books above the chosen age", async ({ page }) => {
  await openMain(page);
  const ages = part(page, "Every book has its age");
  for (const [age, locked] of [["7", 2], ["10", 2], ["12", 1], ["16", 0]] as const) {
    await ages.getByRole("button", { name: age, exact: true }).click();
    await expect(ages.getByText(/\d+\+, closed for now/)).toHaveCount(locked);
  }
});

test("[017-AC6] keeps the question and says that AI opens soon", async ({ page }) => {
  await openMain(page);
  const ask = part(page, "Ask the AI teacher right now");
  const field = ask.getByRole("textbox", { name: "Your question" });
  const send = ask.getByRole("button", { name: "Ask" });
  await send.click();
  await expect(field).toBeFocused();
  await expect(ask.getByRole("status")).toBeEmpty();
  const sent: string[] = [];
  page.on("request", (request) => sent.push(`${request.url()} ${request.postData() ?? ""}`));
  await field.fill("unusualquestion");
  await send.click();
  await expect(ask.getByRole("status")).toContainText("The AI teacher opens soon");
  await expect(field).toHaveValue("unusualquestion");
  expect(sent.filter((request) => request.includes("unusualquestion"))).toEqual([]);
  // Since part 018 the window for signing in opens too.
  await page.getByRole("dialog").getByRole("button", { name: "Close" }).click();
  await ask.getByRole("link", { name: "Sign up" }).click();
  await expect(page.getByRole("dialog").getByRole("tab", { name: "Sign up" })).toHaveAttribute("aria-selected", "true");
});

test("[017-AC7] opens and closes an answer without scripts", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL: "http://localhost:3000" });
  const page = await context.newPage();
  await inEnglish(page);
  await page.goto("/");
  const answer = page.getByText("You transfer the money to a card");
  await expect(answer).toBeHidden();
  await page.getByText("How is a paid book opened?").click();
  await expect(answer).toBeVisible();
  await page.getByText("How is a paid book opened?").click();
  await expect(answer).toBeHidden();
  await context.close();
});

test("[017-AC8] says that the market and the clubs open soon", async ({ page }) => {
  const login = await someone(page);
  await openMain(page);
  await page.getByRole("link", { name: "See the clubs" }).click();
  await signInHere(page, login);
  await expect(page).toHaveURL("/clubs");
  await expect(page.getByRole("heading", { level: 1, name: "The clubs open soon" })).toBeVisible();
  await page.goto("/market");
  await expect(page.getByRole("heading", { level: 1, name: "The book market opens soon" })).toBeVisible();
  await page.getByRole("main").getByRole("link", { name: "To the catalogue" }).click();
  await expect(page).toHaveURL("/catalog");
});

test("[017-AC9] marks every section whose function does not work yet", async ({ page }) => {
  await openMain(page);
  await expect(part(page, "Go on from the same page").getByText("Coming soon", { exact: true })).toHaveCount(0);
  for (const name of ["Ask the AI teacher right now", "When is a book finished?", "6 out of 10 is enough", "Why does the prince think", "Parents are in the picture", "Reading is free"]) {
    await expect(part(page, name).getByText("Coming soon", { exact: true })).toBeVisible();
  }
});

test("[017-AC10] speaks three languages and has no sideways scroll", async ({ page }) => {
  await emptyCatalogue();
  const seen: string[] = [];
  for (const lang of ["tg", "ru", "en"]) {
    await page.context().addCookies([{ name: "lang", value: lang, url: "http://localhost:3000" }]);
    for (const address of ["/", "/market", "/clubs"]) {
      // The market and the clubs are for people who are signed in (018).
      await page.context().clearCookies({ name: "sid" });
      if (address !== "/") {
        await signedIn(page);
        await page.request.patch("/api/me", { headers: { origin: "http://localhost:3000" }, data: { lang } });
        await page.context().addCookies([{ name: "lang", value: lang, url: "http://localhost:3000" }]);
      }
      await page.goto(address);
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      expect(await page.locator("body").innerText()).not.toMatch(/\b(common|book|main)\.[a-z]\w*/);
      await expectNoSideScroll(page);
    }
    await page.context().clearCookies({ name: "sid" });
    await page.goto("/");
    seen.push(...(await page.locator("main h2").allInnerTexts()));
  }
  expect(new Set(seen).size).toBe(seen.length);
});

test("[017-AC10] changes the language softly and never leaves the page without words", async ({ page }) => {
  await openMain(page);
  const menu = page.getByRole("button", { name: "Menu" });
  if (await menu.isVisible()) await menu.click();
  const title = page.getByRole("heading", { level: 1 });
  // The answer is held back: the old words must stay readable meanwhile.
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/?_rsc=*", async (route) => {
    await held;
    await route.continue();
  });
  await chooseLanguage(page, "ru");
  await expect(languageList(page)).toHaveValue("ru");
  await expect(title).toHaveText(/Find your\s+book/);
  await expect(title).toHaveCSS("color", "rgb(255, 255, 255)");
  release();
  await expect(title).toHaveText(/Найдите\s+свою книгу/);
  await expect(title).toHaveCSS("color", "rgb(255, 255, 255)");
});
