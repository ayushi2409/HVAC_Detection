import { expect, test } from "@playwright/test";

test.describe("customers", () => {
  test("customers page is reachable", async ({ page }) => {
    await page.goto("/customers");
    await expect(page).toHaveURL(/\/customers/);
    await expect(
      page.getByRole("heading", { name: "Customers" }),
    ).toBeVisible();
  });
});
