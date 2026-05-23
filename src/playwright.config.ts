// playwright.config.ts
import { defineConfig } from "@playwright/test";

/**
 * Priority:
 * 1. PLAYWRIGHT_BASE_URL (if set)
 * 2. localhost:3000 (default dev)
 */
const baseURL =
  process.env.PLAYWRIGHT_BASE_URL || "http://localhost:3000";

export default defineConfig({
  testDir: "./src/tests",
  // Run all spec files by default
  testMatch: ["**/*.spec.ts"],
  // Ensure reporter writes to public/e2e for the UI
  reporter: [["json", { outputFile: "public/e2e/playwright-report.json" }]],

  use: {
    baseURL,
    headless: true,
  },
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: true,
    timeout: 120000,
  },
});
