import { expect, test } from "@playwright/test";

test.describe("login", () => {
  test("login page is reachable", async ({ page }) => {
    await page.goto("/login");
    await expect(page).toHaveURL(/.+/);
  });

  test("login with valid credentials", async ({ page }) => {
    const username = process.env.USERNAME;
    const password = process.env.PASSWORD;

    await page.goto("/login");
    await page.fill('input[name="username"]', username ?? "");
    await page.fill('input[name="password"]', password ?? "");
    await page.click('[data-testid="login-button"]');
    await page.waitForURL(/\/equipment/);
    await expect(page).toHaveURL(/\/equipment/);
  });
});
