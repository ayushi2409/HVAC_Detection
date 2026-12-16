import { Page, expect, test } from "@playwright/test";

// These specs only read data. Saving, deleting or resolving an insight would
// change live rules on the shared test account (a new insight is active
// immediately and can raise real alerts), so those flows stop at the cancel or
// submit-validation step.

const insightRows = (page: Page) =>
  page.locator(".ag-center-cols-container .ag-row");

const insightLink = (page: Page, rowIndex = 0) =>
  insightRows(page).nth(rowIndex).locator('[col-id="alert.name"] a');

// Required fields append " *" to their label, and "Type" is also a substring of
// other labels, so match the alert type select's label exactly.
const alertTypeSelect = (page: Page) => page.getByLabel(/^Type( \*)?$/);

// `LabeledSectionNext` renders a plain wrapper whose first child is a label
// span, not a landmark, so find the wrapper through its label.
const labeledSection = (page: Page, label: string) =>
  page.getByText(label, { exact: true }).locator("xpath=..");

async function gotoInsightList(page: Page) {
  // The list is server-rendered, then refetched on mount. The grid is keyed on
  // the fetch time, so it remounts (closing any open row menu) when that
  // refetch lands. Wait for it before interacting with the grid.
  const rulesRefetched = page
    .waitForResponse(
      (response) =>
        response.request().method() === "GET" &&
        new URL(response.url()).pathname.endsWith("/v3/rules"),
      { timeout: 20000 },
    )
    .catch(() => undefined);

  await page.goto("/insights");
  await rulesRefetched;
  await expect(
    page.getByRole("heading", { level: 1, name: "Insights" }),
  ).toBeVisible();
  await expect(insightRows(page).first()).toBeVisible();
}

async function openFirstRowMenu(page: Page) {
  // The actions column is the last one and may be virtualised out of view on
  // narrow viewports, so scroll the grid all the way right before using it.
  await page
    .locator(".ag-center-cols-viewport, .ag-body-horizontal-scroll-viewport")
    .evaluateAll((els) =>
      els.forEach((el) => {
        el.scrollLeft = el.scrollWidth;
      }),
    );

  await insightRows(page)
    .first()
    .locator('[col-id="actions"]')
    .getByRole("button")
    .click();
}

test.describe("insights", () => {
  test("insights page is reachable", async ({ page }) => {
    await page.goto("/insights");
    await expect(page).toHaveURL(/\/insights/);
    await expect(page.getByRole("heading", { name: "Insights" })).toBeVisible();
  });
});

test.describe("insight list", () => {
  test.beforeEach(async ({ page }) => {
    await gotoInsightList(page);
  });

  test("shows the insight table columns", async ({ page }) => {
    for (const header of ["Name", "Severity", "Dispatcher Action"]) {
      await expect(
        page.locator(".ag-header-cell-text", { hasText: header }).first(),
      ).toBeVisible();
    }

    expect(await insightRows(page).count()).toBeGreaterThan(0);
  });

  test("shows a known severity for every insight", async ({ page }) => {
    const severities = await insightRows(page)
      .locator('[col-id="alert.severity"]')
      .allInnerTexts();

    expect(severities.length).toBeGreaterThan(0);
    for (const severity of severities) {
      expect(severity.trim()).toMatch(/^(Stable|General|Moderate|Critical)$/);
    }
  });

  test("can open an insight's details from the list", async ({ page }) => {
    const link = insightLink(page);
    const insightName = (await link.innerText()).trim();

    await link.click();

    await expect(page).toHaveURL(/\/insights\/[^/]+$/);
    await expect(
      page.getByRole("heading", { level: 1, name: insightName }),
    ).toBeVisible();
    await expect(
      labeledSection(page, "...then, trigger the following alert"),
    ).toBeVisible();
    await expect(page.getByText("Alert Type:")).toBeVisible();
    await expect(page.getByText("Recommended Action:")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Recommendations" }),
    ).toBeVisible();
  });

  test("can open the edit form from the row menu", async ({ page }) => {
    const insightName = (await insightLink(page).innerText()).trim();

    await openFirstRowMenu(page);
    await page.getByRole("menuitem", { name: "Edit" }).click();

    await expect(page).toHaveURL(/\/insights\/[^/]+\/edit$/);
    await expect(
      page.getByRole("heading", { name: `Edit ${insightName} Insight` }),
    ).toBeVisible();
  });

  test("can cancel deleting an insight", async ({ page }) => {
    const insightName = (await insightLink(page).innerText()).trim();

    await openFirstRowMenu(page);
    await page.getByRole("menuitem", { name: "Delete" }).click();

    const dialog = page.getByRole("dialog", { name: "Delete Insight" });

    await expect(dialog).toBeVisible();
    await expect(
      dialog.getByText("Are you sure you want to delete this Insight?"),
    ).toBeVisible();

    // Confirmation stays disabled until the exact word is typed.
    const confirmButton = dialog.getByRole("button", { name: "Yes" });
    const confirmInput = dialog.getByLabel(
      "Type in the word 'DELETE' to confirm",
    );

    await expect(confirmButton).toBeDisabled();
    await confirmInput.fill("delete");
    await expect(confirmButton).toBeDisabled();
    await confirmInput.fill("DELETE");
    await expect(confirmButton).toBeEnabled();

    await dialog.getByRole("button", { name: "No" }).click();

    await expect(dialog).toBeHidden();
    await expect(insightLink(page)).toHaveText(insightName);
  });

  test("can cancel resolving all alerts for an insight", async ({ page }) => {
    await openFirstRowMenu(page);
    await page.getByRole("menuitem", { name: "Resolve all alerts" }).click();

    const dialog = page.getByRole("dialog", { name: "Resolve all alerts" });

    await expect(dialog).toBeVisible();
    await expect(
      dialog.getByText(
        "Are you sure you want to resolve all alerts for this Insight?",
      ),
    ).toBeVisible();
    await expect(
      dialog.getByText("This action cannot be undone."),
    ).toBeVisible();

    // `DialogClose` gives the text button aria-label="close", which overrides
    // its visible "Cancel" label, so match on the visible text.
    await dialog.getByRole("button").filter({ hasText: "Cancel" }).click();

    await expect(dialog).toBeHidden();
  });

  test("can navigate to the add insight form", async ({ page }) => {
    await page.getByRole("link", { name: "Add Insight" }).click();

    await expect(page).toHaveURL(/\/insights\/add$/);
    await expect(
      page.getByRole("heading", { name: "Add Insight" }),
    ).toBeVisible();
  });
});

test.describe("edit insight form", () => {
  test.beforeEach(async ({ page }) => {
    await gotoInsightList(page);
    await insightLink(page).click();
    await page.getByRole("button", { name: "Edit Insight" }).click();
    await expect(page).toHaveURL(/\/insights\/[^/]+\/edit$/);
  });

  test("is pre-filled with the insight's alert details", async ({ page }) => {
    const heading = page.getByRole("heading", {
      level: 1,
      name: /^Edit .+ Insight$/,
    });

    await expect(heading).toBeVisible();

    const insightName = (await heading.innerText())
      .replace(/^Edit /, "")
      .replace(/ Insight$/, "");

    await expect(page.getByLabel("Alert Name")).toHaveValue(insightName);
    await expect(
      page.getByLabel("Recommendation(s) for technician"),
    ).not.toHaveValue("");
  });

  test("only enables Update Insight once the form changes", async ({
    page,
  }) => {
    const updateButton = page.getByRole("button", { name: "Update Insight" });
    const alertName = page.getByLabel("Alert Name");

    await expect(updateButton).toBeDisabled();

    await alertName.fill(`${await alertName.inputValue()} (edited)`);

    // Not submitted: this only checks the dirty-state guard.
    await expect(updateButton).toBeEnabled();
  });

  test("requires an alert name", async ({ page }) => {
    await page.getByLabel("Alert Name").fill("");
    await page.getByRole("button", { name: "Update Insight" }).click();

    await expect(page.getByText("Alert name cannot be empty")).toBeVisible();
    await expect(page).toHaveURL(/\/insights\/[^/]+\/edit$/);
  });
});

test.describe("add insight form", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/insights/add");
    await expect(
      page.getByRole("heading", { name: "Add Insight" }),
    ).toBeVisible();
  });

  test("shows the condition and alert sections", async ({ page }) => {
    await expect(
      labeledSection(page, "If all of the following conditions are true"),
    ).toBeVisible();
    await expect(labeledSection(page, "Condition 1")).toBeVisible();
    await expect(
      labeledSection(page, "...then, trigger the following alert"),
    ).toBeVisible();

    for (const label of [
      "Alert Name",
      "Severity",
      "Suggested dispatcher action(s)",
      "Recommendation(s) for technician",
    ]) {
      await expect(page.getByLabel(label)).toBeVisible();
    }
    await expect(alertTypeSelect(page)).toBeVisible();

    await expect(
      page.getByRole("button", { name: "Save Insight" }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Reset" })).toBeVisible();
  });

  test("defaults the alert to General severity and Standard type", async ({
    page,
  }) => {
    await expect(page.getByLabel("Severity")).toContainText("General");
    await expect(alertTypeSelect(page)).toContainText("Standard");
  });

  test("requires the alert name and recommendations", async ({ page }) => {
    await page.getByRole("button", { name: "Save Insight" }).click();

    await expect(page.getByText("Alert name cannot be empty")).toBeVisible();
    await expect(
      page.getByText("Alert recommendations cannot be empty"),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/insights\/add$/);
  });

  test("can pick a severity", async ({ page }) => {
    await page.getByLabel("Severity").click();
    await page.getByRole("option", { name: "Critical" }).click();

    await expect(page.getByLabel("Severity")).toContainText("Critical");
  });

  test("can add and remove a condition", async ({ page }) => {
    await page.getByRole("button", { name: "Add Condition" }).click();

    const secondCondition = labeledSection(page, "Condition 2");

    await expect(secondCondition).toBeVisible();

    await secondCondition
      .getByRole("button", { name: "Remove this condition" })
      .click();

    await expect(secondCondition).toBeHidden();
    await expect(labeledSection(page, "Condition 1")).toBeVisible();
  });

  test("can add and remove a set", async ({ page }) => {
    await page.getByRole("button", { name: "Add Set" }).click();

    const secondSet = labeledSection(
      page,
      "and if all of the conditions in 2nd set are true",
    );

    await expect(secondSet).toBeVisible();
    await expect(page.getByLabel("Set conditional operator")).toBeVisible();

    await page.getByRole("button", { name: "Remove set" }).click();

    await expect(secondSet).toBeHidden();
    await expect(page.getByLabel("Set conditional operator")).toBeHidden();
  });

  test("can add and remove a cycle", async ({ page }) => {
    const addCycle = page.getByRole("button", { name: "Add cycle" });

    await addCycle.click();

    const cycle = labeledSection(page, "...and occurs at least");

    await expect(cycle).toBeVisible();
    await expect(cycle.getByLabel("Frequency")).toBeVisible();
    await expect(cycle.getByLabel(/^Duration( \*)?$/)).toBeVisible();
    // Only one cycle is allowed.
    await expect(addCycle).toBeDisabled();

    await cycle.getByRole("button", { name: "Remove cycle" }).click();

    await expect(cycle).toBeHidden();
    await expect(addCycle).toBeEnabled();
  });

  test("reset clears entered values", async ({ page }) => {
    const alertName = page.getByLabel("Alert Name");
    const recommendations = page.getByLabel("Recommendation(s) for technician");

    await alertName.fill("Unsaved test insight");
    await recommendations.fill("Unsaved recommendation");
    await page.getByRole("button", { name: "Add Condition" }).click();

    await page.getByRole("button", { name: "Reset" }).click();

    await expect(alertName).toHaveValue("");
    await expect(recommendations).toHaveValue("");
    await expect(labeledSection(page, "Condition 2")).toBeHidden();
  });
});
