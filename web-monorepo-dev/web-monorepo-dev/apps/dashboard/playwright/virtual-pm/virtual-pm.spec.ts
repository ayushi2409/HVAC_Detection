import { expect, test } from "@playwright/test";

test.describe("virtual pm", () => {
  test("virtual pm page is reachable", async ({ page }) => {
    await page.goto("/virtual-pm");
    await expect(page).toHaveURL(/\/virtual-pm/);
    await expect(
      page.getByRole("heading", {
        name: "Select a Building to Start Virtual PM",
      }),
    ).toBeVisible();
  });
});

test.describe("virtual pm building selector", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/virtual-pm");
    await expect(
      page.getByRole("heading", {
        name: "Select a Building to Start Virtual PM",
      }),
    ).toBeVisible();
  });

  test("can see all the buildings we have", async ({ page }) => {
    const buildingCards = page.locator('[role="button"]').filter({
      has: page.locator("h3"),
    });

    await expect(buildingCards.first()).toBeVisible();
    expect(await buildingCards.count()).toBeGreaterThan(0);
  });

  test("can click a building to see its info", async ({ page }) => {
    const firstCard = page
      .locator('[role="button"]')
      .filter({ has: page.locator("h3") })
      .first();
    const buildingName = (await firstCard.locator("h3").innerText()).trim();

    await firstCard.click();

    await expect(page).toHaveURL(/\/virtual-pm\/[^/]+$/);
    await expect(
      page.getByText(buildingName, { exact: false }).first(),
    ).toBeVisible();
  });

  test("can search for buildings", async ({ page }) => {
    const buildingCards = page.locator('[role="button"]').filter({
      has: page.locator("h3"),
    });
    const names = await buildingCards.locator("h3").allInnerTexts();
    const targetName = names.find((n) => !!n);

    expect(
      targetName,
      "expected at least one building card with a non-empty name",
    ).toBeTruthy();
    const searchTerm = targetName!.slice(0, Math.min(4, targetName!.length));

    await page.getByPlaceholder("Search Buildings").fill(searchTerm);

    await expect(async () => {
      const visibleNames = await buildingCards.locator("h3").allInnerTexts();

      expect(visibleNames.length).toBeGreaterThan(0);
      expect(
        visibleNames.every((n) =>
          n.toLowerCase().includes(searchTerm.toLowerCase()),
        ),
      ).toBe(true);
    }).toPass({ timeout: 15000 });
  });

  test("shows an empty state when a search has no matches", async ({
    page,
  }) => {
    await page
      .getByPlaceholder("Search Buildings")
      .fill("zzzznonexistentbuilding9999");

    await expect(
      page.getByText("No results found for", { exact: false }),
    ).toBeVisible();
  });
});

test.describe("virtual pm building dashboard", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/virtual-pm");
    await expect(
      page.getByRole("heading", {
        name: "Select a Building to Start Virtual PM",
      }),
    ).toBeVisible();

    const firstCard = page
      .locator('[role="button"]')
      .filter({ has: page.locator("h3") })
      .first();

    await firstCard.click();
    await expect(page).toHaveURL(/\/virtual-pm\/[^/]+$/);

    const hasControls = await page
      .getByRole("button", { name: "Toggle daily snapshot" })
      .waitFor({ state: "visible", timeout: 15000 })
      .then(() => true)
      .catch(() => false);

    test.skip(
      !hasControls,
      "selected building has no equipment, so Virtual PM controls aren't shown",
    );
  });

  test("export report button is clickable", async ({ page }) => {
    // The export button is hidden while the building has an active virtual PM
    // session, and that state can resolve/refetch shortly after page load, so
    // guard against a race between our click and the button disappearing.
    const exportButton = page.getByRole("button", {
      name: /Export.*Report/,
    });

    const isAvailable = await exportButton
      .waitFor({ state: "visible", timeout: 15000 })
      .then(() => true)
      .catch(() => false);

    test.skip(
      !isAvailable,
      "export report button is hidden while the building has an active session",
    );

    await expect(exportButton).toBeEnabled();

    await expect(async () => {
      await exportButton.click();
      await expect(
        page.getByRole("heading", { name: "Export Reports" }),
      ).toBeVisible({ timeout: 3000 });
    }).toPass({ timeout: 15000 });
  });

  test("can switch from cooling to heating", async ({ page }) => {
    // The Toggle buttons' visible text is "Cooling"/"Heating", but each has an
    // aria-label ("Toggle daily/weekly snapshot") that overrides it as the
    // accessible name, so locators must match on the aria-label instead.
    const coolingToggle = page.getByRole("button", {
      name: "Toggle daily snapshot",
    });
    const heatingToggle = page.getByRole("button", {
      name: "Toggle weekly snapshot",
    });

    await expect(coolingToggle).toHaveText("Cooling");
    await expect(heatingToggle).toHaveText("Heating");

    await expect(coolingToggle).toHaveAttribute("data-state", "on");
    await expect(heatingToggle).toHaveAttribute("data-state", "off");

    await heatingToggle.click();

    await expect(heatingToggle).toHaveAttribute("data-state", "on");
    await expect(coolingToggle).toHaveAttribute("data-state", "off");
  });

  test("date range filter applies a selected range", async ({ page }) => {
    // The date range popover renders taller than the default viewport, which
    // leaves its footer buttons out of the visible/clickable area.
    await page.setViewportSize({ width: 1280, height: 1000 });

    const dateRangeButton = page.locator("button").filter({
      has: page.locator("svg"),
    });
    const calendarTrigger = dateRangeButton.last();

    await calendarTrigger.click();

    await expect(
      page.getByRole("heading", { name: "Set Date Range" }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Last 7 Days" }).click();

    const applyButton = page.getByRole("button", { name: "Apply" });

    await expect(applyButton).toBeEnabled();
    await applyButton.click();

    await expect(
      page.getByRole("heading", { name: "Set Date Range" }),
    ).toBeHidden();

    await calendarTrigger.click();

    const startDateValue = page
      .getByText("Start Date")
      .locator("..")
      .locator("span")
      .last();
    const endDateValue = page
      .getByText("End Date")
      .locator("..")
      .locator("span")
      .last();

    await expect(startDateValue).not.toHaveText("MM/DD/YYYY");
    await expect(endDateValue).not.toHaveText("MM/DD/YYYY");
  });
});
