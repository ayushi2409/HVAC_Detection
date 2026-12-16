import { expect, test } from "@playwright/test";

test.describe("buildings page features", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/buildings");
    await page.waitForSelector(".ag-center-cols-container .ag-row");
  });

  test("can filter buildings by city", async ({ page }) => {
    const cityCells = () =>
      page.locator('.ag-center-cols-container [col-id="city"]').allInnerTexts();
    const cities = await cityCells();
    const targetCity = cities.find((c) => !!c) as string;

    await page.locator(".ag-side-buttons").getByText("Filters").click();
    await page
      .locator(".ag-filter-toolpanel-group-title", { hasText: "City" })
      .click();

    // Deselect all values, then narrow the (virtualized) list to just the target
    // city via the mini-filter search box and re-select only the visible match.
    await page
      .locator(".ag-set-filter-item", { hasText: "(Select All)" })
      .click();
    await page.locator(".ag-mini-filter input").fill(targetCity);
    await page
      .locator(".ag-set-filter-item", { hasText: "(Select All)" })
      .click();
    await page.locator(".ag-mini-filter input").fill("");

    await expect(async () => {
      const filtered = await cityCells();

      expect(filtered.length).toBeGreaterThan(0);
      expect(filtered.every((c) => c === targetCity)).toBe(true);
    }).toPass({ timeout: 15000 });
  });

  test("can hide and show a column via the columns panel", async ({ page }) => {
    const regionHeader = page.locator('.ag-header-cell[col-id="region"]');

    await expect(regionHeader).toBeVisible();

    await page.locator(".ag-side-buttons").getByText("Columns").click();
    const regionColumnItem = page.getByRole("treeitem", {
      name: "Region Column",
    });

    await regionColumnItem.locator('input[type="checkbox"]').click();

    await expect(regionHeader).toBeHidden();

    await regionColumnItem.locator('input[type="checkbox"]').click();
    await expect(regionHeader).toBeVisible();
  });

  test("can navigate to a building detail page", async ({ page }) => {
    const firstRowLink = page
      .locator('.ag-center-cols-container [col-id="name"] a')
      .first();
    const buildingName = (await firstRowLink.innerText()).trim();

    await firstRowLink.click();

    await expect(page).toHaveURL(/\/buildings\/[^/]+$/);
    await expect(page.getByTestId("building-name")).toContainText(buildingName);
  });

  test("can navigate to an equipment detail page from a building row", async ({
    page,
  }) => {
    const equipmentBadge = page
      .locator('.ag-center-cols-container [col-id="equipment"] button')
      .first();

    await equipmentBadge.click();

    await expect(page).toHaveURL(/\/equipment\/[^/]+\/details/);
  });
});
