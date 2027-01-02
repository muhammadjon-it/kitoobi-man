import { expect, test, type Page } from "@playwright/test";
import { inEnglish, PASSWORD, signedIn } from "./helpers/account";
import { publishedBook } from "./helpers/book";

/** A slow connection: the page is visible, but its scripts wait until the returned function is called. */
async function holdScripts(page: Page): Promise<() => void> {
  let arrive = () => {};
  const arrived = new Promise<void>((resolve) => (arrive = resolve));
  await page.route(/\/_next\/static\/.*\.js/, async (route) => {
    await arrived;
    await route.continue().catch(() => {});
  });
  return arrive;
}

test("[001-AC5] uses the login and the password that were typed before the page was ready", async ({ page }) => {
  const login = await signedIn(page);
  await page.context().clearCookies({ name: "sid" });
  const arrive = await holdScripts(page);
  await page.goto("/login", { waitUntil: "commit" });
  await page.getByLabel("Phone or e-mail").fill(login);
  arrive();
  await page.waitForLoadState("load");
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByLabel("Password").press("Enter");
  await expect(page).toHaveURL("/catalog");
});

test("[001-AC5] never puts the password into the address", async ({ page }) => {
  await inEnglish(page);
  await holdScripts(page);
  await page.goto("/login", { waitUntil: "commit" });
  await page.getByLabel("Phone or e-mail").fill("nobody@example.com");
  await page.getByLabel("Password").fill(PASSWORD);
  const sent = page.waitForRequest((request) => request.isNavigationRequest());
  await page.getByRole("button", { name: "Sign in", exact: true }).click({ noWaitAfter: true });
  expect((await sent).url()).not.toContain(PASSWORD);
  await expect(page.getByLabel("Password")).toHaveValue("");
});

test("[001-AC12] applies a filter that was chosen before the page was ready", async ({ page }) => {
  const { title } = await publishedBook({ age: "6" });
  await signedIn(page);
  const arrive = await holdScripts(page);
  await page.goto("/catalog", { waitUntil: "commit" });
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
  // On a phone the filters open with a button, which needs the scripts (018-AC13); the search stands there at once.
  const age = page.getByLabel("Age", { exact: true });
  const onPhone = !(await age.isVisible());
  if (onPhone) await page.getByRole("searchbox").fill("zzz");
  else await age.selectOption("18");
  arrive();
  await expect(page).toHaveURL(onPhone ? "/catalog?q=zzz" : "/catalog?age=18");
  await expect(page.getByRole("heading", { name: title })).toHaveCount(0);
});
