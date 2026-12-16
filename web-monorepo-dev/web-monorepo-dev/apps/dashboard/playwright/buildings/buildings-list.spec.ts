import { expect, test } from "@playwright/test";

test.describe("buildings list", () => {
  test("can view all buildings", async ({ page }) => {
    await page.goto("/buildings");

    await expect(
      page
        .locator(".ag-header-cell-text", { hasText: "Building name" })
        .first(),
    ).toBeVisible();

    const rows = page.locator(".ag-center-cols-container .ag-row");

    await expect(rows.first()).toBeVisible();
    expect(await rows.count()).toBeGreaterThan(0);
  });
});
