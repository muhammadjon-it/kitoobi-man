import { expect, test, type Page } from "@playwright/test";
import { inEnglish, uniqueEmail } from "./helpers/account";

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
