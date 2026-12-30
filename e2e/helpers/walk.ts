import { expect, type Page } from "@playwright/test";

/** 001-AC53: the page fits the window; nothing makes it scroll sideways. */
export async function expectNoSideScroll(page: Page): Promise<void> {
  const widths = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    view: document.documentElement.clientWidth,
  }));
  expect(widths.scroll, `page is ${widths.scroll}px wide in a ${widths.view}px window`).toBeLessThanOrEqual(widths.view);
}
