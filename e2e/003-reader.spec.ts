import { expect, test, type Page } from "@playwright/test";
import { inEnglish, PASSWORD, signedIn } from "./helpers/account";
import { drawn, publishedBook, readyBook } from "./helpers/book";
import { sql } from "./helpers/db";
import { expectNoSideScroll } from "./helpers/walk";

const isPhone = (page: Page) => page.viewportSize()!.width <= 900;
const picture = (page: Page, n: number) => page.getByRole("img", { name: `Page ${n} of `, exact: false });
const stage = (page: Page) => page.locator("[data-stage]");
const place = (page: Page) => page.getByText(/^Page [\d–]+ of \d+$/);

/** The pages on the screen are loaded pictures, and nothing else is there. */
async function seePages(page: Page, ...pages: number[]) {
  await expect(stage(page).getByRole("img")).toHaveCount(pages.length);
  for (const n of pages) await expect.poll(() => picture(page, n).evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(1400);
}

/** Waits until the server has kept this place. */
const kept = (bookId: number, n: number) => expect.poll(async () => (await sql<{ page: number }>("select page from reading_positions where book_id = $1", [bookId]))[0]?.page).toBe(n);

/** Presses inside the stage at a part of its width. */
async function pointAt(page: Page, x: number) {
  const box = (await stage(page).boundingBox())!;
  return { x: box.x + box.width * x, y: box.y + box.height / 2 };
}
async function swipe(page: Page, from: number, to: number) {
  const [start, end] = [await pointAt(page, from), await pointAt(page, to)];
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(end.x, end.y, { steps: 4 });
  await page.mouse.up();
}

test("[003-AC1] shows two pages on a computer and one on a phone", async ({ page }) => {
  const book = await readyBook();
  await signedIn(page);
  await page.goto(`/books/${book.id}`);
  await page.getByRole("link", { name: "Read", exact: true }).click();
  await expect(page).toHaveURL(`/books/${book.id}/read`);
  await seePages(page, 1);
  await page.keyboard.press("ArrowRight");
  await seePages(page, ...(isPhone(page) ? [2] : [2, 3]));
  // The whole page fits without scrolling.
  const [box, sheet] = [(await stage(page).boundingBox())!, (await picture(page, 2).boundingBox())!];
  expect(sheet.height).toBeLessThanOrEqual(box.height + 1);
  expect(sheet.y).toBeGreaterThanOrEqual(box.y - 1);
  if (!isPhone(page)) expect((await picture(page, 3).boundingBox())!.x).toBeGreaterThan(sheet.x);
  // Nothing of later parts, and no way to take the file (Must NOT).
  await expect(page.getByText(/listen|translat|test|ask ai|download/i)).toHaveCount(0);
  await expect(page.locator('a[href$=".pdf"], a[download], [aria-label*="ownload"]')).toHaveCount(0);
  await expectNoSideScroll(page);
  // A large phone held sideways is still a phone.
  await page.setViewportSize({ width: 932, height: 430 });
  await seePages(page, 2);
});

test("[003-AC2] turns pages by swipe, edge and arrow keys", async ({ page }) => {
  const book = await readyBook();
  await signedIn(page);
  await page.goto(`/books/${book.id}/read`);
  await seePages(page, 1);
  const second = isPhone(page) ? [2] : [2, 3];
  const third = isPhone(page) ? [3] : [4, 5];

  await page.keyboard.press("ArrowRight");
  await seePages(page, ...second);
  await page.keyboard.press("ArrowLeft");
  await seePages(page, 1);
  await page.keyboard.press("ArrowLeft");
  await seePages(page, 1);

  await swipe(page, 0.8, 0.3);
  await seePages(page, ...second);
  await swipe(page, 0.8, 0.3);
  await seePages(page, ...third);
  await swipe(page, 0.3, 0.8);
  await seePages(page, ...second);

  const [left, middle, right] = [await pointAt(page, 0.05), await pointAt(page, 0.5), await pointAt(page, 0.95)];
  await page.mouse.click(right.x, right.y);
  await seePages(page, ...third);
  await page.mouse.click(middle.x, middle.y);
  await seePages(page, ...third);
  await page.mouse.click(left.x, left.y);
  await seePages(page, ...second);

  // The edge of the page itself, also where the page does not fill the screen.
  await page.keyboard.press("ArrowLeft");
  await seePages(page, 1);
  const cover = (await picture(page, 1).boundingBox())!;
  await page.mouse.click(cover.x + cover.width * 0.5, cover.y + cover.height / 2);
  await seePages(page, 1);
  await page.mouse.click(cover.x + cover.width * 0.95, cover.y + cover.height / 2);
  await seePages(page, ...second);
});

test("[003-AC2] turns pages by a finger", async ({ page, browserName, hasTouch }) => {
  test.skip(browserName !== "chromium" || !hasTouch, "a real touch can be made only in Chrome with a touch screen");
  const book = await readyBook();
  await signedIn(page);
  await page.goto(`/books/${book.id}/read`);
  await seePages(page, 1);
  const finger = await page.context().newCDPSession(page);
  const touch = async (from: number, to: number) => {
    const [start, end] = [await pointAt(page, from), await pointAt(page, to)];
    await finger.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [start] });
    for (let i = 1; i <= 5; i++) await finger.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: start.x + ((end.x - start.x) * i) / 5, y: start.y }] });
    await finger.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  };
  await touch(0.8, 0.2);
  await seePages(page, 2);
  await touch(0.2, 0.8);
  await seePages(page, 1);
});

test("[003-AC3] shows the chapter, the page number and the total", async ({ page }) => {
  const book = await readyBook();
  await signedIn(page);
  await page.goto(`/books/${book.id}/read`);
  await expect(place(page)).toHaveText("Page 1 of 8");
  await expect(page.getByRole("heading", { level: 1, name: book.title })).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(place(page)).toHaveText(isPhone(page) ? "Page 2 of 8" : "Page 2–3 of 8");
  await expect(page.locator("header").getByText("Боби якум")).toBeVisible();
  for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowRight");
  await expect(page.locator("header").getByText("Боби дуюм")).toBeVisible();
});

test("[003-AC4] opens a chosen chapter or page", async ({ page }) => {
  const book = await readyBook();
  await signedIn(page);
  await page.goto(`/books/${book.id}/read`);
  await page.getByLabel("Chapter").selectOption({ label: "Боби дуюм (5)" });
  await seePages(page, ...(isPhone(page) ? [5] : [4, 5]));
  await expect(page.locator("header").getByText("Боби дуюм")).toBeVisible();
  await page.getByLabel("Go to page").fill("8");
  await page.getByRole("button", { name: "Open", exact: true }).click();
  await seePages(page, 8);
  await page.getByLabel("Go to page").fill("3");
  await page.getByLabel("Go to page").press("Enter");
  await seePages(page, ...(isPhone(page) ? [3] : [2, 3]));
  // The arrow keys turn pages again at once.
  await page.keyboard.press("ArrowRight");
  await seePages(page, ...(isPhone(page) ? [4] : [4, 5]));
  for (let i = 0; i < 2; i++) await page.keyboard.press("ArrowRight");
  await expect(page.locator("header").getByText("Боби дуюм")).toBeVisible();
  // The chapter that is open leads to its own beginning.
  await page.getByLabel("Chapter").selectOption({ label: "Боби дуюм (5)" });
  await seePages(page, ...(isPhone(page) ? [5] : [4, 5]));
  await expect(page.locator("header").getByText("Боби дуюм")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await seePages(page, ...(isPhone(page) ? [6] : [6, 7]));
});

test("[003-AC5] stays in place for a missing page and says how many pages there are", async ({ page }) => {
  const book = await readyBook();
  await signedIn(page);
  await page.goto(`/books/${book.id}/read`);
  await seePages(page, 1);
  for (const wrong of ["9", "0", "abc"]) {
    await page.getByLabel("Go to page").fill(wrong);
    await page.getByLabel("Go to page").press("Enter");
    await expect(page.getByRole("alert").filter({ hasText: "The book has 8 pages" })).toBeVisible();
    await seePages(page, 1);
  }
  await expectNoSideScroll(page);
  await page.getByLabel("Go to page").fill("2");
  await expect(page.getByText("The book has 8 pages")).toHaveCount(0);
});

test("[003-AC6] enlarges a page and lets it be moved", async ({ page }) => {
  const book = await readyBook();
  await signedIn(page);
  await page.goto(`/books/${book.id}/read`);
  await seePages(page, 1);
  const before = (await picture(page, 1).boundingBox())!;
  await page.getByRole("button", { name: "Larger" }).click();
  await page.getByRole("button", { name: "Larger" }).click();
  await expect(page.getByText("200%")).toBeVisible();
  const after = (await picture(page, 1).boundingBox())!;
  expect(after.width / before.width).toBeCloseTo(2, 1);

  const scrolled = (side: "scrollLeft" | "scrollTop") => stage(page).evaluate((element, name) => element[name], side);
  // A page wider than the screen moves sideways too.
  if (isPhone(page)) {
    const at = await scrolled("scrollLeft");
    await swipe(page, 0.7, 0.3);
    await expect.poll(() => scrolled("scrollLeft")).toBeGreaterThan(at + 50);
  }
  // A finger may move it in every direction, and the pages can still be turned.
  expect(await stage(page).evaluate((element) => getComputedStyle(element).touchAction)).toBe("auto");
  expect((await page.getByRole("button", { name: "Next page" }).boundingBox())!.width).toBeGreaterThan(40);

  const start = await pointAt(page, 0.5);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x, start.y - 150, { steps: 4 });
  await page.mouse.up();
  await expect.poll(() => scrolled("scrollTop")).toBeGreaterThan(100);
  // Let go outside the page: it does not stick to the mouse.
  await page.mouse.down();
  await page.mouse.move(start.x, 2, { steps: 4 });
  await page.mouse.up();
  const rest = await scrolled("scrollTop");
  await page.mouse.move(start.x, start.y + 100, { steps: 4 });
  expect(await scrolled("scrollTop")).toBe(rest);
  // Moving an enlarged page does not turn it, and the site itself does not scroll sideways.
  await seePages(page, 1);
  await expectNoSideScroll(page);
  await page.keyboard.press("ArrowRight");
  await seePages(page, ...(isPhone(page) ? [2] : [2, 3]));
  await expect.poll(() => scrolled("scrollTop")).toBe(0);
  await page.getByRole("button", { name: "Smaller" }).click();
  await page.getByRole("button", { name: "Smaller" }).click();
  await expect(page.getByRole("button", { name: "Smaller" })).toBeDisabled();
});

test("[003-AC20] goes on from the same page on another device, and after Back", async ({ page, browser }) => {
  const book = await readyBook();
  const login = await signedIn(page);
  await page.goto(`/books/${book.id}/read`);
  await page.getByLabel("Go to page").fill("7");
  await page.getByLabel("Go to page").press("Enter");
  await kept(book.id, 7);

  const other = await browser.newPage({ baseURL: "http://localhost:3000", viewport: { width: 1280, height: 800 } });
  await inEnglish(other);
  await other.request.post("/api/auth/login", { headers: { origin: "http://localhost:3000" }, data: { login, password: PASSWORD } });
  // Two pages are shown here, but only looking at them does not move the place.
  const sent = other.waitForResponse((answer) => answer.url().endsWith("/position"));
  await other.goto(`/books/${book.id}/read`);
  await seePages(other, 6, 7);
  await sent;
  await kept(book.id, 7);
  await other.keyboard.press("ArrowLeft");
  await seePages(other, 4, 5);
  await kept(book.id, 4);
  await other.close();

  // The first device opens the later place, also when it comes back to the page with the button of the browser.
  await page.getByRole("link", { name: "To the page of the book" }).click();
  await expect(page).toHaveURL(`/books/${book.id}`);
  await page.goBack();
  await seePages(page, ...(isPhone(page) ? [4] : [4, 5]));
  await kept(book.id, 4);
});

test("[003-AC24] opens a new version on the same or the last page and says that the book was updated", async ({ page }) => {
  const book = await readyBook();
  await signedIn(page);
  await page.goto(`/books/${book.id}/read`);
  await page.getByLabel("Go to page").fill("8");
  await page.getByLabel("Go to page").press("Enter");
  await kept(book.id, 8);

  // The newer version is the file of a shorter book.
  const shorter = await readyBook({ pages: 5 });
  await sql("update book_versions set book_id = $1, n = 2, note = 'x' where book_id = $2", [book.id, shorter.id]);
  await sql("update books set current_version_id = (select id from book_versions where book_id = $1 and n = 2) where id = $1", [book.id]);
  // The open page notices it by itself on the first page that is not in its memory.
  await page.getByLabel("Go to page").fill("2");
  await page.getByLabel("Go to page").press("Enter");
  await expect(page.getByRole("status").filter({ hasText: "The book was updated" })).toBeVisible();
  await seePages(page, ...(isPhone(page) ? [2] : [2, 3]));
  await page.getByRole("button", { name: "Got it" }).click();
  // A page the new version does not have leads to its last one.
  await sql("update reading_positions set page = 8, version_id = (select min(id) from book_versions where book_id = $1) where book_id = $1", [book.id]);
  await page.goto("/catalog");
  await page.goto(`/books/${book.id}/read`);
  await expect(page.getByRole("status").filter({ hasText: "The book was updated" })).toBeVisible();
  await seePages(page, ...(isPhone(page) ? [5] : [4, 5]));
  await expectNoSideScroll(page);
  await page.getByRole("button", { name: "Got it" }).click();
  await expect(page.getByText("The book was updated")).toHaveCount(0);
});

test("[003-AC50] asks a guest to sign in and then opens the same book", async ({ page }) => {
  const book = await readyBook();
  const login = await signedIn(page);
  await page.context().clearCookies({ name: "sid" });
  await page.goto(`/books/${book.id}/read`);
  await expect(page).toHaveURL(/\/login\?next=/);
  await page.getByLabel("Phone or e-mail").fill(login);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(`/books/${book.id}/read`);
  await seePages(page, 1);
});

test("[003-AC51] refuses a book older than the reader and names the age and the opening day", async ({ page }) => {
  const book = await publishedBook({ age: "16" });
  const year = new Date().getFullYear() - 13;
  await signedIn(page, "reader", `${year}-05-14`);
  await page.goto(`/books/${book.id}/read`);
  await expect(page.getByRole("heading", { level: 1, name: "This book is for 16+" })).toBeVisible();
  await expect(page.getByText(`It opens for you on 14.05.${year + 16}.`)).toBeVisible();
  await expect(page.locator("[data-stage]")).toHaveCount(0);
  await expectNoSideScroll(page);
});

test("[003-AC22] lists started books, the last one first, with cover, page and Continue", async ({ page }) => {
  const [first, second, third] = [await readyBook({ paint: "0.1 0.3 0.6" }), await readyBook({ paint: "0.5 0.1 0.1" }), await readyBook({ pages: 4 })];
  await signedIn(page);
  for (const [book, n] of [[third!, 4], [first!, 3], [second!, 6]] as const) {
    await page.goto(`/books/${book.id}/read`);
    await page.getByLabel("Go to page").fill(String(n));
    await page.getByLabel("Go to page").press("Enter");
    await expect.poll(async () => (await sql<{ page: number }>("select page from reading_positions where book_id = $1", [book.id]))[0]?.page).toBe(n);
  }
  await page.goto("/catalog");
  const menu = page.getByRole("button", { name: "Menu" });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole("link", { name: "My books" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "My books" })).toBeVisible();
  const books = page.getByRole("main").getByRole("listitem");
  await expect(books).toHaveCount(3);
  await expect(books.nth(0)).toContainText(second!.title);
  await expect(books.nth(0)).toContainText("Page 6 of 8");
  await expect(books.nth(0)).toContainText("Боби дуюм");
  await expect(books.nth(1)).toContainText(first!.title);
  await expect(books.nth(2)).toContainText("Read to the end");
  await expect(page.getByText("Hello, Али! You are reading 2 books now.")).toBeVisible();
  for (const img of await books.getByRole("img").all()) await expect.poll(() => img.evaluate((one: HTMLImageElement) => one.naturalWidth)).toBeGreaterThan(0);
  await expectNoSideScroll(page);
  await books.nth(0).getByRole("link", { name: "Continue" }).click();
  await seePages(page, ...(isPhone(page) ? [6] : [6, 7]));
});

test("[003-AC23] offers the catalogue when nothing was started", async ({ page }) => {
  await signedIn(page);
  await page.goto("/my-books");
  await expect(page.getByRole("heading", { name: "You have not started a book yet" })).toBeVisible();
  await expectNoSideScroll(page);
  await page.getByRole("main").getByRole("link", { name: "To the catalogue" }).click();
  await expect(page).toHaveURL("/catalog");
  await page.context().clearCookies({ name: "sid" });
  await page.goto("/my-books");
  await expect(page).toHaveURL(/\/login\?next=%2Fmy-books/);
});

test("[003-AC52] says that a hidden started book is unavailable and keeps the place", async ({ page }) => {
  const book = await readyBook();
  await signedIn(page);
  await page.goto(`/books/${book.id}/read`);
  await page.getByLabel("Go to page").fill("6");
  await page.getByLabel("Go to page").press("Enter");
  await kept(book.id, 6);
  await sql("update books set status = 'hidden' where id = $1", [book.id]);

  await page.goto("/my-books");
  await expect(page.getByText("This book is not available now")).toBeVisible();
  await expect(page.getByText("You have read every book you started")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Continue" })).toHaveCount(0);
  await page.goto(`/books/${book.id}`);
  await expect(page.getByText("This book is not available now")).toBeVisible();
  await expect(page.getByRole("link", { name: "Read", exact: true })).toHaveCount(0);
  await page.goto(`/books/${book.id}/read`);
  await expect(page.getByRole("heading", { level: 1, name: "This book is not available now" })).toBeVisible();
  await expect(page.getByText("The page where you stopped is kept.")).toBeVisible();
  await expectNoSideScroll(page);

  // Hidden while the person is on another page: the button of the browser leads to the same words.
  await sql("update books set status = 'published' where id = $1", [book.id]);
  await page.goto(`/books/${book.id}/read`);
  await page.getByRole("link", { name: "To the page of the book" }).click();
  await expect(page).toHaveURL(`/books/${book.id}`);
  await sql("update books set status = 'hidden' where id = $1", [book.id]);
  await page.goBack();
  await expect(page.getByRole("heading", { level: 1, name: "This book is not available now" })).toBeVisible();

  await signedIn(page);
  await page.goto(`/books/${book.id}/read`);
  await expect(page.getByRole("heading", { name: "Book not found" })).toBeVisible();
  await sql("update books set status = 'published' where id = $1", [book.id]);
});

test("[003-AC90] says that a book or page failed to load and retries", async ({ page }) => {
  const book = await readyBook();
  await signedIn(page);
  await page.route("**/api/books/*/read", (route) => route.abort());
  await page.goto(`/books/${book.id}/read`);
  await expect(page.getByRole("heading", { name: "The book did not open" })).toBeVisible();
  await expect(page.getByRole("link", { name: "To the page of the book" })).toBeVisible();
  await expectNoSideScroll(page);
  await page.unroute("**/api/books/*/read");

  await page.route("**/api/books/*/pages/1?*", (route) => route.fulfill({ status: 500, json: { ok: false, error: { code: "internal" } } }));
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Page 1 did not open" })).toBeVisible();
  await expectNoSideScroll(page);
  await page.unroute("**/api/books/*/pages/1?*");
  await page.getByRole("button", { name: "Try again" }).click();
  await seePages(page, 1);

  // Without a connection the open page stays, and the next one opens by itself when the connection is back.
  await page.route("**/api/books/*/pages/8?*", (route) => route.abort());
  await page.getByLabel("Go to page").fill("8");
  await page.getByLabel("Go to page").press("Enter");
  await expect(page.getByRole("alert").filter({ hasText: "No connection. Page 8 will open by itself" })).toBeVisible();
  await page.unroute("**/api/books/*/pages/8?*");
  await seePages(page, 8);
});

test("[003-AC90] says that a page is still being prepared and opens it when it is ready", async ({ page }) => {
  const book = await readyBook({ pages: 5 });
  await sql("update book_pages set n = 99 where n = 1 and version_id = (select current_version_id from books where id = $1)", [book.id]);
  await signedIn(page);
  await page.goto(`/books/${book.id}/read`);
  await expect(page.getByText("Page 1 is still being prepared and will open by itself.")).toBeVisible();
  await sql("update book_pages set n = 1 where n = 99 and version_id = (select current_version_id from books where id = $1)", [book.id]);
  await seePages(page, 1);
  await drawn(book.id, 5);
});

test("[003-AC91] [003-AC92] shows all buttons in three languages, leaves the book as it is, and has no sideways scroll", async ({ page }) => {
  test.setTimeout(150_000);
  const long = "Ҷ".repeat(60);
  const book = await readyBook({ title: `${long} ${Date.now()}`, author: long });
  const words = {
    tg: ["Ба саҳифаи", "Кушодан", "Боб", "Китобҳои ман", "Давом додан", "Хондан"],
    ru: ["На страницу", "Открыть", "Глава", "Мои книги", "Продолжить", "Читать"],
    en: ["Go to page", "Open", "Chapter", "My books", "Continue", "Read"],
  };
  await signedIn(page);
  for (const lang of ["tg", "ru", "en"] as const) {
    await page.context().addCookies([{ name: "lang", value: lang, url: "http://localhost:3000" }]);
    await page.request.patch("/api/me", { headers: { origin: "http://localhost:3000" }, data: { lang } });
    const [goTo, open, chapter, mine, go, read] = words[lang];
    const fine = async () => {
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      await expectNoSideScroll(page);
      expect(await page.locator("body").innerText()).not.toMatch(/\b(common|reader|book)\.[a-z]\w*/);
    };
    await page.goto(`/books/${book.id}`);
    await expect(page.getByRole("link", { name: read, exact: true })).toBeVisible();
    await fine();
    await page.goto(`/books/${book.id}/read`);
    await expect(page.getByRole("textbox", { name: goTo!, exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: open, exact: true })).toBeVisible();
    await expect(page.getByRole("combobox", { name: chapter!, exact: true })).toBeVisible();
    await page.getByRole("textbox", { name: goTo!, exact: true }).fill("6");
    await page.getByRole("textbox", { name: goTo!, exact: true }).press("Enter");
    await expect(page.locator("header").getByText("Боби дуюм")).toBeVisible();
    await expect.poll(() => stage(page).getByRole("img").first().evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(1400);
    await fine();
    await kept(book.id, 6);
    await page.goto("/my-books");
    await expect(page.getByRole("heading", { level: 1, name: mine })).toBeVisible();
    await expect(page.getByRole("link", { name: go })).toBeVisible();
    await fine();
  }
});
