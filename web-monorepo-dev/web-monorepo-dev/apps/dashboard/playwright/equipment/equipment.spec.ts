import { expect, test } from "@playwright/test";

test.describe("equipment", () => {
  test("equipment page is reachable", async ({ page }) => {
    await page.goto("/equipment");
    await expect(page).toHaveURL(/\/equipment/);
    await expect(
      page.getByRole("heading", { name: "Equipment" }),
    ).toBeVisible();
  });
});
