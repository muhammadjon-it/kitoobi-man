import { defineConfig, devices } from "@playwright/test";
import { existsSync } from "node:fs";
import { webkit } from "@playwright/test";

const hasWebKit = existsSync(webkit.executablePath());

export default defineConfig({
  testDir: "e2e",
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: { baseURL: "http://localhost:3000", trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["Desktop Chrome"], viewport: { width: 360, height: 740 }, hasTouch: true } },
    ...(hasWebKit
      ? [{ name: "webkit", use: { ...devices["Desktop Safari"], viewport: { width: 360, height: 740 } } }]
      : []),
  ],
  webServer: { command: "npm run db:start && npm run db:migrate && npm run dev", url: "http://localhost:3000", reuseExistingServer: true, timeout: 180_000 },
});
