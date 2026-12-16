import { test as setup } from "@playwright/test";

const authFile = ".auth/user.json";

setup("authenticate", async ({ page }) => {
  await page.goto("/login");
  await page.fill('input[name="username"]', process.env.USERNAME ?? "");
  await page.fill('input[name="password"]', process.env.PASSWORD ?? "");
  await page.click('[data-testid="login-button"]');
  await page.waitForURL(/\/equipment/);

  await page.context().storageState({ path: authFile });
});
