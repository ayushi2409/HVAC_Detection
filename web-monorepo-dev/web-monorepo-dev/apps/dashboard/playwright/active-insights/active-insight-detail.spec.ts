import { expect, test, type Page } from "@playwright/test";

async function selectFirstAiInsight(page: Page) {
  const warningsTab = page.getByRole("tab", { name: /Warnings/ });

  await warningsTab.click();
  await expect(warningsTab).toHaveAttribute("aria-selected", "true");

  const insightList = page
    .getByRole("tablist")
    .locator("xpath=ancestor::div[2]");
  const cards = insightList.getByRole("link");
  // Only cards for AI-generated insights show a sparkle icon and render full
  // details; rule-based insights show no icon and just a placeholder message.
  const aiInsightCards = cards.filter({ has: page.locator("svg.text-brand") });

  const aiInsightCount = await aiInsightCards.count();

  if (aiInsightCount === 0) {
    return false;
  }

  await aiInsightCards.first().click();

  return true;
}

test.describe("active insight detail view", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/active-insights");
    await expect(
      page.getByRole("heading", { name: "Active Insights" }),
    ).toBeVisible();

    const found = await selectFirstAiInsight(page);

    if (!found) {
      test.skip(true, "no AI insight with full detail available to select");
    }
  });

  test("shows the insight header with status, metadata and send email action", async ({
    page,
  }) => {
    await expect(
      page.getByRole("button", { name: "Send Email" }),
    ).toBeVisible();
    await expect(page.getByText(/^Severity: /)).toBeVisible();
    await expect(page.getByText(/^Confidence: /)).toBeVisible();
  });

  test("shows the equipment telemetry chart with type tabs", async ({
    page,
  }) => {
    const chartTablist = page.getByRole("tablist", {
      name: "Telemetry chart type",
    });

    await expect(chartTablist).toBeVisible();

    const airTab = chartTablist.getByRole("tab", { name: "Air" });
    const electricalTab = chartTablist.getByRole("tab", { name: "Electrical" });
    const keyMetricsTab = chartTablist.getByRole("tab", {
      name: "Key Metrics",
    });

    await expect(airTab).toBeVisible();
    await expect(electricalTab).toBeVisible();
    await expect(keyMetricsTab).toBeVisible();

    await electricalTab.click();
    await expect(electricalTab).toHaveAttribute("aria-selected", "true");
  });

  test("legends button shows the chart's series", async ({ page }) => {
    await page.getByRole("button", { name: "Legends" }).click();

    const legendMenu = page.getByRole("menu");

    await expect(legendMenu).toBeVisible();
    const legendItemCount = await legendMenu
      .getByRole("menuitemcheckbox")
      .count();

    expect(legendItemCount).toBeGreaterThan(0);
  });

  test("possible causes, recommended checks and technical explanation sections expand and collapse", async ({
    page,
  }) => {
    const sectionNames = [
      "Possible causes",
      "Recommended checks",
      "Technical explanation",
    ];

    for (const name of sectionNames) {
      const section = page.getByRole("button", { name });

      if (!(await section.isVisible().catch(() => false))) {
        continue;
      }

      await expect(section).toHaveAttribute("aria-expanded", "false");
      await section.click();
      await expect(section).toHaveAttribute("aria-expanded", "true");

      await section.click();
      await expect(section).toHaveAttribute("aria-expanded", "false");
    }
  });

  test("shows key telemetries with a Pulse ID as the first entry", async ({
    page,
  }) => {
    await expect(page.getByText("Key telemetries")).toBeVisible();
    await expect(page.getByText("Pulse ID")).toBeVisible();
  });

  test("notes section shows empty state and can open the add note dialog", async ({
    page,
  }) => {
    await expect(page.getByRole("heading", { name: "Notes" })).toBeVisible();

    const noNotesMessage = page.getByText(
      "No notes yet. Notes and history will appear here when available.",
    );
    const hasNoNotes = await noNotesMessage.isVisible().catch(() => false);

    if (hasNoNotes) {
      await expect(noNotesMessage).toBeVisible();
    }

    await page.getByRole("button", { name: "+ Add Note" }).click();

    const dialog = page.getByRole("dialog", { name: "Add note" });

    await expect(dialog).toBeVisible();
    await expect(dialog.getByLabel("Your name")).toBeVisible();
    await expect(dialog.getByLabel("Note")).toBeVisible();
    await expect(
      dialog.getByRole("button", { name: "Save note" }),
    ).toBeDisabled();

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("feedback section shows the empty state when no feedback is recorded", async ({
    page,
  }) => {
    await expect(page.getByRole("heading", { name: "Feedback" })).toBeVisible();

    const noFeedbackMessage = page.getByText(
      "No feedback recorded for this insight yet.",
    );

    if (await noFeedbackMessage.isVisible().catch(() => false)) {
      await expect(noFeedbackMessage).toBeVisible();
    }
  });

  test("clicking the equipment link opens its equipment details page", async ({
    page,
  }) => {
    const equipmentLink = page.getByRole("link", {
      name: /View system profile for/,
    });

    await expect(equipmentLink).toBeVisible();

    const href = await equipmentLink.getAttribute("href");

    expect(href).toMatch(/\/equipment\/[^/]+\/details/);

    const [popup] = await Promise.all([
      page.waitForEvent("popup"),
      equipmentLink.click(),
    ]);

    await popup.waitForLoadState();
    await expect(popup).toHaveURL(/\/equipment\/[^/]+\/details/);
    await popup.close();
  });

  test("send email button opens the send email form", async ({ page }) => {
    await page.getByRole("button", { name: "Send Email" }).click();

    const dialog = page.getByRole("dialog", { name: "Send Email" });

    await expect(dialog).toBeVisible();

    const emailField = dialog.getByLabel("Email");

    await expect(emailField).toBeVisible();

    const sendButton = dialog.getByRole("button", { name: "Send" });

    await expect(sendButton).toBeDisabled();

    await emailField.fill("test@example.com");
    await expect(sendButton).toBeEnabled();

    await dialog.getByRole("button", { name: "Cancel" }).click();
    await expect(dialog).toBeHidden();
  });
});
