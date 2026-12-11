import { defineConfig, devices } from "@playwright/test";
const baseURL = process.env.E2E_ORIGIN ?? "http://localhost:3102";
export default defineConfig({
  testDir: "./tests/e2e",
  workers: 1,
  fullyParallel: false,
  use: {
    baseURL,
    trace: "retain-on-failure",
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  projects: [
    {
      name: "desktop",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: "mobile",
      use: {
        ...devices["Pixel 5"],
        defaultBrowserType: "chromium",
        viewport: { width: 375, height: 812 },
      },
    },
  ],
  webServer: {
    command: "npm start",
    url: baseURL + "/api/v1/health",
    env: { PORT: new URL(baseURL).port, APP_ORIGIN: baseURL },
    reuseExistingServer: false,
  },
});
