import { expect, test } from "@playwright/test";

test.describe("notifications", () => {
  test("notifications page is reachable", async ({ page }) => {
    await page.goto("/notifications");
    await expect(page).toHaveURL(/\/notifications/);
    await expect(
      page.getByRole("heading", { name: "Notifications" }),
    ).toBeVisible();
  });
});
