import { expect, type Locator, type Page, test } from "@playwright/test";
import { inEnglish, PASSWORD, signedIn, signInHere as signIn, someone, uniqueEmail } from "./helpers/account";
import { emptyCatalogue, publishedBook, readyBook } from "./helpers/book";
import { sql } from "./helpers/db";
import { expectNoSideScroll } from "./helpers/walk";
import { holdScripts } from "./helpers/slow";

const isPhone = (page: Page) => page.viewportSize()!.width <= 900;
const window = (page: Page) => page.getByRole("dialog");
const textbook = (title: string, grade: string) => publishedBook({ title: `${title} ${Date.now()}`, category: "Textbook", subject: "Mathematics", grade });

/** The main page with its scripts ready: before that the links lead to the sign-in page (018-AC9). */
async function openMain(page: Page, address = "/"): Promise<void> {
  await inEnglish(page);
  await page.goto(address, { waitUntil: "networkidle" });
}
async function fillRegistration(page: Page, login: string, birthDate = "2000-01-01"): Promise<void> {
  await window(page).getByLabel("First name").fill("Фирӯза");
  await window(page).getByLabel("Last name").fill("Каримова");
  await window(page).getByLabel("Date of birth").fill(birthDate);
  await window(page).getByLabel("Phone or e-mail").fill(login);
  await window(page).getByLabel("Password", { exact: true }).fill(PASSWORD);
}
/** What the window will open, read from its link for a forgotten password, which keeps the same aim. */
async function expectAim(page: Page, aim: string): Promise<void> {
  await expect(window(page).getByRole("link", { name: "I forgot my password" })).toHaveAttribute("href", aim === "/" ? "/recover" : `/recover?next=${encodeURIComponent(aim)}`);
}
const close = (page: Page) => window(page).getByRole("button", { name: "Close" }).click();
/** On a phone the links of the header wait under the menu button. */
async function openMenu(page: Page): Promise<void> {
  const button = page.getByRole("button", { name: "Menu" });
  if ((await button.isVisible()) && (await button.getAttribute("aria-expanded")) === "false") await button.click();
}

test("[018-AC1] [014-AC3] opens the window from every way inside on the main page", async ({ page }) => {
  await emptyCatalogue();
  const books = [];
  for (const name of ["А", "Б", "В", "Г", "Д"]) books.push(await textbook(name, "4"));
  await openMain(page);
  const [first] = books;
  const header = page.getByRole("banner");
  const classes = page.getByRole("region", { name: "Choose your grade" });
  const ways: [Locator, string][] = [
    [header.getByRole("link", { name: "Catalogue" }), "/catalog"],
    [header.getByRole("link", { name: "Book market" }), "/market"],
    [header.getByRole("link", { name: "Clubs" }), "/clubs"],
    [page.getByRole("list", { name: "New books" }).getByRole("link", { name: first!.title }), `/books/${first!.id}`],
    [classes.getByRole("link", { name: "7", exact: true }), "/catalog?grade=7"],
    [classes.getByRole("link", { name: "4", exact: true }), "/catalog?grade=4"],
    [classes.getByRole("link").filter({ has: page.getByRole("heading", { name: first!.title }) }), `/books/${first!.id}`],
    [classes.getByRole("link", { name: "All books of grade 4" }), "/catalog?grade=4"],
    [page.getByRole("link", { name: "See the clubs" }), "/clubs"],
    [page.getByRole("contentinfo").getByRole("link", { name: "Catalogue" }), "/catalog"],
  ];
  for (const [way, aim] of ways) {
    if (aim === "/catalog" || aim === "/market" || aim === "/clubs") await openMenu(page);
    await way.click();
    await expect(window(page), aim).toBeVisible();
    await expect(page).toHaveURL("/");
    await expectAim(page, aim);
    if (aim.startsWith("/books/")) await expect(window(page).getByText(first!.title)).toBeVisible();
    await close(page);
    await expect(window(page)).toBeHidden();
  }

  const sent: string[] = [];
  page.on("request", (request) => sent.push(`${request.url()} ${request.postData() ?? ""}`));
  const question = page.getByRole("textbox", { name: "Your question" });
  await question.fill("unusualquestion");
  await page.getByRole("button", { name: "Ask", exact: true }).click();
  await expectAim(page, "/catalog");
  await close(page);
  await expect(question).toHaveValue("unusualquestion");
  expect(sent.filter((request) => request.includes("unusualquestion"))).toEqual([]);
});

test("[018-AC2] [014-AC2] searches after signing in", async ({ page }) => {
  const login = await someone(page);
  const { title } = await publishedBook({ title: `Ҷустуҷӯ ${Date.now()}` });
  await openMain(page);
  await page.getByRole("button", { name: "Find" }).click();
  await expectAim(page, "/catalog");
  await close(page);
  await page.getByRole("searchbox").fill(title);
  await page.getByRole("searchbox").press("Enter");
  await expect(window(page)).toBeVisible();
  await signIn(page, login);
  await expect(page).toHaveURL(/\/catalog\?q=/);
  await expect(page.getByRole("searchbox")).toHaveValue(title);
  await expect(page.getByRole("heading", { level: 3 })).toHaveText([title]);
});

test("[018-AC3] opens what the guest wanted after signing in and after registering", async ({ page }) => {
  await emptyCatalogue();
  const book = await textbook("Мақсад", "1");
  const login = await someone(page);
  const wanted = page.getByRole("region", { name: "Choose your grade" }).getByRole("heading", { name: book.title });
  const signOut = () => page.context().clearCookies({ name: "sid" });

  await openMain(page);
  await wanted.click();
  await signIn(page, login);
  await expect(page).toHaveURL(`/books/${book.id}`);
  await expect(page.getByRole("link", { name: "Read" })).toBeVisible();

  await signOut();
  await openMain(page);
  await page.getByRole("banner").getByRole("link", { name: "Sign in" }).click();
  await signIn(page, login);
  await expect(page).toHaveURL("/catalog");

  await signOut();
  await openMain(page);
  await wanted.click();
  await window(page).getByRole("tab", { name: "Sign up" }).click();
  await fillRegistration(page, uniqueEmail());
  await window(page).getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(`/books/${book.id}`);

  // A page for another role says so; a stranger's address is never opened.
  await signOut();
  await openMain(page, "/?next=%2Fowner");
  await signIn(page, login);
  await expect(page).toHaveURL("/owner");
  await expect(page.getByText("This page is for the owner of the site")).toBeVisible();
  await signOut();
  await openMain(page, "/?next=%2F%2Fevil.example%2Fcatalog");
  await expect(window(page)).toBeHidden();
});

test("[018-AC3] tells a new reader under 18 about closed books first", async ({ page }) => {
  for (const leave of ["link", "cross"] as const) {
    await page.context().clearCookies({ name: "sid" });
    await openMain(page, "/?next=%2Fcatalog%3Fgrade%3D3");
    await window(page).getByRole("tab", { name: "Sign up" }).click();
    await fillRegistration(page, uniqueEmail(), "2015-01-01");
    await window(page).getByRole("button", { name: "Create account" }).click();
    await expect(window(page).getByText("parental control arrives")).toBeVisible();
    if (leave === "cross") await close(page);
    else await window(page).getByRole("button", { name: "Go on" }).click();
    await expect(page).toHaveURL("/catalog?grade=3");
  }
});

test("[018-AC4] [014-AC11] switches between signing in and registering and keeps the aim", async ({ page }) => {
  await openMain(page);
  const tab = (name: string) => window(page).getByRole("tab", { name });
  await openMenu(page);
  await page.getByRole("banner").getByRole("link", { name: "Sign up" }).click();
  await expect(tab("Sign up")).toHaveAttribute("aria-selected", "true");
  await close(page);
  await page.getByRole("banner").getByRole("link", { name: "Sign in" }).click();
  await expect(tab("Sign in")).toHaveAttribute("aria-selected", "true");
  await expectAim(page, "/");
  await close(page);

  await page.getByRole("region", { name: "Choose your grade" }).getByRole("link", { name: "9", exact: true }).click();
  await tab("Sign up").click();
  await expect(window(page).getByLabel("First name")).toBeVisible();
  await tab("Sign in").click();
  await expect(window(page).getByLabel("First name")).toBeHidden();
  await expectAim(page, "/catalog?grade=9");
  await window(page).getByRole("link", { name: "I forgot my password" }).click();
  await expect(page).toHaveURL("/recover?next=%2Fcatalog%3Fgrade%3D9");
  // The letter brings the aim back (the server puts it into the link).
  const asked = page.waitForRequest("**/api/auth/recover");
  await page.getByLabel("Phone or e-mail").fill("nobody@example.com");
  await page.getByRole("button", { name: "Send" }).click();
  expect((await asked).postDataJSON()).toEqual({ login: "nobody@example.com", next: "/catalog?grade=9" });
  await page.goto("/", { waitUntil: "networkidle" });
  // The invitation at the end of the page leads to the same tab.
  await page.getByRole("main").getByRole("link", { name: "Sign up" }).last().click();
  await expect(tab("Sign up")).toHaveAttribute("aria-selected", "true");
});

test("[018-AC5] says what is wrong inside the window and keeps what was typed", async ({ page }) => {
  const login = await someone(page);
  await openMain(page, "/?next=%2Fcatalog");
  const alert = window(page).getByRole("alert");
  const name = window(page).getByLabel("Phone or e-mail");
  const password = window(page).getByLabel("Password", { exact: true });

  await page.route("**/api/auth/login", (route) => route.abort());
  await signIn(page, login);
  await expect(alert).toContainText("Not sent");
  await expect(name).toHaveValue(login);
  await page.unroute("**/api/auth/login");

  await signIn(page, login, "wrong-pass-1");
  await expect(alert).toContainText("Wrong phone, e-mail or password");
  await expect(name).toHaveValue(login);
  await expect(password).toHaveValue("");
  for (let n = 0; n < 9 && !(await alert.getByText("Too many mistakes").or(window(page).getByText("Too many mistakes")).isVisible()); n++) {
    const answer = page.waitForResponse("**/api/auth/login");
    await signIn(page, login, "wrong-pass-1");
    await answer;
    await expect(password).toHaveValue("");
  }
  await expect(alert).toContainText(/Too many mistakes\. Try again after \d\d:\d\d/);

  await window(page).getByRole("tab", { name: "Sign up" }).click();
  await fillRegistration(page, login, "");
  await window(page).getByRole("button", { name: "Create account" }).click();
  await expect(window(page).getByText("Fill this in")).toBeVisible();
  await window(page).getByLabel("Date of birth").fill("2000-01-01");
  await password.fill(PASSWORD);
  await window(page).getByRole("button", { name: "Create account" }).click();
  await expect(window(page).getByText("There is already an account")).toBeVisible();
  await expect(window(page).getByLabel("First name")).toHaveValue("Фирӯза");
  await expect(name).toHaveValue(login);
  // From here the person goes on to signing in, in the same window and with the same aim.
  await window(page).getByRole("button", { name: "Sign in" }).click();
  await expectAim(page, "/catalog");
});

test("[018-AC6] stays when it is opened again right after it was closed", async ({ page }) => {
  await openMain(page);
  await page.getByRole("button", { name: "Find" }).click();
  await expect(window(page)).toBeVisible();
  // Quicker than a hand: the browser tells about the first closing only after the second opening.
  await page.evaluate(async () => {
    document.querySelector<HTMLButtonElement>("dialog[open] header button")!.click();
    for (let i = 0; i < 20; i++) await Promise.resolve();
    document.querySelector<HTMLButtonElement>("form[role=search] button")!.click();
  });
  await page.waitForTimeout(300);
  await expect(window(page)).toBeVisible();
});

test("[018-AC6] closes with the cross, Escape and a press beside it", async ({ page }) => {
  await openMain(page);
  const way = page.getByRole("region", { name: "Choose your grade" }).getByRole("link", { name: "5", exact: true });
  await way.scrollIntoViewIfNeeded();
  const at = () => page.evaluate(() => scrollY);
  const place = await at();
  expect(place).toBeGreaterThan(0);
  const ways = [() => close(page), () => page.keyboard.press("Escape"), () => page.mouse.click(5, 5)];
  for (const leave of ways) {
    await way.click();
    await expect(window(page)).toBeVisible();
    await leave();
    await expect(window(page)).toBeHidden();
    await expect(page).toHaveURL("/");
    expect(Math.abs((await at()) - place)).toBeLessThan(5);
  }
  // A press that begins on the words of the window and ends beside it does not close it.
  await way.click();
  const box = (await window(page).boundingBox())!;
  await page.mouse.move(box.x + 40, box.y + 40);
  await page.mouse.down();
  await page.mouse.move(5, 5);
  await page.mouse.up();
  await expect(window(page)).toBeVisible();
});

test("[018-AC7] shows the window for a direct address and then that page", async ({ page }) => {
  test.setTimeout(120_000);
  const book = await publishedBook();
  const login = await someone(page);
  const addresses = ["/catalog", "/catalog?q=zzz&grade=3", `/books/${book.id}`, `/books/${book.id}/read`, "/my-books", "/profile", "/market", "/clubs", "/owner", "/owner/books/new", `/owner/books/${book.id}`, "/owner/dictionaries", "/owner/admins", "/admin", "/admin/requests"];
  // A guest does not learn whether there is such a book.
  for (const address of [...addresses, "/books/999999", "/books/999999/read", "/owner/books/999999"]) {
    await openMain(page, address);
    await expect(page, address).toHaveURL(`/?next=${encodeURIComponent(address)}`);
    await expect(page.getByRole("heading", { level: 1, name: "Find your book" })).toBeVisible();
    await expectAim(page, address);
  }
  await openMain(page, "/clubs");
  await signIn(page, login);
  await expect(page).toHaveURL("/clubs");
  await expect(page.getByRole("heading", { level: 1, name: "The clubs open soon" })).toBeVisible();
  // The address of the window leads a signed-in person straight on.
  await page.goto("/?next=%2Fprofile");
  await expect(page).toHaveURL("/profile");
  await page.context().clearCookies({ name: "sid" });
  await openMain(page, "/profile");
  await close(page);
  await expect(page).toHaveURL("/");
});

test("[018-AC9] leads to the sign-in page without scripts", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL: "http://localhost:3000", viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  await inEnglish(page);
  await page.goto("/");
  await page.getByRole("banner").getByRole("link", { name: "Catalogue" }).click();
  await expect(page).toHaveURL("/login?next=%2Fcatalog");
  await page.goto("/");
  await page.getByRole("banner").getByRole("link", { name: "Sign up" }).click();
  await expect(page).toHaveURL("/register");
  await page.goto("/");
  await page.getByRole("searchbox").fill("zzz");
  await page.getByRole("button", { name: "Find" }).click();
  await expect(page).toHaveURL(`/login?next=${encodeURIComponent("/catalog?q=zzz")}`);
  for (const address of ["/books/999999/read", "/my-books"]) {
    await page.goto(address).catch(() => {});
    await expect(page).toHaveURL(`/login?next=${encodeURIComponent(address)}`);
  }
  await context.close();
});

test("[018-AC9] keeps the aim of a direct address while the scripts are still on their way", async ({ page }) => {
  const login = await someone(page);
  const book = await publishedBook();
  await holdScripts(page);
  await page.goto(`/books/${book.id}`, { waitUntil: "commit" });
  await page.getByRole("banner").getByRole("link", { name: "Sign in" }).click({ noWaitAfter: true });
  await expect(page).toHaveURL(`/login?next=${encodeURIComponent(`/books/${book.id}`)}`);
  await page.unroute(/\/_next\/static\/.*\.js/, undefined);
  await page.reload();
  await page.getByLabel("Phone or e-mail").fill(login);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(`/books/${book.id}`);
});

test("[018-AC10] keeps the sign-in button and the search in place", async ({ page }) => {
  await openMain(page);
  const header = page.getByRole("banner");
  const box = async (locator: Locator) => (await locator.boundingBox())!;
  await expect(header.getByRole("link", { name: "Sign in" })).toBeVisible();
  const signUp = header.getByRole("link", { name: "Sign up" });
  await expect(signUp).toHaveCount(isPhone(page) ? 0 : 1);
  await openMenu(page);
  await expect(signUp).toBeVisible();

  const title = await box(page.getByRole("heading", { level: 1 }));
  const field = await box(page.getByRole("searchbox"));
  const find = await box(page.getByRole("button", { name: "Find" }));
  expect(field.y).toBeGreaterThan(title.y + title.height);
  if (isPhone(page)) {
    expect(find.y).toBeGreaterThanOrEqual(field.y + field.height);
    expect(Math.abs(find.width - field.width)).toBeLessThan(2);
    expect(find.width).toBeGreaterThan(page.viewportSize()!.width - 50);
  } else {
    expect(Math.abs(find.y + find.height / 2 - (field.y + field.height / 2))).toBeLessThan(2);
  }
});

test("[018-AC11] shows the bar on a phone but not while reading", async ({ page }) => {
  const book = await readyBook();
  await signedIn(page, "owner");
  const bar = page.getByRole("navigation", { name: "Main parts" });
  await page.goto("/catalog");
  if (!isPhone(page)) return expect(bar).toBeHidden();

  for (const [name, address] of [["My books", "/my-books"], ["Profile", "/profile"], ["Catalogue", "/catalog"]] as const) {
    await bar.getByRole("link", { name }).click();
    await expect(page).toHaveURL(address);
    await expect(bar.locator("[aria-current=page]")).toHaveText(name);
    const { y, height } = (await bar.boundingBox())!;
    expect(Math.round(y + height)).toBe(page.viewportSize()!.height);
  }
  // The end of the page is not under the bar.
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  const last = (await page.getByRole("main").getByRole("listitem").last().boundingBox())!;
  expect(last.y + last.height).toBeLessThanOrEqual((await bar.boundingBox())!.y);

  await page.getByRole("button", { name: "Menu" }).click();
  const menu = page.getByRole("complementary");
  await expect(menu.getByRole("link")).toHaveText(["Books", "Categories", "Admins"]);
  await expect(menu.getByRole("combobox", { name: "Site language" })).toBeVisible();
  await expect(menu.getByRole("button", { name: "Sign out" })).toBeVisible();

  await page.goto(`/books/${book.id}`);
  await expect(bar.locator("[aria-current=page]")).toHaveText("Catalogue");
  await page.goto(`/books/${book.id}/read`);
  await expect(page.getByRole("button", { name: "Next page" })).toBeVisible();
  await expect(bar).toHaveCount(0);
});

test("[018-AC12] offers to go on with the last book", async ({ page }) => {
  const [older, latest] = [await readyBook(), await readyBook({ title: `Охирин ${Date.now()}` })];
  await signedIn(page);
  const card = page.getByRole("region", { name: "Go on reading" });
  await page.goto("/catalog");
  await expect(page.getByRole("heading", { level: 3 }).first()).toBeVisible();
  await expect(card).toHaveCount(0);

  const read = async (book: { id: number }, n: number) => {
    const { version } = (await (await page.request.get(`/api/books/${book.id}/read`)).json()).data;
    const answer = await page.request.put(`/api/books/${book.id}/position`, { headers: { origin: "http://localhost:3000" }, data: { version, page: n, through: n } });
    expect(answer.ok()).toBe(true);
  };
  await read(older, 2);
  await read(latest, 3);
  await page.goto("/catalog");
  await expect(card.getByRole("heading", { name: latest.title })).toBeVisible();
  await expect(card.getByText("Page 3 of 8")).toBeVisible();

  // A search or a filter wants the list, not the card.
  await page.getByRole("searchbox").fill("Охирин");
  await expect(card).toHaveCount(0);
  await page.getByRole("searchbox").fill("");
  await expect(card).toBeVisible();
  await page.goto("/catalog?grade=3");
  await expect(page.getByRole("searchbox")).toBeVisible();
  await expect(card).toHaveCount(0);

  // A book read to the end or hidden gives its place to the one before it.
  await read(latest, 8);
  await page.goto("/catalog");
  await expect(card.getByRole("heading", { name: older.title })).toBeVisible();
  await card.getByRole("link", { name: "Continue" }).click();
  await expect(page).toHaveURL(`/books/${older.id}/read`);
  await sql("update books set status = 'hidden' where id = $1", [older.id]);
  await page.goto("/catalog");
  await expect(page.getByRole("searchbox")).toBeVisible();
  await expect(card).toHaveCount(0);

  await sql("update books set status = 'published' where id = $1", [older.id]);
  await sql("alter table reading_positions rename to reading_positions_away");
  try {
    await page.goto("/catalog");
    await expect(page.getByRole("heading", { level: 3 }).first()).toBeVisible();
    await expect(card).toHaveCount(0);
  } finally {
    await sql("alter table reading_positions_away rename to reading_positions");
  }
});

test('[018-AC13] chooses a class from the row and the rest under "Filter"', async ({ page }) => {
  await emptyCatalogue();
  const third = await textbook("Сеюм", "3");
  const last = await textbook("Ёздаҳум", "11");
  for (let n = 0; n < 4; n++) await publishedBook({ title: `Қисса ${n} ${Date.now()}`, age: "12" });
  await signedIn(page);
  await page.goto("/catalog", { waitUntil: "networkidle" });
  const titles = page.getByRole("heading", { level: 3 });
  const classes = page.getByRole("group", { name: "Grade" });
  await expect(titles).toHaveCount(6);
  await expect(classes.getByRole("button")).toHaveText(["All", ...Array.from({ length: 11 }, (_, i) => String(i + 1))]);

  // All classes stand in one row, and the books in rows of five or two.
  const lines = async (all: Locator) => new Set(await all.evaluateAll((each) => each.map((element) => Math.round(element.getBoundingClientRect().top)))).size;
  expect(await lines(classes.getByRole("button"))).toBe(1);
  const tops = await page.getByRole("main").getByRole("listitem").evaluateAll((each) => each.map((element) => Math.round(element.getBoundingClientRect().top)));
  expect(tops.filter((top) => top === tops[0])).toHaveLength(isPhone(page) ? 2 : 5);

  await classes.getByRole("button", { name: "11", exact: true }).click();
  await expect(titles).toHaveText([last.title]);
  await expect(page).toHaveURL("/catalog?grade=11");
  await page.reload({ waitUntil: "networkidle" });
  await expect(classes.getByRole("button", { name: "11", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(classes.getByRole("button", { name: "11", exact: true })).toBeInViewport({ ratio: 1 });
  await expectNoSideScroll(page);
  await classes.getByRole("button", { name: "3", exact: true }).click();
  await expect(titles).toHaveText([third.title]);
  await classes.getByRole("button", { name: "All" }).click();
  await expect(titles).toHaveCount(6);

  const filter = page.getByRole("button", { name: /^Filter/ });
  const age = page.getByLabel("Age", { exact: true });
  if (isPhone(page)) {
    await expect(age).toBeHidden();
    await expect(filter).toHaveText("Filter");
    await filter.click();
    await expect(filter).toHaveAttribute("aria-expanded", "true");
  } else {
    await expect(filter).toBeHidden();
  }
  await age.selectOption("12");
  await page.getByRole("group", { name: "Category" }).getByRole("button", { name: "Literature" }).click();
  await expect(titles).toHaveCount(4);
  if (isPhone(page)) {
    await expect(filter).toHaveAccessibleName("Filter, chosen: 2");
    await expect(filter).toHaveText(/2$/);
    await filter.click();
    await expect(age).toBeHidden();
    await expect(titles).toHaveCount(4);
  }
});

test("[018-AC14] speaks three languages and stays inside the screen", async ({ page }) => {
  test.setTimeout(120_000);
  const long = "Ҷ".repeat(60);
  await emptyCatalogue();
  for (let n = 0; n < 5; n++) await publishedBook({ title: `${long} ${n} ${Date.now()}`, category: "Textbook", subject: "Mathematics", grade: "1" });
  const reading = await readyBook({ title: `${long} ${Date.now()}` });
  const login = await signedIn(page);
  const { version } = (await (await page.request.get(`/api/books/${reading.id}/read`)).json()).data;
  await page.request.put(`/api/books/${reading.id}/position`, { headers: { origin: "http://localhost:3000" }, data: { version, page: 3, through: 3 } });
  const check = async () => {
    await expectNoSideScroll(page);
    expect(await page.locator("body").innerText()).not.toMatch(/\b(common|book|main|auth|reader)\.[a-z]\w*/);
    const low = await page.locator("button:visible, dialog a:visible:not([data-link]), nav a:visible, header a:visible, main [role=group] a:visible, main a[class*=button-module]:visible, select:visible").evaluateAll((all) => all.filter((one) => one.getBoundingClientRect().height < 43.9).map((one) => one.outerHTML.slice(0, 120)));
    expect(low).toEqual([]);
  };
  const inWindow = async () => {
    const wide = await window(page).evaluate((box) => [box.scrollWidth - box.clientWidth, box.getBoundingClientRect().right - innerWidth, box.getBoundingClientRect().bottom - innerHeight]);
    for (const over of wide) expect(over).toBeLessThanOrEqual(0.5);
  };
  const seen: string[] = [];
  for (const lang of ["tg", "ru", "en"]) {
    await page.context().clearCookies({ name: "sid" });
    await page.context().addCookies([{ name: "lang", value: lang, url: "http://localhost:3000" }]);
    await page.goto("/", { waitUntil: "networkidle" });
    await page.locator("#grades").locator("xpath=..").getByRole("heading", { level: 3 }).first().click();
    await expect(window(page)).toBeVisible();
    for (const tab of await window(page).getByRole("tab").all()) {
      await tab.click();
      await check();
      await inWindow();
      seen.push(`${lang} ${await window(page).innerText()}`);
    }
    await page.request.post("/api/auth/login", { headers: { origin: "http://localhost:3000" }, data: { login, password: PASSWORD } });
    await page.request.patch("/api/me", { headers: { origin: "http://localhost:3000" }, data: { lang } });
    await page.goto("/catalog", { waitUntil: "networkidle" });
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await expect(page.getByRole("region")).toBeVisible();
    if (isPhone(page)) await page.locator("search button[aria-expanded]").click();
    await check();
    seen.push(await page.getByRole("region").innerText());
  }
  expect(new Set(seen).size).toBe(seen.length);
});
