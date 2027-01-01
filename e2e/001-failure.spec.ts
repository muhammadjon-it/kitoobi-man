import { expect, test, type Page } from "@playwright/test";
import { inEnglish, signedIn } from "./helpers/account";
import { publishedBook } from "./helpers/book";
import { sql } from "./helpers/db";
import { expectNoSideScroll } from "./helpers/walk";

const failed = (page: Page) => page.getByRole("alert").filter({ hasText: "Not sent" });

/** Presses the button without a connection, sees the message, and sends again with "Try again". */
async function failsThenRetries(page: Page, button: string, kept: () => Promise<void>, before: () => Promise<void> = async () => {}) {
  let sent = 0;
  await page.route("**/api/**", (route) => (route.request().method() === "GET" ? route.continue() : route.abort()));
  await page.getByRole("button", { name: button, exact: true }).first().click();
  await expect(failed(page)).toBeVisible();
  await kept();
  await expectNoSideScroll(page);
  await page.unroute("**/api/**");
  await page.route("**/api/**", (route) => {
    if (route.request().method() !== "GET") sent++;
    return route.continue();
  });
  await before();
  await failed(page).getByRole("button", { name: "Try again" }).click();
  await expect(failed(page)).toHaveCount(0);
  expect(sent).toBeGreaterThan(0);
  await page.unroute("**/api/**");
}

test("[001-AC15] keeps the typed values and offers a retry on the forms of a guest", async ({ page }) => {
  // "Try again" without the password sends nothing and leads to its field.
  const typeAgain = async () => {
    await failed(page).getByRole("button", { name: "Try again" }).click();
    await expect(page.getByLabel("Password")).toBeFocused();
    await page.keyboard.type("secret-pass-1");
  };
  await inEnglish(page);
  await page.goto("/register");
  await page.getByLabel("First name").fill("Фирӯза");
  await page.getByLabel("Phone or e-mail").fill("90 123");
  await page.getByLabel("Password").fill("secret-pass-1");
  await failsThenRetries(page, "Create account", async () => {
    await expect(page.getByLabel("First name")).toHaveValue("Фирӯза");
    await expect(page.getByLabel("Phone or e-mail")).toHaveValue("90 123");
    await expect(page.getByLabel("Password")).toHaveValue("");
  }, typeAgain);

  await page.goto("/login");
  await page.getByLabel("Phone or e-mail").fill("nobody@example.com");
  await page.getByLabel("Password").fill("secret-pass-1");
  await failsThenRetries(page, "Sign in", async () => {
    await expect(page.getByLabel("Phone or e-mail")).toHaveValue("nobody@example.com");
    await expect(page.getByLabel("Password")).toHaveValue("");
  }, typeAgain);

  await page.goto("/recover");
  await page.getByLabel("Phone or e-mail").fill("nobody@example.com");
  await failsThenRetries(page, "Send", () => expect(page.getByLabel("Phone or e-mail")).toHaveValue("nobody@example.com"));
});

test("[001-AC15] keeps the typed values and offers a retry on the forms of the owner and the reader", async ({ page }) => {
  test.setTimeout(120_000);
  const { id, title } = await publishedBook();
  await signedIn(page, "owner");

  await page.goto("/owner/books/new");
  await page.getByLabel("Title").fill("Номи китоб");
  await failsThenRetries(page, "Save as draft", () => expect(page.getByLabel("Title")).toHaveValue("Номи китоб"));

  await page.goto(`/owner/books/${id}`);
  await page.getByLabel("Title", { exact: true }).fill(`${title} 2`);
  await failsThenRetries(page, "Save the data", () => expect(page.getByLabel("Title", { exact: true })).toHaveValue(`${title} 2`));
  await expect(page.getByText("The data is saved")).toBeVisible();
  await page.getByLabel("Title of chapter 1").fill("Боби нав");
  await failsThenRetries(page, "Save the chapters", () => expect(page.getByLabel("Title of chapter 1")).toHaveValue("Боби нав"));
  await failsThenRetries(page, "Hide", async () => {});
  await page.getByLabel("What has changed").fill("Ислоҳ");
  await failsThenRetries(page, "Add version", () => expect(page.getByLabel("What has changed")).toHaveValue("Ислоҳ"));

  await page.goto("/owner/admins");
  await page.getByRole("button", { name: "New admin" }).click();
  await page.getByLabel("The person's phone or e-mail").fill("nobody@example.com");
  await failsThenRetries(page, "Make admin", () => expect(page.getByLabel("The person's phone or e-mail")).toHaveValue("nobody@example.com"));

  await page.goto("/owner/dictionaries");
  await page.getByLabel("Name in Tajik").first().fill("Нав");
  await failsThenRetries(page, "Add", () => expect(page.getByLabel("Name in Tajik").first()).toHaveValue("Нав"));

  await page.goto("/profile");
  await page.getByLabel("Reason").fill("Хато");
  await failsThenRetries(page, "Send", () => expect(page.getByLabel("Reason")).toHaveValue("Хато"));
});

test("[001-AC15] shows a clear failure with retry on every page", async ({ page }) => {
  const { id, title } = await publishedBook();
  await signedIn(page, "owner");
  // Without this table no page that shows books or their categories can load.
  const broken = async (path: string, heading: string) => {
    await sql("alter table categories rename to categories_away");
    try {
      await page.goto(path);
      await expect(page.getByRole("heading", { name: "The page did not load" })).toBeVisible();
      await expectNoSideScroll(page);
    } finally {
      await sql("alter table categories_away rename to categories");
    }
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
  };
  await broken("/catalog", "Catalogue");
  await broken(`/books/${id}`, title);
  await broken("/owner/books/new", "New book");
  await broken("/owner/dictionaries", "Categories");
});

test.describe("without a connection", () => {
  test.use({ serviceWorkers: "allow" });

  test("[001-AC15] says that there is no connection when a page is opened, and opens it on retry", async ({ page, context }) => {
    await inEnglish(page);
    await page.goto("/");
    await page.evaluate(async () => void (await navigator.serviceWorker.ready));
    await page.reload();
    await context.setOffline(true);
    await page.goto("/login");
    await expect(page.getByRole("heading", { name: "The page did not load" })).toBeVisible();
    await expectNoSideScroll(page);
    await context.setOffline(false);
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
    await expect(page).toHaveURL("/login");
  });
});
