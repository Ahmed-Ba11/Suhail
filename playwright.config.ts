import { defineConfig, devices } from "@playwright/test";

/**
 * Safari is the reference browser: every E2E/System test must pass on WebKit with iPhone emulation.
 * Chromium is a secondary check only and is never sufficient on its own.
 * Google/Gemini keys are blanked for the server so runs are deterministic and free (fallback paths);
 * live-key checks live in tests/live and tests/evals.
 */
const PORT = 3100;
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  workers: 2, // one next-start server: more workers starve page loads (timeouts), measured 2026-12-03
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: { baseURL: `http://localhost:${PORT}`, locale: "ar-SA", timezoneId: "Asia/Riyadh", trace: "retain-on-failure" },
  projects: [
    { name: "webkit-iphone", use: { ...devices["iPhone 17"] } },
    { name: "chromium-secondary", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: `npm run start -- -p ${PORT}`,
    url: `http://localhost:${PORT}/~offline`,
    reuseExistingServer: false, // a stale server with other env/build must never be reused
    timeout: 120_000,
    env: { SUHAIL_EXTERNAL: "off", SUHAIL_DEV_PAGES: "1" }, // dev pages only for the design-system snapshots
  },
});
