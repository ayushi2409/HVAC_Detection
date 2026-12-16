import { expect, test } from "@playwright/test";

test.describe("active insights", () => {
  test("active insights page is reachable", async ({ page }) => {
    await page.goto("/active-insights");
    await expect(page).toHaveURL(/\/active-insights/);
    await expect(
      page.getByRole("heading", { name: "Active Insights" }),
    ).toBeVisible();
  });
});
