import { defineConfig } from "@playwright/test";

const baseURL =
  process.env.PLAYWRIGHT_BASE_URL || "http://localhost:3000";

export default defineConfig({
  testDir: "./src/tests",
  // ✅ ONLY ritual tests
  testMatch: ['**/ritual.e2e.spec.ts'],
  // ✅ IMPORTANT: write JSON to public folder
  reporter: [["json", { outputFile: "public/e2e/playwright-report.json" }]],

  use: {
    baseURL,
    headless: true,
  },
});
