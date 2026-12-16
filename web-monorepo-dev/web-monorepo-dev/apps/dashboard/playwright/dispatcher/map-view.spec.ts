import { expect, test } from "@playwright/test";

test.describe("dispatcher map view", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/dispatcher");
  });

  test("Dispatcher page loads successfully", async ({ page }) => {
    await expect(page).toHaveURL(/dispatcher/);
    await expect(
      page.getByRole("heading", { name: "Dispatcher" }),
    ).toBeVisible();
  });

  test("Map is displayed", async ({ page }) => {
    const map = page.locator("#mapDrawer");

    await expect(map).toBeVisible();
  });

  test("Zoom controls are visible", async ({ page }) => {
    await expect(page.getByTitle("Zoom In")).toBeVisible();
    await expect(page.getByTitle("Zoom Out")).toBeVisible();
  });
});
