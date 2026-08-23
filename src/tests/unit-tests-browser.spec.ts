import { expect, test } from "@playwright/test";

test.describe("Developer unit-test module", () => {
  test("shows every browser-visible unit-test module and case", async ({ page }) => {
    await page.goto("/unittests");

    await expect(page.getByTestId("unit-tests-page")).toBeVisible();
    await expect(page.getByRole("heading", { name: "యూనిట్ టెస్టులు" })).toBeVisible();
    await expect(page.getByTestId("unit-test-module")).toHaveCount(2);
    await expect(page.getByText("Panchanga agent utilities")).toBeVisible();
    await expect(page.getByText("Shared theme contract")).toBeVisible();
    await expect(page.getByText("Formats hours and minutes correctly")).toBeVisible();
    await expect(page.getByText("Defines the required WCAG semantic tokens")).toBeVisible();
    await expect(page.getByText("npm run test:unit")).toBeVisible();
  });

  test("opens the unit-test module from the desktop developer menu", async ({ page }) => {
    await page.goto("/");

    await page.getByTestId("nav-developers-menu-button").click();
    await expect(page.getByRole("link", { name: "యూనిట్ టెస్టులు" })).toBeVisible();
    await page.getByRole("link", { name: "యూనిట్ టెస్టులు" }).click();
    await expect(page).toHaveURL(/\/unittests$/);
  });

  test("opens the developer submenu on mobile", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/");

    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("button", { name: /డెవలపర్లు/ }).click();
    await expect(page.getByRole("link", { name: "యూనిట్ టెస్టులు" })).toBeVisible();
    await expect(page.getByRole("link", { name: "E2E స్వీయ పరీక్ష" })).toBeVisible();
  });

  test("shows the offline setup action in the mobile menu", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/");

    await page.getByRole("button", { name: "Open menu" }).click();
    const offlineButton = page.getByRole("button", { name: "ఈ యాప్‌ను ఆఫ్‌లైన్ కోసం సిద్ధం చేయండి" });
    await expect(offlineButton).toBeVisible();
    await expect(offlineButton).toContainText("ఆఫ్‌లైన్");
  });
});
