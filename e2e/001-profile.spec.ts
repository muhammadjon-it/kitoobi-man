import { expect, test } from "@playwright/test";
import { inEnglish, signedIn } from "./helpers/account";
import { publishedBook } from "./helpers/book";
import { sql } from "./helpers/db";
import { expectNoSideScroll } from "./helpers/walk";
import { chooseLanguage } from "./helpers/language";

const year = new Date().getFullYear();
const noRequests = () => sql("delete from birth_change_requests");

test("[001-AC72] lets the reader apply the allowed date once and reopens books by it", async ({ page, browser }) => {
  await noRequests();
  const book = await publishedBook({ age: "16" });
  await signedIn(page, "reader", `${year - 13}-01-01`);
  await page.goto("/profile");
  await expect(page.getByRole("heading", { name: "Али Раҳимов" })).toBeVisible();
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByText("Fill this in").first()).toBeVisible();
  await page.getByLabel("Right date").fill(`${year - 20}-01-01`);
  await page.getByLabel("Reason").fill("A mistake in the year");
  await expectNoSideScroll(page);
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByText("An admin will check it")).toBeVisible();

  const admin = await browser.newPage({ baseURL: "http://localhost:3000" });
  await signedIn(admin, "admin");
  await admin.goto("/admin");
  await expect(admin.getByText(`01.01.${year - 13} → 01.01.${year - 20}`)).toBeVisible();
  await expect(admin.getByText("A mistake in the year")).toBeVisible();
  await admin.getByRole("button", { name: "Allow" }).click();
  await expect(admin.getByText("There are no new requests")).toBeVisible();
  await admin.close();

  await page.reload();
  await page.getByRole("button", { name: "Set the new date" }).click();
  await expect(page.getByText(`01.01.${year - 20}`)).toBeVisible();
  await expect(page.getByRole("button", { name: "Set the new date" })).toHaveCount(0);
  await page.goto(`/books/${book.id}`);
  await expect(page.getByRole("link", { name: "Read", exact: true })).toBeVisible();
});

test("[001-AC73] shows the reader why the request was refused", async ({ page, browser }) => {
  await noRequests();
  await signedIn(page);
  await page.goto("/profile");
  await page.getByLabel("Right date").fill("1999-01-01");
  await page.getByLabel("Reason").fill("Typed wrong");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByText("An admin will check it")).toBeVisible();

  const admin = await browser.newPage({ baseURL: "http://localhost:3000", viewport: page.viewportSize() });
  await signedIn(admin, "admin");
  await admin.goto("/admin/requests");
  await admin.getByRole("button", { name: "Refuse" }).click();
  await admin.getByLabel("Reason of the refusal").fill("No document");
  await expectNoSideScroll(admin);
  await admin.getByRole("dialog").getByRole("button", { name: "Refuse" }).click();
  await expect(admin.getByText("There are no new requests")).toBeVisible();
  await admin.close();

  await page.reload();
  await expect(page.getByText("No document")).toBeVisible();
  await expect(page.getByLabel("Right date")).toBeVisible();
});

test("[001-AC75] tells the admin that there are no new requests", async ({ page }) => {
  await noRequests();
  await signedIn(page, "admin");
  await page.goto("/admin/requests");
  await expect(page.getByRole("heading", { name: "There are no new requests" })).toBeVisible();
  await expectNoSideScroll(page);
});

test("[001-AC7] sends a guest from the profile to sign-in and back", async ({ page }) => {
  await inEnglish(page);
  await page.goto("/profile");
  await expect(page).toHaveURL("/?next=%2Fprofile");
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("[001-AC52] keeps the language a signed-in reader chooses", async ({ page }) => {
  await signedIn(page);
  await page.goto("/profile");
  const menu = page.getByRole("button", { name: "Menu" });
  if (await menu.isVisible()) await menu.click();
  await chooseLanguage(page, "ru");
  await expect(page.getByRole("heading", { name: "Мои данные" })).toBeVisible();
  await page.context().clearCookies({ name: "lang" });
  await page.reload();
  await expect(page.getByRole("heading", { name: "Мои данные" })).toBeVisible();
});
