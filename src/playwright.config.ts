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

  use: {
    baseURL,
    headless: true,
  },
});
