import { expect, test } from "@playwright/test";

test.describe("buildings", () => {
  test("buildings page is reachable", async ({ page }) => {
    await page.goto("/buildings");
    await expect(page).toHaveURL(/\/buildings/);
    await expect(
      page.getByRole("heading", { name: "Buildings" }),
    ).toBeVisible();
  });
});
