import { test, expect } from "@playwright/test";

/**
 * tests/panchanga.spec.ts
 * =============================================================
 * E2E coverage for the Panchangam Finder & Test Runner page.
 *
 * SCOPE NOTE: this suite tests UI BEHAVIOR (selections update state,
 * results render, reset works, PDF download fires) — it does NOT
 * assert that the panchangam DATES SHOWN are astronomically correct.
 * No independent ground-truth panchangam is available to this test
 * suite to compare against; see the component's own header comment
 * for the same caveat applied to its "PASSED/FAILED" labels.
 *
 * Assumes the app is running at the URL configured in
 * playwright.config.ts (baseURL), on a route that renders
 * <PanchangaFinderAndTester /> — adjust PAGE_PATH below to match
 * wherever you actually mount it (e.g. "/panchangam-finder").
 */

const PAGE_PATH = "/panchangam-finder";

test.describe("Panchangam Finder & Test Runner", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(PAGE_PATH);
  });

  test("renders all four dropdowns with correct default values", async ({ page }) => {
    await expect(page.getByTestId("select-samvatsara")).toHaveValue("క్రోధి");
    await expect(page.getByTestId("select-masa")).toHaveValue("శ్రావణము");
    await expect(page.getByTestId("select-paksha")).toHaveValue("శుక్ల పక్షం");
    await expect(page.getByTestId("select-tithi")).toHaveValue("ఏకాదశి");
  });

  test("Samvatsara dropdown has exactly 60 options and no 'నామ సంవత్సరం' suffix", async ({ page }) => {
    const options = page.getByTestId("select-samvatsara").locator("option");
    await expect(options).toHaveCount(60);

    const firstOptionText = await options.first().textContent();
    const lastOptionText = await options.last().textContent();
    expect(firstOptionText).toBe("ప్రభవ");
    expect(lastOptionText).toBe("అక్షయ");

    // Explicit check that the forbidden suffix is nowhere in the list
    const allText = await options.allTextContents();
    for (const text of allText) {
      expect(text).not.toContain("నామ సంవత్సరం");
    }
  });

  test("Masa dropdown has exactly 12 options", async ({ page }) => {
    await expect(page.getByTestId("select-masa").locator("option")).toHaveCount(12);
  });

  test("Paksha dropdown has exactly 2 options", async ({ page }) => {
    const options = page.getByTestId("select-paksha").locator("option");
    await expect(options).toHaveCount(2);
    await expect(options.nth(0)).toHaveText("శుక్ల పక్షం");
    await expect(options.nth(1)).toHaveText("కృష్ణ పక్షం");
  });

  test("Tithi dropdown has exactly 15 options", async ({ page }) => {
    await expect(page.getByTestId("select-tithi").locator("option")).toHaveCount(15);
  });

  test("selecting a combination and searching shows a result or a not-found message", async ({ page }) => {
    await page.getByTestId("select-samvatsara").selectOption("విశ్వావసు");
    await page.getByTestId("select-masa").selectOption("ఆషాఢము");
    await page.getByTestId("select-paksha").selectOption("శుక్ల పక్షం");
    await page.getByTestId("select-tithi").selectOption("తదియ");

    await page.getByTestId("btn-search").click();

    // The lookup does real computation and may take a moment.
    await expect(page.getByTestId("lookup-result")).toBeVisible({ timeout: 15000 });

    // Either a found-date result or an explicit not-found message must
    // appear — never an indefinite blank state.
    const resultText = await page.getByTestId("lookup-result").textContent();
    expect(resultText).toBeTruthy();
  });

  test("Reset Form reverts all four dropdowns to their defaults", async ({ page }) => {
    await page.getByTestId("select-samvatsara").selectOption("శోభకృత్");
    await page.getByTestId("select-masa").selectOption("కార్తీకము");
    await page.getByTestId("select-paksha").selectOption("కృష్ణ పక్షం");
    await page.getByTestId("select-tithi").selectOption("దశమి");

    await page.getByTestId("btn-search").click();
    await expect(page.getByTestId("lookup-result")).toBeVisible({ timeout: 15000 });

    await page.getByTestId("btn-reset").click();

    await expect(page.getByTestId("select-samvatsara")).toHaveValue("క్రోధి");
    await expect(page.getByTestId("select-masa")).toHaveValue("శ్రావణము");
    await expect(page.getByTestId("select-paksha")).toHaveValue("శుక్ల పక్షం");
    await expect(page.getByTestId("select-tithi")).toHaveValue("ఏకాదశి");

    // Reset must also clear any prior search/test output.
    await expect(page.getByTestId("lookup-result")).not.toBeVisible();
  });

  test("Run Single Year test produces exactly 360 result rows with a progress bar reaching 100%", async ({ page }) => {
    await page.getByTestId("btn-run-single-year").click();

    await expect(page.getByTestId("progress-container")).toBeVisible();

    // Poll the progress bar until it reports completion. Single-year
    // (360 combos) is the practical, everyday-runnable mode — this
    // should complete well within a couple of minutes even on a slow
    // machine; the timeout here is generous but bounded.
    await expect(page.getByTestId("progress-container")).not.toBeVisible({ timeout: 180_000 });

    const rows = page.getByTestId("result-row");
    await expect(rows).toHaveCount(360);

    // Every row must show a definitive PASSED or FAILED status — no
    // row should be left in an ambiguous/empty state.
    const statuses = await rows.allTextContents();
    for (const rowText of statuses) {
      expect(rowText).toMatch(/PASSED|FAILED/);
    }
  });

  test("Run All 60 Years test eventually produces 14,400 result rows", async ({ page }) => {
    // This is the expensive path — see the component's own header
    // comment on why this can take several minutes. The test timeout
    // here is deliberately long; skip this test in fast CI pipelines
    // if that budget isn't available (e.g. via test.skip conditionally
    // on an environment flag).
    test.setTimeout(15 * 60 * 1000); // 15 minutes

    await page.getByTestId("btn-run-all-years").click();
    await expect(page.getByTestId("progress-container")).toBeVisible();

    await expect(page.getByTestId("progress-container")).not.toBeVisible({ timeout: 14 * 60 * 1000 });

    const rows = page.getByTestId("result-row");
    await expect(rows).toHaveCount(14_400);
  });

  test("the Stop button halts an in-progress test run before completion", async ({ page }) => {
    await page.getByTestId("btn-run-all-years").click();
    await expect(page.getByTestId("progress-container")).toBeVisible();

    // Let a few chunks process, then stop.
    await page.waitForTimeout(1500);
    await page.getByText("ఆపు").click();

    await expect(page.getByTestId("progress-container")).not.toBeVisible({ timeout: 5000 });

    // Stopped early — must NOT have produced the full 14,400 rows.
    const rows = page.getByTestId("result-row");
    const count = await rows.count();
    expect(count).toBeLessThan(14_400);
  });

  test("PDF export triggers a file download after a completed single-year run", async ({ page }) => {
    await page.getByTestId("btn-run-single-year").click();
    await expect(page.getByTestId("progress-container")).not.toBeVisible({ timeout: 180_000 });

    const downloadPromise = page.waitForEvent("download");
    await page.getByTestId("btn-export-pdf").click();
    const download = await downloadPromise;

    expect(download.suggestedFilename()).toMatch(/^panchanga-test-.*\.pdf$/);
  });

  test("results table renders Telugu text without throwing console errors (glyph/encoding sanity check)", async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.getByTestId("btn-run-single-year").click();
    await expect(page.getByTestId("progress-container")).not.toBeVisible({ timeout: 180_000 });

    const firstRowText = await page.getByTestId("result-row").first().textContent();
    // A basic non-empty / non-mojibake sanity check — real Telugu
    // Unicode text should be present, not empty or replacement chars.
    expect(firstRowText).toBeTruthy();
    expect(firstRowText).not.toContain("\uFFFD"); // U+FFFD replacement character

    expect(consoleErrors).toHaveLength(0);
  });
});