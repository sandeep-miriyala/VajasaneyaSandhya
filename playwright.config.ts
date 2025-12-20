import { defineConfig } from "@playwright/test";

const baseURL =
  process.env.PLAYWRIGHT_BASE_URL || "http://localhost:3000";

export default defineConfig({
  testDir: "./src/tests",

  // 🔥 THIS IS THE MISSING PART
  reporter: [["json", { outputFile: "playwright-report.json" }]],

  use: {
    baseURL,
    headless: true,
  },
});
