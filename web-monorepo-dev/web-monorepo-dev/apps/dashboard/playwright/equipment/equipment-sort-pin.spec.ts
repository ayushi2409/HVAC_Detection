import { expect, test } from "@playwright/test";

test.describe("equipment column menu", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/equipment");
    await page.waitForSelector(".ag-center-cols-container .ag-row");
  });

  test("can pin the equipment name column", async ({ page }) => {
    const header = page.locator('.ag-header-cell[col-id="equipmentName"]');

    await header.locator('[data-ref="eMenu"]').click();
    await page.getByRole("menuitem", { name: "Pin Column" }).hover();
    await page.getByRole("menuitem", { name: "Pin Left" }).click();

    await expect(
      page.locator(".ag-pinned-left-cols-container .ag-row").first(),
    ).toBeVisible();

    await header.locator('[data-ref="eMenu"]').click();
    await page.getByRole("menuitem", { name: "Pin Column" }).hover();
    await page.getByRole("menuitem", { name: "No Pin" }).click();

    await expect(
      page.locator(".ag-pinned-left-cols-container .ag-row"),
    ).toHaveCount(0);
  });
});
