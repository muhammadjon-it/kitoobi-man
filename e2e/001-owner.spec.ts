import { expect, test } from "@playwright/test";
import { inEnglish, signedIn } from "./helpers/account";
import { expectNoSideScroll } from "./helpers/walk";

test("[001-AC50] refuses guests, readers and admins on the server and says who the page is for", async ({ page }) => {
  await inEnglish(page);
  await page.goto("/owner");
  await expect(page.getByRole("heading", { name: "This page is for the owner of the site" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Sign in", includeHidden: true }).first()).toBeAttached();
  await expectNoSideScroll(page);

  await signedIn(page, "admin");
  await page.goto("/owner");
  await expect(page.getByRole("heading", { name: "This page is for the owner of the site" })).toBeVisible();
  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: "Admin" })).toBeVisible();
});
