import type { Page } from "@playwright/test";

/** The list of languages of the page; the form of registration has a field of its own. */
export const languageList = (page: Page) => page.locator(`select[name="language"]`);

export async function chooseLanguage(page: Page, language: "tg" | "ru" | "en"): Promise<void> {
  await languageList(page).selectOption(language);
}
