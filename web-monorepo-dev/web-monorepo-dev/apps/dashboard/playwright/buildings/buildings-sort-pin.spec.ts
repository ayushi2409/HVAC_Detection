import { expect, test } from "@playwright/test";

test.describe("buildings column menu", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/buildings");
    await page.waitForSelector(".ag-center-cols-container .ag-row");
  });

  test("can pin the building name column", async ({ page }) => {
    const header = page.locator('.ag-header-cell[col-id="name"]');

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

  test("can group buildings by region", async ({ page }) => {
    const header = page.locator('.ag-header-cell[col-id="region"]');

    await header.locator('[data-ref="eMenu"]').click();
    await page.getByRole("menuitem", { name: "Group by Region" }).click();

    await expect(
      page.locator(".ag-group-value, .ag-group-child-count").first(),
    ).toBeVisible();
    await expect(page.locator('.ag-header-cell[col-id="region"]')).toHaveCount(
      0,
    );

    const groupHeader = page.locator(
      '.ag-header-cell[col-id="ag-Grid-AutoColumn"]',
    );

    await groupHeader.locator('[data-ref="eMenu"]').click();
    await page.getByRole("menuitem", { name: "Un-Group All" }).click();

    await expect(
      page.locator('.ag-header-cell[col-id="region"]'),
    ).toBeVisible();
  });

  test("can group buildings by city", async ({ page }) => {
    const header = page.locator('.ag-header-cell[col-id="city"]');

    await header.locator('[data-ref="eMenu"]').click();
    await page.getByRole("menuitem", { name: "Group by City" }).click();

    await expect(
      page.locator(".ag-group-value, .ag-group-child-count").first(),
    ).toBeVisible();
    await expect(page.locator('.ag-header-cell[col-id="city"]')).toHaveCount(0);

    const groupHeader = page.locator(
      '.ag-header-cell[col-id="ag-Grid-AutoColumn"]',
    );

    await groupHeader.locator('[data-ref="eMenu"]').click();
    await page.getByRole("menuitem", { name: "Un-Group All" }).click();

    await expect(page.locator('.ag-header-cell[col-id="city"]')).toBeVisible();
  });

  test("can group buildings by customer", async ({ page }) => {
    const header = page.locator('.ag-header-cell[col-id="customer.name"]');

    await header.locator('[data-ref="eMenu"]').click();
    await page.getByRole("menuitem", { name: "Group by Customer" }).click();

    await expect(
      page.locator(".ag-group-value, .ag-group-child-count").first(),
    ).toBeVisible();
    await expect(
      page.locator('.ag-header-cell[col-id="customer.name"]'),
    ).toHaveCount(0);

    const groupHeader = page.locator(
      '.ag-header-cell[col-id="ag-Grid-AutoColumn"]',
    );

    await groupHeader.locator('[data-ref="eMenu"]').click();
    await page.getByRole("menuitem", { name: "Un-Group All" }).click();

    await expect(
      page.locator('.ag-header-cell[col-id="customer.name"]'),
    ).toBeVisible();
  });
});

test.describe("building detail page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/buildings");
    await page.waitForSelector(".ag-center-cols-container .ag-row");

    const firstBuildingLink = page
      .locator('.ag-center-cols-container [col-id="name"] a')
      .first();
    const buildingName = (await firstBuildingLink.innerText()).trim();

    await firstBuildingLink.click();
    await expect(page).toHaveURL(/\/buildings\/[^/]+$/);
    await expect(page.getByTestId("building-name")).toContainText(buildingName);
  });

  test("shows the building information section", async ({ page }) => {
    const buildingInfo = page.getByTestId("building-information");

    await expect(
      buildingInfo.getByRole("heading", { name: "Building information" }),
    ).toBeVisible();
    await expect(buildingInfo.getByText("Name")).toBeVisible();
    await expect(buildingInfo.getByText("Address")).toBeVisible();
    await expect(buildingInfo.getByText("Region")).toBeVisible();
    await expect(buildingInfo.getByText("Photo")).toBeVisible();
  });

  test("shows the site contact section", async ({ page }) => {
    const siteContact = page.getByTestId("site-contact");

    await expect(
      siteContact.getByRole("heading", { name: "Site contact" }),
    ).toBeVisible();
    await expect(siteContact.getByText("Name")).toBeVisible();
    await expect(siteContact.getByText("Phone")).toBeVisible();
    await expect(siteContact.getByText("Email")).toBeVisible();
  });

  test("shows assigned equipment or the empty state", async ({ page }) => {
    const assignedEquipment = page.getByTestId("assigned-equipment");
    const noEquipmentMessage = page.getByTestId(
      "no-assigned-equipment-message",
    );

    const hasEquipment = await assignedEquipment.isVisible().catch(() => false);
    const isEmpty = await noEquipmentMessage.isVisible().catch(() => false);

    expect(hasEquipment || isEmpty).toBe(true);

    if (hasEquipment) {
      await expect(
        assignedEquipment.getByRole("heading", { name: "Assigned Equipment" }),
      ).toBeVisible();
      await expect(
        assignedEquipment.getByRole("button", { name: "Add new equipment" }),
      ).toBeVisible();
    } else {
      await expect(
        noEquipmentMessage.getByText("There is no assigned equipment."),
      ).toBeVisible();
      await expect(
        noEquipmentMessage.getByRole("button", { name: "Add equipment" }),
      ).toBeVisible();
    }
  });

  test("can switch the assigned equipment KPIs period between daily and weekly", async ({
    page,
  }) => {
    const assignedEquipment = page.getByTestId("assigned-equipment");

    if (!(await assignedEquipment.isVisible().catch(() => false))) {
      test.skip(true, "this building has no assigned equipment");
    }

    const kpiPeriodSelect = page.getByRole("combobox", {
      name: "KPIs Period",
    });

    await expect(kpiPeriodSelect).toHaveText("Daily");

    await kpiPeriodSelect.click();
    await page.getByRole("option", { name: "Weekly" }).click();

    await expect(kpiPeriodSelect).toHaveText("Weekly");
  });

  test("edit building button navigates to the edit form", async ({ page }) => {
    await page.getByTestId("edit-building-button").click();

    await expect(page).toHaveURL(/\/buildings\/[^/]+\/edit/);
  });

  test("can navigate to an equipment detail page from the assigned equipment table", async ({
    page,
  }) => {
    const assignedEquipment = page.getByTestId("assigned-equipment");

    if (!(await assignedEquipment.isVisible().catch(() => false))) {
      test.skip(true, "this building has no assigned equipment");
    }

    const equipmentLinks = assignedEquipment.locator("table a");
    const linkCount = await equipmentLinks.count();
    let equipmentLink;
    let equipmentName = "";

    for (let i = 0; i < linkCount; i++) {
      const candidate = equipmentLinks.nth(i);
      const href = (await candidate.getAttribute("href")) ?? "";

      if (href.includes("/details")) {
        equipmentName = (await candidate.innerText()).trim();
        if (equipmentName) {
          equipmentLink = candidate;
          break;
        }
      }
    }

    if (!equipmentLink) {
      test.skip(true, "no configured equipment profile to navigate to");
    }

    await equipmentLink!.click();

    await expect(page).toHaveURL(/\/equipment\/[^/]+\/details/);
    await expect(
      page.getByRole("heading", { level: 1, name: equipmentName }),
    ).toBeVisible();
  });
});
