import { test, expect } from "@playwright/test";

const routes = [
  { path: "/", label: "వాజసనేయీ సంధ్యావందనం" },
  { path: "/dashboard", label: "వాజసనేయీ సంధ్యావందనం" },
  { path: "/panchangamu", label: "పంచాంగము" },
  { path: "/panchangcalcaution", label: "పంచాంగ" },
  { path: "/pravarform", label: "ప్రవర" },
  { path: "/practicetracker", label: "అనుష్ఠానం" },
  { path: "/quiz", label: "పరీక్ష" },
  { path: "/kshetrasankalpa", label: "క్షేత్ర సంకల్పం" },
  { path: "/satakam", label: "సతకం" },
  { path: "/dedication", label: "దేవుని అర్పణ" },
  { path: "/offline", label: "offline" },
  { path: "/pagestest", label: "వెబ్ పేజీ" },
  { path: "/chat", label: "chat" },
  { path: "/selftest", label: "E2E" },
  { path: "/generalmantras/srishivarakshastotram", label: "శ్రీ శివ" },
  { path: "/ritualsMantras/Achamanam", label: "Achamanam" },
];

test.describe("Full module route coverage", () => {
  for (const route of routes) {
    test(`should load ${route.path}`, async ({ page }) => {
      await page.goto(route.path);
      await expect(page).toHaveURL(new RegExp(`${route.path.replace(/\//g, "\\/")}$`));

      const heading = page.locator("h1, h2, h3, [role='heading']").first();
      await expect(heading).toBeVisible({ timeout: 20000 });
      await expect(heading).not.toHaveText("");
    });
  }
});
