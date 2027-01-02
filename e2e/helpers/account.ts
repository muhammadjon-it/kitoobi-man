import { expect, type Page } from "@playwright/test";
import { setRole } from "./db";

export const uniqueEmail = () => `e2e-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;
export const PASSWORD = "secret-pass-1";

export async function inEnglish(page: Page): Promise<void> {
  await page.context().addCookies([{ name: "lang", value: "en", url: "http://localhost:3000" }]);
}

/** A new account signed in on this page, made through the site's own API. */
export async function signedIn(page: Page, role: "reader" | "admin" | "owner" = "reader", birthDate = "2000-01-01"): Promise<string> {
  await inEnglish(page);
  const login = uniqueEmail();
  const response = await page.request.post("/api/auth/register", {
    headers: { origin: "http://localhost:3000" },
    data: { firstName: "Али", lastName: "Раҳимов", birthDate, login, password: PASSWORD, lang: "en" },
  });
  expect(response.ok()).toBe(true);
  if (role !== "reader") await setRole(login, role);
  return login;
}

/** An account that is not signed in here. */
export async function someone(page: Page, role: "reader" | "owner" = "reader"): Promise<string> {
  const login = await signedIn(page, role);
  await page.context().clearCookies({ name: "sid" });
  return login;
}

/** Signs in through the window over the main page (018). */
export async function signInHere(page: Page, login: string, password = PASSWORD): Promise<void> {
  const window = page.getByRole("dialog");
  await window.getByLabel("Phone or e-mail").fill(login);
  await window.getByLabel("Password", { exact: true }).fill(password);
  await window.getByRole("button", { name: "Sign in" }).click();
}
