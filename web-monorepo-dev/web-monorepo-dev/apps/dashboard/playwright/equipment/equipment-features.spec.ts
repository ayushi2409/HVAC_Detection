import { expect, test } from "@playwright/test";

test.describe("equipment page features", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/equipment");
    await page.waitForSelector(".ag-center-cols-container .ag-row");
  });

  test("can filter equipment by building name", async ({ page }) => {
    const buildingCells = () =>
      page
        .locator('.ag-center-cols-container [col-id="buildingName"]')
        .allInnerTexts();
    const buildings = await buildingCells();
    const targetBuilding = buildings.find((b) => !!b) as string;

    await page.locator(".ag-side-buttons").getByText("Filters").click();
    await page
      .locator(".ag-filter-toolpanel-group-title", { hasText: "Building Name" })
      .click();

    // Deselect all values, then narrow the (virtualized) list to just the target
    // building via the mini-filter search box and re-select only the visible match.
    await page
      .locator(".ag-set-filter-item", { hasText: "(Select All)" })
      .click();
    await page.locator(".ag-mini-filter input").fill(targetBuilding);
    await page
      .locator(".ag-set-filter-item", { hasText: "(Select All)" })
      .click();
    await page.locator(".ag-mini-filter input").fill("");

    await expect(async () => {
      const filtered = await buildingCells();

      expect(filtered.length).toBeGreaterThan(0);
      expect(filtered.every((b) => b === targetBuilding)).toBe(true);
    }).toPass({ timeout: 15000 });
  });

  test("can hide and show a column via the columns panel", async ({ page }) => {
    const deviceTypeHeader = page.locator(
      '.ag-header-cell[col-id="deviceType"]',
    );

    await expect(deviceTypeHeader).toBeVisible();

    await page.locator(".ag-side-buttons").getByText("Columns").click();
    const deviceTypeColumnItem = page.getByRole("treeitem", {
      name: "Device Type Column",
    });

    await deviceTypeColumnItem.locator('input[type="checkbox"]').click();

    await expect(deviceTypeHeader).toBeHidden();

    await deviceTypeColumnItem.locator('input[type="checkbox"]').click();
    await expect(deviceTypeHeader).toBeVisible();
  });

  test("can navigate to an equipment detail page", async ({ page }) => {
    // Some rows render an empty (invisible) equipment name link, so pick the
    // first row that actually has visible link text.
    const links = page.locator(
      '.ag-center-cols-container [col-id="equipmentName"] a',
    );
    const texts = await links.allInnerTexts();
    const index = texts.findIndex((t) => t.trim().length > 0);
    const firstRowLink = links.nth(index);
    const href = await firstRowLink.getAttribute("href");
    const equipmentId = href?.match(/\/equipment\/([^/]+)\/details/)?.[1];

    await firstRowLink.click();

    await expect(page).toHaveURL(
      new RegExp(`/equipment/${equipmentId}/details`),
    );
  });

  test("can navigate to an equipment edit page via the profile name link", async ({
    page,
  }) => {
    const profileLink = page
      .locator('.ag-center-cols-container [col-id="profileName"] a')
      .first();

    await profileLink.click();

    await expect(page).toHaveURL(/\/equipment\/[^/]+\/edit/);
  });

  test("add equipment button navigates to the add equipment form", async ({
    page,
  }) => {
    await page
      .getByRole("link", { name: "Add Equipment", exact: true })
      .click();

    await expect(page).toHaveURL(/\/equipment\/add/);
    await expect(page.getByText("Add equipment")).toBeVisible();
  });

  test("row actions menu shows edit and delete options", async ({ page }) => {
    // The actions column can sit outside the horizontally virtualized viewport,
    // so it isn't rendered until scrolled into view.
    await page.locator(".ag-center-cols-viewport").evaluate((el) => {
      el.scrollLeft = el.scrollWidth;
    });

    const firstRow = page.locator(".ag-center-cols-container .ag-row").first();

    await firstRow.locator('[col-id="5"] button').click();

    await expect(page.getByRole("menuitem", { name: "Edit" })).toBeVisible();
    await expect(page.getByRole("menuitem", { name: "Delete" })).toBeVisible();

    await page.keyboard.press("Escape");
  });
});
