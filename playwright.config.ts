import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end and accessibility checks, run against a production build.
 *
 *   npm run test:e2e           build, start on port 3100 and run every check
 *   npm run test:e2e -- --ui   the same, in Playwright's interactive runner
 *
 * The first time on a new machine, install the browser: npx playwright install chromium
 */
const port = Number(process.env.E2E_PORT ?? 3100);

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: `http://localhost:${port}`,
    // Traces cost a lot of CPU; turn them on when debugging a failure: --trace on
    trace: "off",
  },
  projects: [
    { name: "phone", use: { ...devices["Pixel 7"] } },
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
  ],
  webServer: {
    // A database of its own, emptied first, so tests start from the samples
    // alone and never touch the one you use with npm run dev.
    command: `node -e "require('fs').rmSync('.data/e2e',{recursive:true,force:true})" && npm run build && npm run start -- --port ${port}`,
    env: { SHAADIVERSE_DATA_DIR: ".data/e2e" },
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
  },
});
