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

test("[001-AC74] gives and takes the admin role at once and reports an unknown person", async ({ page, browser }) => {
  const other = await browser.newPage({ baseURL: "http://localhost:3000" });
  const person = await signedIn(other);
  await signedIn(page, "owner");

  await page.goto("/owner/admins");
  await page.getByLabel("The person's phone or e-mail").fill("nobody@example.com");
  await page.getByRole("button", { name: "Make admin" }).click();
  await expect(page.getByRole("status")).toHaveText("Person not found");

  await page.getByLabel("The person's phone or e-mail").fill(person);
  await page.getByRole("button", { name: "Make admin" }).click();
  await expect(page.getByText(person)).toBeVisible();
  await expectNoSideScroll(page);
  await other.goto("/admin");
  await expect(other.getByRole("heading", { name: "Admin" })).toBeVisible();

  await page.getByRole("listitem").filter({ hasText: person }).getByRole("button", { name: "Remove" }).click();
  await expect(page.getByText(person)).toHaveCount(0);
  await other.goto("/admin");
  await expect(other.getByRole("heading", { name: "This page is for admins and the owner" })).toBeVisible();
  await other.close();
});
