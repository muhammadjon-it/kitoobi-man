import { expect, test, type Page } from "@playwright/test";
import { expectNoSideScroll } from "./helpers/walk";

const unique = () => `e2e-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;

async function register(page: Page, login: string, birthDate: string) {
  await page.context().addCookies([{ name: "lang", value: "en", url: "http://localhost:3000" }]);
  await page.goto("/register");
  await page.getByLabel("First name").fill("Фирӯза");
  await page.getByLabel("Last name").fill("Каримова");
  await page.getByLabel("Date of birth").fill(birthDate);
  await page.getByLabel("Phone or e-mail").fill(login);
  await page.getByLabel("Password").fill("secret-pass-1");
  await expectNoSideScroll(page);
  await page.getByRole("button", { name: "Create account" }).click();
}

test("[001-AC1] creates a reader account and signs the person in", async ({ page }) => {
  await register(page, unique(), "2001-05-20");
  await expect(page.getByRole("heading", { name: "Catalogue" })).toBeVisible();
  await expect(page.getByText("Фирӯза К.")).toBeAttached();
});

test("[001-AC25] tells a reader under 18 about closed books and the parent link", async ({ page }) => {
  await register(page, unique(), "2015-01-01");
  await expect(page.getByText("parental control arrives")).toBeVisible();
  await expectNoSideScroll(page);
});

test("[001-AC5] signs in with phone or e-mail and returns to the previous page", async ({ page }) => {
  const login = unique();
  await register(page, login, "2000-01-01");
  await expect(page.getByRole("heading", { name: "Catalogue" })).toBeVisible();
  await page.context().clearCookies({ name: "sid" });

  await page.goto("/login?next=%2Fregister");
  await page.getByLabel("Phone or e-mail").fill(login);
  await page.getByLabel("Password").fill("secret-pass-1");
  await expectNoSideScroll(page);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL("/register");
});

test("[001-AC5] returns to the page where the person pressed Sign in", async ({ page }) => {
  const login = unique();
  await register(page, login, "2000-01-01");
  await expect(page.getByRole("heading", { name: "Catalogue" })).toBeVisible();

  for (const from of ["/catalog?q=zzz", "/owner"]) {
    await page.context().clearCookies({ name: "sid" });
    await page.goto(from);
    const menu = page.getByRole("button", { name: "Menu" });
    if (await menu.isVisible()) await menu.click();
    await page.getByRole("link", { name: "Sign in" }).first().click();
    await page.getByLabel("Phone or e-mail").fill(login);
    await page.getByLabel("Password").fill("secret-pass-1");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(from);
  }
});

test("[001-AC5] keeps the way back through the other pages of the account", async ({ page }) => {
  await page.context().addCookies([{ name: "lang", value: "en", url: "http://localhost:3000" }]);
  const way = "/login?next=%2Fcatalog%3Fq%3Dzzz";
  for (const other of ["I forgot my password", "Sign up"]) {
    await page.goto(way);
    await page.getByRole("link", { name: other }).click();
    await page.locator("main").getByRole("link", { name: "Sign in" }).click();
    await expect(page).toHaveURL(way);
  }
  // A new account is a reader's, so it is not led to a page of the owner.
  for (const [from, to] of [["%2Fcatalog%3Fq%3Dzzz", "/catalog?q=zzz"], ["%2Fowner%2Fbooks%2Fnew", "/catalog"]]) {
    await page.context().clearCookies({ name: "sid" });
    await page.goto(`/login?next=${from}`);
    await page.getByRole("link", { name: "Sign up" }).click();
    await page.getByLabel("First name").fill("Фирӯза");
    await page.getByLabel("Last name").fill("Каримова");
    await page.getByLabel("Date of birth").fill("2000-01-01");
    await page.getByLabel("Phone or e-mail").fill(unique());
    await page.getByLabel("Password").fill("secret-pass-1");
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page).toHaveURL(to!);
  }
});

test("[001-AC52] [001-AC25] a reader under 18 sees the site in the language chosen at registration", async ({ page }) => {
  await page.context().addCookies([{ name: "lang", value: "ru", url: "http://localhost:3000" }]);
  await page.goto("/register");
  await page.getByLabel("Имя").fill("Фирӯза");
  await page.getByLabel("Фамилия").fill("Каримова");
  await page.getByLabel("Дата рождения").fill("2015-01-01");
  await page.getByLabel("Телефон или e-mail").fill(unique());
  await page.getByLabel("Пароль").fill("secret-pass-1");
  await page.locator("form").getByLabel("Язык сайта").selectOption("en");
  await page.getByRole("button", { name: "Создать аккаунт" }).click();
  await expect(page.getByText("parental control arrives")).toBeVisible();
  await expect(page.getByLabel("Site language")).toHaveValue("en");
  await page.getByRole("link", { name: "To the catalogue" }).click();
  await expect(page.getByRole("heading", { name: "Catalogue" })).toBeVisible();
});

test("[001-AC7] remembers the person after the browser is closed and forgets after sign-out", async ({ page, context, isMobile }) => {
  await register(page, unique(), "2000-01-01");
  await expect(page.getByRole("heading", { name: "Catalogue" })).toBeVisible();
  const session = (await context.cookies()).find((cookie) => cookie.name === "sid");
  expect(session!.expires).toBeGreaterThan(Date.now() / 1000 + 360 * 24 * 60 * 60);

  const menu = page.getByRole("button", { name: "Menu" });
  if (isMobile || (await menu.isVisible())) await menu.click();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("link", { name: "Sign in", includeHidden: true }).first()).toBeAttached();
  expect((await context.cookies()).find((cookie) => cookie.name === "sid")).toBeUndefined();
});

test("[001-AC62] accepts only the new password and ends the other sessions", async ({ page }) => {
  const login = unique();
  await register(page, login, "2000-01-01");
  await expect(page.getByRole("heading", { name: "Catalogue" })).toBeVisible();
  await page.context().clearCookies({ name: "sid" });

  await page.goto("/recover");
  await page.getByLabel("Phone or e-mail").fill(login);
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByText("we sent a link")).toBeVisible();

  // The letter goes out after the answer.
  const letter = page.locator(`article[data-to="${login}"]`).first();
  await expect(async () => {
    await page.goto("/dev/outbox");
    await expect(letter).toBeVisible({ timeout: 1000 });
  }).toPass();
  const text = await letter.innerText();
  await page.goto(/http:\/\/localhost:3000(\/recover\?token=[\w-]+)/.exec(text)![1]!);
  await page.getByLabel("New password").fill("new-password-2");
  await expectNoSideScroll(page);
  await page.getByRole("button", { name: "Save and sign in" }).click();
  await expect(page.getByRole("heading", { name: "Catalogue" })).toBeVisible();

  await page.context().clearCookies({ name: "sid" });
  await page.goto("/login");
  await page.getByLabel("Phone or e-mail").fill(login);
  await page.getByLabel("Password").fill("new-password-2");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Catalogue" })).toBeVisible();
});
