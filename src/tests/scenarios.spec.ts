// src/tests/scenarios.spec.ts
import { test, expect, type Page } from "@playwright/test";
import { scenarios, type Step } from "../data/formScenarios";

function resolveBaseUrl(): string {
  // 1) Highest priority: explicit BASE_URL env
  if (process.env.BASE_URL && process.env.BASE_URL.trim() !== "") {
    return process.env.BASE_URL.trim();
  }

  // 2) If running in development, assume local dev server
  if (process.env.NODE_ENV === "development") {
    return "http://localhost:3000";
  }

  // 3) Fallback: your production Vercel URL
  return "https://vajasaneyasandhya.vercel.app";
}

const BASE_URL = resolveBaseUrl();

async function runStep(page: Page, step: Step) {
  switch (step.type) {
    case "goto":
      await page.goto(BASE_URL + step.path);
      await page.waitForLoadState("networkidle");
      break;
    case "click":
      await page.getByTestId(step.testId).click();
      await page.waitForTimeout(200);
      break;
    case "fill":
      await page.getByTestId(step.testId).fill(step.value);
      break;
    case "expectVisible":
      await expect(page.getByTestId(step.testId)).toBeVisible();
      break;
  }
}

for (const s of scenarios) {
  test(s.id + " – " + s.label, async ({ page }) => {
    for (const step of s.steps) {
      await runStep(page, step);
    }
  });
}
