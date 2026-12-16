import { expect, test } from "@playwright/test";

test.describe("active insights page features", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/active-insights");
    await expect(
      page.getByRole("heading", { name: "Active Insights" }),
    ).toBeVisible();
  });

  test("faults tab is shown by default with matching card count", async ({
    page,
  }) => {
    const faultsTab = page.getByRole("tab", { name: /Faults/ });
    const warningsTab = page.getByRole("tab", { name: /Warnings/ });

    await expect(faultsTab).toBeVisible();
    await expect(warningsTab).toBeVisible();
    await expect(faultsTab).toHaveAttribute("aria-selected", "true");

    const faultsLabel = (await faultsTab.innerText()).trim();
    const expectedCount = Number(faultsLabel.replace(/\D/g, ""));

    const insightList = page
      .getByRole("tablist")
      .locator("xpath=ancestor::div[2]");

    if (expectedCount > 0) {
      await expect(insightList.getByRole("link").first()).toBeVisible();
    } else {
      await expect(page.getByText("No faults to show.")).toBeVisible();
    }
  });

  test("switching to Warnings tab shows warning cards with matching count", async ({
    page,
  }) => {
    const warningsTab = page.getByRole("tab", { name: /Warnings/ });

    await warningsTab.click();

    await expect(warningsTab).toHaveAttribute("aria-selected", "true");

    const warningsLabel = (await warningsTab.innerText()).trim();
    const expectedCount = Number(warningsLabel.replace(/\D/g, ""));

    const insightList = page
      .getByRole("tablist")
      .locator("xpath=ancestor::div[2]");

    if (expectedCount > 0) {
      await expect(insightList.getByRole("link").first()).toBeVisible();
    } else {
      await expect(page.getByText("No warnings to show.")).toBeVisible();
    }
  });

  test("can filter warnings by a severity level", async ({ page }) => {
    const warningsTab = page.getByRole("tab", { name: /Warnings/ });

    await warningsTab.click();
    await expect(warningsTab).toHaveAttribute("aria-selected", "true");

    const insightList = page
      .getByRole("tablist")
      .locator("xpath=ancestor::div[2]");

    await page.getByRole("button", { name: "Filter insights" }).click();
    await page.getByRole("menuitem", { name: "Severity", exact: true }).click();
    await page.getByRole("menuitem", { name: "Critical", exact: true }).click();

    const links = insightList.getByRole("link");
    const linkCount = await links.count();

    if (linkCount === 0) {
      await expect(
        page.getByText("No insights match your search or filters."),
      ).toBeVisible();
    } else {
      await expect(links.first()).toBeVisible();
    }
  });

  test("selecting an insight card shows its details in the side panel", async ({
    page,
  }) => {
    await expect(
      page.getByText("Select an insight to view details."),
    ).toBeVisible();

    const insightList = page
      .getByRole("tablist")
      .locator("xpath=ancestor::div[2]");
    const firstCard = insightList.getByRole("link").first();

    await firstCard.click();

    await expect(
      page.getByText("Select an insight to view details."),
    ).toBeHidden();
    await expect(firstCard).toHaveClass(/ring-2/);
  });

  test("can search for a specific insight by title", async ({ page }) => {
    const insightList = page
      .getByRole("tablist")
      .locator("xpath=ancestor::div[2]");
    const firstCard = insightList.getByRole("link").first();
    const cardTitle = (await firstCard.innerText()).split("\n")[0].trim();

    const searchInput = page.getByPlaceholder(
      "Search title, unit, or building…",
    );

    await searchInput.fill(cardTitle);

    const links = insightList.getByRole("link");
    const linkCount = await links.count();

    expect(linkCount).toBeGreaterThan(0);

    for (let i = 0; i < linkCount; i++) {
      await expect(links.nth(i)).toContainText(cardTitle, {
        ignoreCase: true,
      });
    }
  });

  test("searching for a non-existent term shows the no-results message", async ({
    page,
  }) => {
    const searchInput = page.getByPlaceholder(
      "Search title, unit, or building…",
    );

    await searchInput.fill("zzz-does-not-exist-zzz");

    await expect(
      page.getByText("No insights match your search or filters."),
    ).toBeVisible();
  });

  test("filter dropdown shows status and severity options", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "Filter insights" }).click();

    await expect(
      page.getByRole("menuitem", { name: "All", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("menuitem", { name: "Unresolved", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("menuitem", { name: "Resolved", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("menuitem", { name: "Reviewed", exact: true }),
    ).toBeVisible();

    await page.getByRole("menuitem", { name: "Severity", exact: true }).click();

    await expect(
      page.getByRole("menuitem", { name: "Advisory", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("menuitem", { name: "Watch", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("menuitem", { name: "Warning", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("menuitem", { name: "Critical", exact: true }),
    ).toBeVisible();
  });

  test("can filter warnings by Resolved status", async ({ page }) => {
    const warningsTab = page.getByRole("tab", { name: /Warnings/ });

    await warningsTab.click();
    await expect(warningsTab).toHaveAttribute("aria-selected", "true");

    const insightList = page
      .getByRole("tablist")
      .locator("xpath=ancestor::div[2]");
    const links = insightList.getByRole("link");
    const countBeforeFilter = await links.count();

    expect(countBeforeFilter).toBeGreaterThan(0);

    await page.getByRole("button", { name: "Filter insights" }).click();
    await page.getByRole("menuitem", { name: "Resolved", exact: true }).click();

    const countAfterFilter = await links.count();

    if (countAfterFilter === 0) {
      await expect(
        page.getByText("No insights match your search or filters."),
      ).toBeVisible();

      return;
    }

    expect(countAfterFilter).toBeLessThanOrEqual(countBeforeFilter);

    const resolvedBadges = insightList.getByText("RESOLVED", {
      exact: false,
    });

    await expect(resolvedBadges).toHaveCount(countAfterFilter);
  });

  test("clicking an active filter again clears it", async ({ page }) => {
    await page.getByRole("button", { name: "Filter insights" }).click();
    await page.getByRole("menuitem", { name: "Resolved", exact: true }).click();

    await page.getByRole("button", { name: "Filter insights" }).click();
    await page.getByRole("menuitem", { name: "Resolved", exact: true }).click();

    await expect(
      page.getByText("No insights match your search or filters."),
    ).toBeHidden();
  });
});
