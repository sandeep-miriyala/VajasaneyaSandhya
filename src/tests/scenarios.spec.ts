// src/tests/scenarios.spec.ts
import { test, expect, type Page } from "@playwright/test";
import { scenarios, type Step } from "../data/formScenarios";

async function runStep(page: Page, step: Step) {
  switch (step.type) {
    case "goto":
      await page.goto("http://localhost:3000" + step.path);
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
