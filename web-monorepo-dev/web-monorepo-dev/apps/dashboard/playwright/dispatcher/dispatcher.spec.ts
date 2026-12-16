import { expect, test } from "@playwright/test";

test.describe("dispatcher", () => {
  test("dispatcher page is reachable", async ({ page }) => {
    await page.goto("/dispatcher");
    await expect(page).toHaveURL(/\/dispatcher/);
    await expect(
      page.getByRole("heading", { name: "Dispatcher" }),
    ).toBeVisible();
  });
});
