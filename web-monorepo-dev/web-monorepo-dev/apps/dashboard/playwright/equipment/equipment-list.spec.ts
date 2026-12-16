import { expect, test } from "@playwright/test";

test.describe("equipment list", () => {
  test("can view all equipment", async ({ page }) => {
    await page.goto("/equipment");

    await expect(
      page
        .locator(".ag-header-cell-text", { hasText: "Equipment Name" })
        .first(),
    ).toBeVisible();

    const rows = page.locator(".ag-center-cols-container .ag-row");

    await expect(rows.first()).toBeVisible();
    expect(await rows.count()).toBeGreaterThan(0);
  });
});
