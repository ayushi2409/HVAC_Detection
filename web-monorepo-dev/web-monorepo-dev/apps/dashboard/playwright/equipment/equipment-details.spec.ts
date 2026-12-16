import { expect, test } from "@playwright/test";

test.describe("equipment details page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/equipment");
    await page.waitForSelector(".ag-center-cols-container .ag-row");

    const firstEquipmentLink = page
      .locator('.ag-center-cols-container [col-id="equipmentName"] a')
      .first();
    const equipmentName = (await firstEquipmentLink.innerText()).trim();

    await firstEquipmentLink.click();
    await expect(page).toHaveURL(/\/equipment\/[^/]+\/details/);
    await expect(
      page.getByRole("heading", { level: 1, name: equipmentName }),
    ).toBeVisible();
  });

  test("shows the system profile details", async ({ page }) => {
    await expect(
      page.getByRole("heading", { name: "System Profile" }),
    ).toBeVisible();

    const systemProfileLabels = [
      "Building",
      "Area served",
      "System type",
      "Cooling capacity",
      "Refrigerant",
      "Condenser type",
      "Condenser voltage",
      "Indoor metering device",
      "Furnace type",
      "Heating capacity",
    ];

    for (const label of systemProfileLabels) {
      await expect(page.locator("dl", { hasText: label })).toBeVisible();
    }
  });

  test("can switch between circuits when more than one is available", async ({
    page,
  }) => {
    const circuitSelect = page.getByRole("combobox", { name: /Circuit 1/ });

    if ((await circuitSelect.count()) === 0) {
      test.skip(true, "no circuit selector present for this equipment");
    }

    await circuitSelect.click();
    const secondCircuitOption = page.getByRole("option", {
      name: "Circuit 2",
    });

    if ((await secondCircuitOption.count()) === 0) {
      test.skip(true, "this equipment only has a single circuit");
    }

    await secondCircuitOption.click();
    await expect(
      page.getByRole("combobox", { name: /Circuit 2/ }),
    ).toBeVisible();
  });

  // test("shows whether it is displaying live or last call data", async ({
  //   page,
  // }) => {
  //   const liveDataButton = page.getByRole("button", {
  //     name: "See Last Call Data",
  //   });
  //   const lastCallDataButton = page.getByRole("button", {
  //     name: "See Live Data",
  //   });
  //
  //   const isLive = await liveDataButton.isVisible().catch(() => false);
  //   const isLastCall = await lastCallDataButton
  //     .isVisible()
  //     .catch(() => false);
  //
  //   expect(isLive || isLastCall).toBe(true);
  //
  //   if (isLive) {
  //     await expect(
  //       page.getByText("Seeing live data, no last call data available."),
  //     ).toBeVisible();
  //     await expect(liveDataButton).toBeDisabled();
  //   } else {
  //     await expect(page.getByText("Seeing last call data.")).toBeVisible();
  //     await expect(lastCallDataButton).toBeDisabled();
  //   }
  // });
});

test.describe("equipment notes", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/equipment");
    await page.waitForSelector(".ag-center-cols-container .ag-row");

    const firstEquipmentLink = page
      .locator('.ag-center-cols-container [col-id="equipmentName"] a')
      .first();

    await firstEquipmentLink.click();
    await expect(page).toHaveURL(/\/equipment\/[^/]+\/details/);

    await expect(page.getByRole("heading", { name: "Notes" })).toBeVisible();
  });

  // test("can add a note", async ({ page }) => {
  //   const noteTitle = `Playwright test note ${Date.now()}`;
  //   const noteContent = "This note was added by an automated test.";
  //
  //   const addNoteButton = page
  //     .getByRole("heading", { name: "Notes" })
  //     .locator("..")
  //     .getByRole("button");
  //   await addNoteButton.click();
  //
  //   await expect(
  //     page.getByRole("heading", { name: "Add Note" }),
  //   ).toBeVisible();
  //
  //   await page.getByLabel("Title").fill(noteTitle);
  //   await page.getByRole("textbox").last().fill(noteContent);
  //
  //   await page.getByRole("button", { name: "Save" }).click();
  //
  //   await expect(page.getByRole("heading", { name: "Add Note" })).toBeHidden();
  //   await expect(page.getByText(noteTitle)).toBeVisible();
  // });

  test("shows a validation error when saving a note without content", async ({
    page,
  }) => {
    const addNoteButton = page
      .getByRole("heading", { name: "Notes" })
      .locator("..")
      .getByRole("button");

    await addNoteButton.click();

    await expect(page.getByRole("heading", { name: "Add Note" })).toBeVisible();

    await page.getByLabel("Title").fill("Missing content test");
    await page.getByRole("button", { name: "Save" }).click();

    await expect(page.getByText("Content is required")).toBeVisible();
  });
});

test.describe("equipment insights", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/equipment");
    await page.waitForSelector(".ag-center-cols-container .ag-row");

    const firstEquipmentLink = page
      .locator('.ag-center-cols-container [col-id="equipmentName"] a')
      .first();

    await firstEquipmentLink.click();
    await expect(page).toHaveURL(/\/equipment\/[^/]+\/details/);
  });

  test("can view insight history", async ({ page }) => {
    await page.getByRole("button", { name: "View History" }).click();

    const dialog = page.getByRole("dialog").filter({
      has: page.getByText("Insight History"),
    });

    await expect(dialog).toBeVisible();

    const hasEmptyState = await dialog
      .getByText(
        "There are no insights for this equipment yet. Insights are generated when the equipment is in an abnormal state.",
      )
      .isVisible()
      .catch(() => false);

    if (!hasEmptyState) {
      await expect(dialog.locator("li, p").first()).toBeVisible();
    }

    await dialog.getByRole("button").first().click();
    await expect(dialog).toBeHidden();
  });
});

async function scrollUntilVisible(
  page: import("@playwright/test").Page,
  locator: import("@playwright/test").Locator,
) {
  for (let i = 0; i < 20; i++) {
    if (await locator.isVisible().catch(() => false)) {
      await locator.scrollIntoViewIfNeeded();

      return;
    }
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(250);
  }
  await locator.scrollIntoViewIfNeeded();
}

test.describe("equipment charts", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/equipment");
    await page.waitForSelector(".ag-center-cols-container .ag-row");

    const firstEquipmentLink = page
      .locator('.ag-center-cols-container [col-id="equipmentName"] a')
      .first();

    await firstEquipmentLink.click();
    await expect(page).toHaveURL(/\/equipment\/[^/]+\/details/);
  });

  test("all three charts are visible", async ({ page }) => {
    const chartTitles = ["Vapor Chart", "Air Chart", "Electrical Chart"];

    for (const title of chartTitles) {
      const heading = page.getByRole("heading", { level: 3, name: title });

      await scrollUntilVisible(page, heading);
      await expect(heading).toBeVisible();
    }
  });

  test("can view charts by hour, day, and week", async ({ page }) => {
    const vaporChartHeading = page.getByRole("heading", {
      level: 3,
      name: "Vapor Chart",
    });

    await scrollUntilVisible(page, vaporChartHeading);

    const hourOption = page.getByRole("radio", { name: "Hour" }).first();
    const dayOption = page.getByRole("radio", { name: "Day" }).first();
    const weekOption = page.getByRole("radio", { name: "Week" }).first();

    await hourOption.click();
    await expect(hourOption).toHaveAttribute("aria-checked", "true");

    await dayOption.click();
    await expect(dayOption).toHaveAttribute("aria-checked", "true");
    await expect(hourOption).toHaveAttribute("aria-checked", "false");

    await weekOption.click();
    await expect(weekOption).toHaveAttribute("aria-checked", "true");
    await expect(dayOption).toHaveAttribute("aria-checked", "false");
  });

  test("changing the range on one chart updates all three charts", async ({
    page,
  }) => {
    const electricalChartHeading = page.getByRole("heading", {
      level: 3,
      name: "Electrical Chart",
    });

    await scrollUntilVisible(page, electricalChartHeading);

    const vaporChartHeading = page.getByRole("heading", {
      level: 3,
      name: "Vapor Chart",
    });

    await scrollUntilVisible(page, vaporChartHeading);

    await page.getByRole("radio", { name: "Week" }).first().click();

    const weekOptions = page.getByRole("radio", { name: "Week" });
    const count = await weekOptions.count();

    expect(count).toBe(3);

    for (let i = 0; i < count; i++) {
      await expect(weekOptions.nth(i)).toHaveAttribute("aria-checked", "true");
    }
  });

  test("can select a custom date range", async ({ page }) => {
    const vaporChartHeading = page.getByRole("heading", {
      level: 3,
      name: "Vapor Chart",
    });

    await scrollUntilVisible(page, vaporChartHeading);

    await page.getByRole("radio", { name: "Custom" }).first().click();

    const applyButton = page.getByRole("button", { name: "Apply" }).first();

    await expect(applyButton).toBeVisible();

    await applyButton.click();

    await expect(
      page.getByRole("radio", { name: "Custom" }).first(),
    ).toHaveAttribute("aria-checked", "true");
  });
});
