import { expect, test } from "@playwright/test";
import { expectNoSideScroll } from "./helpers/walk";

test("[001-AC53] has no sideways scroll on any screen at 360 px and on a computer", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expectNoSideScroll(page);
});
