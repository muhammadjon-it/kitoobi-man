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
