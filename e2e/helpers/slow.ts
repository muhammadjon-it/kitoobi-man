import type { Page } from "@playwright/test";

/** A slow connection: the page is visible, but its scripts wait until the returned function is called. */
export async function holdScripts(page: Page): Promise<() => void> {
  let arrive = () => {};
  const arrived = new Promise<void>((resolve) => (arrive = resolve));
  await page.route(/\/_next\/static\/.*\.js/, async (route) => {
    await arrived;
    await route.continue().catch(() => {});
  });
  return arrive;
}
