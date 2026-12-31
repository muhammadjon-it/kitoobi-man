import { expect, test, type Page } from "@playwright/test";
import { inEnglish, signedIn, uniqueEmail } from "./helpers/account";

const isPhone = (page: Page) => page.viewportSize()!.width < 900;

/** Every picture that takes a place on the page has arrived. */
const allLoaded = (page: Page) => page.locator("img:visible").evaluateAll((all) => all.length > 0 && all.every((img) => (img as HTMLImageElement).naturalWidth > 0));

test("[015-AC1] shows covers and its own title on sign-in, registration and recovery", async ({ page }) => {
  await inEnglish(page);
  for (const [path, title] of [["/login", "Find your book"], ["/register", "Open your account"], ["/recover", "Set a new password"]] as const) {
    await page.goto(path);
    await expect(page.locator('img[src^="/covers/"]')).toHaveCount(5);
    await expect.poll(() => allLoaded(page)).toBe(true);
    if (isPhone(page)) await expect(page.getByText(title)).toBeHidden();
    else await expect(page.getByText(title)).toBeVisible();
    // The covers stand beside the form on a computer and above it on a phone.
    const cover = (await page.locator('img[src*="shoh"], img[src*="alifbo"]').first().boundingBox())!;
    const heading = (await page.getByRole("heading", { level: 1 }).boundingBox())!;
    if (isPhone(page)) expect(cover.y + cover.height).toBeLessThan(heading.y);
    else expect(cover.x + cover.width).toBeLessThan(heading.x);
  }
});

test("[015-AC2] shows and hides the typed password", async ({ page }) => {
  await inEnglish(page);
  await page.goto("/login");
  await page.getByLabel("Phone or e-mail").fill(uniqueEmail());
  const password = page.getByLabel("Password");
  await password.fill("secret-pass-1");
  await expect(password).toHaveAttribute("type", "password");
  const eye = page.getByRole("button", { name: "Show characters" });
  await eye.click();
  await expect(password).toHaveAttribute("type", "text");
  await expect(password).toHaveValue("secret-pass-1");
  await expect(eye).toHaveAttribute("aria-pressed", "true");
  await eye.click();
  await expect(password).toHaveAttribute("type", "password");
});

const thisYear = new Date().getFullYear();

/** The menu stands at the side on a computer and opens with a button on a phone. */
async function openMenu(page: Page) {
  if (isPhone(page)) await page.getByRole("button", { name: "Menu" }).click();
  return page.getByRole("complementary");
}

test("[015-AC3] shows icons, the open section, the person and the sign-out in the menu", async ({ page }) => {
  await signedIn(page, "owner", `${thisYear - 30}-01-01`);
  await page.goto("/owner/admins");
  const menu = await openMenu(page);
  const links = menu.getByRole("navigation").getByRole("link");
  await expect(links).toHaveText(["Catalogue", "Books", "Categories", "Admins", "My profile"]);
  await expect(links.locator("svg")).toHaveCount(5);
  await expect(menu.locator('[aria-current="page"]')).toHaveText("Admins");
  await expect(menu.getByText("Али Р.")).toBeVisible();
  await expect(menu.getByText("30 years old")).toBeVisible();
  await expect(menu.getByText("А", { exact: true })).toBeVisible();
  await menu.getByRole("link", { name: "My profile" }).click();
  await expect(page).toHaveURL("/profile");

  await page.goto("/catalog");
  await (await openMenu(page)).getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("heading", { name: "Find your book" })).toBeVisible();
});

test("[015-AC3] shows a reader only the sections that work, and a guest the way in", async ({ page }) => {
  await signedIn(page);
  await page.goto("/catalog");
  await expect((await openMenu(page)).getByRole("navigation").getByRole("link")).toHaveText(["Catalogue", "My profile"]);
  await page.context().clearCookies({ name: "sid" });
  await page.reload();
  const menu = await openMenu(page);
  await expect(menu.getByRole("link", { name: "Sign in" })).toBeVisible();
  await expect(menu.getByRole("link", { name: "Sign up" })).toBeVisible();
});
