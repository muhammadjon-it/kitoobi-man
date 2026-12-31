import { expect, test, type Page } from "@playwright/test";
import { inEnglish, signedIn } from "./helpers/account";
import { publishedBook } from "./helpers/book";
import { sql } from "./helpers/db";
import { expectNoSideScroll } from "./helpers/walk";

const LONG = "Ҷ".repeat(60);

/** Every screen of part 001 with the person who sees it. */
async function screens(page: Page) {
  const { id } = await publishedBook({ title: `${LONG} ${Date.now()}`, author: LONG, age: "16", category: "Textbook", subject: "Mathematics", grade: "4" });
  await sql("delete from birth_change_requests");
  const guest = async () => page.context().clearCookies({ name: "sid" });
  const child = () => signedIn(page, "reader", `${new Date().getFullYear() - 13}-01-01`);
  return [
    { as: guest, paths: ["/catalog", "/catalog?q=nothing-like-this", `/books/${id}`, "/books/999999", "/no-such-page", "/login", "/register", "/recover", "/recover?token=x", "/owner"] },
    { as: child, paths: ["/catalog", `/books/${id}`, "/profile", "/admin"] },
    {
      as: async () => {
        await signedIn(page, "owner");
        await page.request.post("/api/me/birth-date", { headers: { origin: "http://localhost:3000" }, data: { birthDate: "1999-01-01", reason: LONG } });
      },
      paths: ["/owner", "/owner/books/new", `/owner/books/${id}`, `/owner/books/${id}/edit`, "/owner/dictionaries", "/owner/admins", "/admin", "/admin/requests", "/profile"],
    },
  ];
}

test("[001-AC53] has no sideways scroll on any screen at 360 px and on a computer", async ({ page }) => {
  test.setTimeout(240_000);
  for (const { as, paths } of await screens(page)) {
    await as();
    for (const lang of ["tg", "ru", "en"]) {
      // The account's language wins over the cookie, so both are set.
      await page.context().addCookies([{ name: "lang", value: lang, url: "http://localhost:3000" }]);
      await page.request.patch("/api/me", { headers: { origin: "http://localhost:3000" }, data: { lang } });
      for (const path of paths) {
        await test.step(`${lang} ${path}`, async () => {
          await page.goto(path);
          await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
          await expectNoSideScroll(page);
          // [001-AC52] A missing text would show its key, such as "book.title".
          await expect(page.locator("html")).toHaveAttribute("lang", lang);
          expect(await page.locator("body").innerText()).not.toMatch(/\b(common|auth|owner|book|profile)\.[a-z]\w*/);
        });
      }
    }
  }
});

test("[001-AC52] shows the whole interface in the chosen language and remembers it", async ({ page }) => {
  await inEnglish(page);
  await page.goto("/login");
  await page.getByRole("button", { name: "РУ" }).click();
  await expect(page.getByRole("heading", { name: "Вход" })).toBeVisible();
  await page.goto("/register");
  await expect(page.getByRole("heading", { name: "Регистрация" })).toBeVisible();
  await page.getByRole("button", { name: "ТҶ" }).click();
  await expect(page.getByRole("heading", { name: "Сабти ном" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Сабти ном" })).toBeVisible();
});

test("[001-AC54] speaks the language of the browser on the first visit", async ({ browser }) => {
  for (const [locale, title] of [["ru-RU", "Каталог"], ["en-US", "Catalogue"], ["de-DE", "Каталог"]] as const) {
    const context = await browser.newContext({ locale, baseURL: "http://localhost:3000" });
    const page = await context.newPage();
    await page.goto("/catalog");
    await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", locale === "de-DE" ? "tg" : locale.slice(0, 2));
    await context.close();
  }
});
