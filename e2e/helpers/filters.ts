import type { Page } from "@playwright/test";

/** On a phone the category, subject, language and age wait under one button (018-AC13). */
export async function openFilters(page: Page): Promise<void> {
  const button = page.getByRole("button", { name: /^Filter/ });
  if ((await button.isVisible()) && (await button.getAttribute("aria-expanded")) === "false") await button.click();
}
