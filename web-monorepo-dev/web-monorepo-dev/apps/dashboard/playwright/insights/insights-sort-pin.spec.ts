import { expect, test } from "@playwright/test";

test.describe("insights column menu", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/insights");
    await page.waitForSelector(".ag-center-cols-container .ag-row");
  });

  test("can sort the name column ascending and descending", async ({
    page,
  }) => {
    const header = page.locator('.ag-header-cell[col-id="alert.name"]');
    const nameCells = () =>
      page
        .locator('.ag-center-cols-container [col-id="alert.name"]')
        .allInnerTexts();

    await header.locator('[data-ref="eMenu"]').click();
    await page.getByRole("menuitem", { name: "Sort Ascending" }).click();

    await expect(async () => {
      const names = await nameCells();
      const sorted = [...names].sort((a, b) => a.localeCompare(b));

      expect(names).toEqual(sorted);
    }).toPass({ timeout: 15000 });

    await header.locator('[data-ref="eMenu"]').click();
    await page.getByRole("menuitem", { name: "Sort Descending" }).click();

    await expect(async () => {
      const names = await nameCells();
      const sorted = [...names].sort((a, b) => b.localeCompare(a));

      expect(names).toEqual(sorted);
    }).toPass({ timeout: 15000 });
  });

  test("can pin the name column", async ({ page }) => {
    const header = page.locator('.ag-header-cell[col-id="alert.name"]');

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

  test("can autosize a single column", async ({ page }) => {
    const header = page.locator('.ag-header-cell[col-id="alert.severity"]');
    const widthBefore = await header.evaluate(
      (el) => el.getBoundingClientRect().width,
    );

    await header.locator('[data-ref="eMenu"]').click();
    await page.getByRole("menuitem", { name: "Autosize This Column" }).click();

    await expect(async () => {
      const widthAfter = await header.evaluate(
        (el) => el.getBoundingClientRect().width,
      );

      expect(widthAfter).not.toEqual(widthBefore);
    }).toPass({ timeout: 15000 });
  });

  test("can autosize all columns", async ({ page }) => {
    const header = page.locator('.ag-header-cell[col-id="alert.name"]');

    await header.locator('[data-ref="eMenu"]').click();
    await page.getByRole("menuitem", { name: "Autosize All Columns" }).click();

    await expect(page.locator(".ag-header-cell").first()).toBeVisible();
  });

  test("can group insights by name", async ({ page }) => {
    const header = page.locator('.ag-header-cell[col-id="alert.name"]');

    await header.locator('[data-ref="eMenu"]').click();
    await page.getByRole("menuitem", { name: "Group by Name" }).click();

    await expect(
      page.locator(".ag-group-value, .ag-group-child-count").first(),
    ).toBeVisible();
    await expect(
      page.locator('.ag-header-cell[col-id="alert.name"]'),
    ).toHaveCount(0);

    const groupHeader = page.locator(
      '.ag-header-cell[col-id="ag-Grid-AutoColumn"]',
    );

    await groupHeader.locator('[data-ref="eMenu"]').click();
    await page.getByRole("menuitem", { name: "Un-Group All" }).click();

    await expect(
      page.locator('.ag-header-cell[col-id="alert.name"]'),
    ).toBeVisible();
  });

  test("can group insights by severity", async ({ page }) => {
    const header = page.locator('.ag-header-cell[col-id="alert.severity"]');

    await header.locator('[data-ref="eMenu"]').click();
    await page.getByRole("menuitem", { name: "Group by Severity" }).click();

    await expect(
      page.locator(".ag-group-value, .ag-group-child-count").first(),
    ).toBeVisible();
    await expect(
      page.locator('.ag-header-cell[col-id="alert.severity"]'),
    ).toHaveCount(0);

    const groupHeader = page.locator(
      '.ag-header-cell[col-id="ag-Grid-AutoColumn"]',
    );

    await groupHeader.locator('[data-ref="eMenu"]').click();
    await page.getByRole("menuitem", { name: "Un-Group All" }).click();

    await expect(
      page.locator('.ag-header-cell[col-id="alert.severity"]'),
    ).toBeVisible();
  });

  test("can group insights by dispatcher action", async ({ page }) => {
    const header = page.locator(
      '.ag-header-cell[col-id="alert.dispatcherAction"]',
    );

    await header.locator('[data-ref="eMenu"]').click();
    await page
      .getByRole("menuitem", { name: "Group by Dispatcher Action" })
      .click();

    await expect(
      page.locator(".ag-group-value, .ag-group-child-count").first(),
    ).toBeVisible();
    await expect(
      page.locator('.ag-header-cell[col-id="alert.dispatcherAction"]'),
    ).toHaveCount(0);

    const groupHeader = page.locator(
      '.ag-header-cell[col-id="ag-Grid-AutoColumn"]',
    );

    await groupHeader.locator('[data-ref="eMenu"]').click();
    await page.getByRole("menuitem", { name: "Un-Group All" }).click();

    await expect(
      page.locator('.ag-header-cell[col-id="alert.dispatcherAction"]'),
    ).toBeVisible();
  });

  test("can reset columns after pinning and resizing changes", async ({
    page,
  }) => {
    const header = page.locator('.ag-header-cell[col-id="alert.name"]');

    await header.locator('[data-ref="eMenu"]').click();
    await page.getByRole("menuitem", { name: "Pin Column" }).hover();
    await page.getByRole("menuitem", { name: "Pin Left" }).click();

    await expect(
      page.locator(".ag-pinned-left-cols-container .ag-row").first(),
    ).toBeVisible();

    await header.locator('[data-ref="eMenu"]').click();
    await page.getByRole("menuitem", { name: "Reset Columns" }).click();

    await expect(
      page.locator(".ag-pinned-left-cols-container .ag-row"),
    ).toHaveCount(0);
    await expect(
      page.locator('.ag-header-cell[col-id="alert.name"]'),
    ).toBeVisible();
  });
});
