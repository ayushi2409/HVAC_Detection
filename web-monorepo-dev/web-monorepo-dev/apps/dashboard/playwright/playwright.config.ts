import path from "path";
import { defineConfig, devices } from "@playwright/test";
import dotenv from "dotenv";

dotenv.config({ path: path.resolve(__dirname, ".env") });

const baseURL = process.env.BASE_URL || "https://dashboard.stg.nclarity.com";
const headless = process.env.HEADLESS !== "false";
const slowMotionDelay = Number(process.env.SLOW_MO || 0);
const timeout = Number(process.env.TIMEOUT || 60000);
const workers = process.env.WORKERS ? Number(process.env.WORKERS) : undefined;

export default defineConfig({
  testDir: ".",
  testMatch: /.*\.spec\.ts/,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : workers,
  timeout,
  expect: {
    timeout: 15000,
  },
  reporter: process.env.CI
    ? [["blob"], ["list"]]
    : [["html", { open: "never" }], ["list"]],
  use: {
    baseURL,
    headless,
    launchOptions: {
      slowMo: slowMotionDelay,
    },
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    navigationTimeout: 90000,
    actionTimeout: 30000,
  },
  projects: [
    {
      name: "auth-setup",
      testDir: ".",
      testMatch: /auth\.setup\.ts/,
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "authenticated",
      testDir: ".",
      testIgnore: /login\.spec\.ts/,
      dependencies: ["auth-setup"],
      use: {
        ...devices["Desktop Chrome"],
        storageState: ".auth/user.json",
      },
    },
    {
      name: "login",
      testDir: ".",
      testMatch: /login\.spec\.ts/,
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
