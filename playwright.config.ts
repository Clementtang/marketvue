import { defineConfig, devices } from "@playwright/test";

const PORT = 4173;
const baseURL = `http://localhost:${PORT}`;
const isCI = !!process.env.CI;

const desktop = { width: 1280, height: 900 };

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  // Data and dates are fixed, so a failure is a real one: never retry it away.
  retries: 0,
  reporter: isCI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL,
    locale: "en-US",
    timezoneId: "Asia/Taipei",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        viewport: desktop,
        // Locally, use the installed Chrome instead of downloading a browser.
        channel: isCI ? undefined : "chrome",
      },
    },
    // Clipboard rules differ per browser, so screenshots run in all of them.
    // CI only: these engines have to be downloaded.
    ...(isCI
      ? [
          {
            name: "webkit",
            testMatch: "screenshot.spec.ts",
            use: { ...devices["Desktop Safari"], viewport: desktop },
          },
          {
            name: "firefox",
            testMatch: "screenshot.spec.ts",
            use: { ...devices["Desktop Firefox"], viewport: desktop },
          },
        ]
      : []),
  ],
  webServer: {
    // Same-origin API URL: every API call is answered by e2e/fixtures.ts.
    command: `npx vite build --outDir dist-e2e && npx vite preview --outDir dist-e2e --port ${PORT} --strictPort`,
    env: { VITE_API_URL: baseURL },
    url: baseURL,
    reuseExistingServer: false,
  },
});
