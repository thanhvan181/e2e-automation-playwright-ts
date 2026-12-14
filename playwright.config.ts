import {
  defineConfig,
  devices,
  type ReporterDescription,
} from "@playwright/test";
import { env } from "./src/config/env";
import { STORAGE_STATE_PATH, TIMEOUTS } from "./src/config/constants";

const reporters: ReporterDescription[] = [
  ["list"],
  ["html", { outputFolder: "playwright-report", open: "never" }],
  ["junit", { outputFile: "reports/junit-results.xml" }],
];

if (env.isCI) {
  // Inline failure annotations directly on the GitHub pull request diff.
  reporters.push(["github"]);
}

export default defineConfig({
  testDir: "./tests",
  outputDir: "./test-results",
  timeout: TIMEOUTS.test,
  expect: { timeout: TIMEOUTS.expect },

  fullyParallel: true,
  forbidOnly: env.isCI, // Fail the CI build if a `test.only` was committed by mistake.
  retries: env.isCI ? 2 : 0,
  workers: env.isCI ? 2 : undefined,
  reporter: reporters,

  use: {
    baseURL: env.baseUrl,
    // SauceDemo exposes `data-test` attributes, so `getByTestId()` targets them directly.
    testIdAttribute: "data-test",
    headless: true,
    actionTimeout: TIMEOUTS.action,
    navigationTimeout: TIMEOUTS.navigation,

    // Debug artifacts are kept only when a test fails.
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    trace: "retain-on-failure",
  },

  projects: [
    {
      name: "setup",
      testMatch: /.*\.setup\.ts/,
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], storageState: STORAGE_STATE_PATH },
      dependencies: ["setup"],
    },
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"], storageState: STORAGE_STATE_PATH },
      dependencies: ["setup"],
    },
  ],
});
