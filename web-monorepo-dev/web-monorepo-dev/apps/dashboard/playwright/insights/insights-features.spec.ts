import { expect, test } from "@playwright/test";

test.describe("insights page features", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/insights");
    await page.waitForSelector(".ag-center-cols-container .ag-row");
  });

  test("all insight rows are visible", async ({ page }) => {
    const rows = page.locator(".ag-center-cols-container .ag-row");
    const rowCount = await rows.count();

    expect(rowCount).toBeGreaterThan(0);

    for (let i = 0; i < rowCount; i++) {
      await expect(rows.nth(i)).toBeVisible();
    }
  });

  test("name, severity and dispatcher action columns are visible", async ({
    page,
  }) => {
    await expect(
      page.locator('.ag-header-cell[col-id="alert.name"]'),
    ).toBeVisible();
    await expect(
      page.locator('.ag-header-cell[col-id="alert.severity"]'),
    ).toBeVisible();
    await expect(
      page.locator('.ag-header-cell[col-id="alert.dispatcherAction"]'),
    ).toBeVisible();
  });

  test("can filter insights by severity", async ({ page }) => {
    const severityCells = () =>
      page
        .locator('.ag-center-cols-container [col-id="alert.severity"]')
        .allInnerTexts();
    const severities = await severityCells();
    const targetSeverity = severities.find((s) => !!s) as string;

    await page.locator(".ag-side-buttons").getByText("Filters").click();
    await page
      .locator(".ag-filter-toolpanel-group-title", { hasText: "Severity" })
      .click();

    // Deselect all values, then narrow the (virtualized) list to just the target
    // severity via the mini-filter search box and re-select only the visible match.
    await page
      .locator(".ag-set-filter-item", { hasText: "(Select All)" })
      .click();
    await page.locator(".ag-mini-filter input").fill(targetSeverity);
    await page
      .locator(".ag-set-filter-item", { hasText: "(Select All)" })
      .click();
    await page.locator(".ag-mini-filter input").fill("");

    await expect(async () => {
      const filtered = await severityCells();

      expect(filtered.length).toBeGreaterThan(0);
      expect(filtered.every((s) => s === targetSeverity)).toBe(true);
    }).toPass({ timeout: 15000 });
  });

  test("can hide and show the severity column via the columns panel", async ({
    page,
  }) => {
    const severityHeader = page.locator(
      '.ag-header-cell[col-id="alert.severity"]',
    );

    await expect(severityHeader).toBeVisible();

    await page.locator(".ag-side-buttons").getByText("Columns").click();
    const severityColumnItem = page.getByRole("treeitem", {
      name: "Severity Column",
    });

    await severityColumnItem.locator('input[type="checkbox"]').click();

    await expect(severityHeader).toBeHidden();

    await severityColumnItem.locator('input[type="checkbox"]').click();
    await expect(severityHeader).toBeVisible();
  });

  test("add insight button navigates to the add insight form", async ({
    page,
  }) => {
    await page.getByRole("link", { name: "Add Insight" }).click();

    await expect(page).toHaveURL(/\/insights\/add/);
  });
});
