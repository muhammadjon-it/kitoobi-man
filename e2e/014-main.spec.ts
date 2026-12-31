import { expect, test } from "@playwright/test";
import { inEnglish, PASSWORD, signedIn } from "./helpers/account";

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
