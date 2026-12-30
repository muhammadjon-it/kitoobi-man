import { defineConfig, devices } from "@playwright/test";
import { existsSync } from "node:fs";
import { webkit } from "@playwright/test";
import { E2E_DATABASE_URL } from "./e2e/helpers/db";

const hasWebKit = existsSync(webkit.executablePath());

export default defineConfig({
  testDir: "e2e",
  fullyParallel: false,
  workers: 1,
  // The development server prepares each page on its first visit.
  expect: { timeout: 15_000 },
  timeout: 60_000,
  reporter: [["list"]],
  // The service worker is allowed only where a test is about it: requests that pass it cannot be broken on purpose.
  use: { baseURL: "http://localhost:3000", trace: "retain-on-failure", serviceWorkers: "block" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["Desktop Chrome"], viewport: { width: 360, height: 740 }, hasTouch: true } },
    ...(hasWebKit
      ? [{ name: "webkit", use: { ...devices["Desktop Safari"], viewport: { width: 360, height: 740 } } }]
      : []),
  ],
  // The screen tests have their own database and files, so they never touch the developer's data.
  webServer: {
    command: "npm run db:start && npm run db:migrate && npm run dev",
    url: "http://localhost:3000",
    // E2E_REUSE=1 uses a server that is already warm; it must have been started with the same settings as below.
    reuseExistingServer: process.env.E2E_REUSE === "1",
    timeout: 180_000,
    env: { DATABASE_URL: E2E_DATABASE_URL, FILE_DIR: ".data/e2e-files", AI_PROVIDER: "off" },
  },
});
