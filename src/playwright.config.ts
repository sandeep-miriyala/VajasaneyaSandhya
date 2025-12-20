// playwright.config.ts
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./src/tests",
  use: {
    baseURL: "http://localhost:3000", // Next.js dev server
    headless: true,
  },
});
// To run tests, ensure your Next.js app is running on localhost:3000
// You can start it with `npm run dev` or `yarn dev`