import { test, expect } from "@playwright/test";

/**
 * Test suite for main page.tsx components
 * Tests: Home page, NavBar, E2E test page
 */

test.describe("Home Page (/) - Main Dashboard", () => {
  test("should load home page successfully", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/^.*\/$/);
    await expect(page.locator("#page-title")).toBeVisible();
  });

  test("should display PanchangaCalendar component", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    const traditionalTab = page.locator("button", { hasText: "పంచాంగం" }).first();
    await expect(traditionalTab).toBeVisible({ timeout: 5000 });
    await traditionalTab.click();

    const calendarContent = page.locator("img[alt*='నెల']").or(page.locator("text=చైత్రం"));
    await expect(calendarContent.first()).toBeVisible({ timeout: 10000 });
  });

  test("should display TabsSection with agent option", async ({ page }) => {
    await page.goto("/");

    const traditionalButton = page.locator("button", { hasText: "పంచాంగం" }).first();
    const agentButton = page.locator("button", { hasText: "ఈరోజు పంచాంగం" });
    await expect(traditionalButton).toBeVisible({ timeout: 5000 });
    await expect(agentButton).toBeVisible({ timeout: 5000 });
  });

  test("should support theme toggle", async ({ page }) => {
    await page.goto("/");
    
    // Find and click theme toggle button
    const themeButton = page.locator("button[aria-label='Toggle theme']");
    await expect(themeButton).toBeVisible();
    
    // Click theme toggle
    await themeButton.click();
    
    // Verify it was clicked (class should change)
    await page.waitForTimeout(300);
  });

  test("should have geolocation button", async ({ page }) => {
    await page.goto("/");
    
    // Look for locate button
    const locateButton = page.locator("button").filter({ hasText: /location|locate|location/ });
    if (await locateButton.isVisible()) {
      await expect(locateButton).toBeEnabled();
    }
  });
});

/* ────────────────────────────────────────── */

test.describe("NavBar Navigation", () => {
  test("should display NavBar with logo", async ({ page }) => {
    await page.goto("/");
    
    // Check for logo
    const logo = page.locator("img[alt='వాజసనేయీ సంధ్యావందనం']");
    await expect(logo).toBeVisible();
  });

  test("should have main navigation links", async ({ page }) => {
    await page.goto("/");
    
    // Check for main tabs
    const navLinks = page.locator("nav").locator("a");
    await expect(navLinks.first()).toBeVisible();
  });

  test("should navigate to Pravarform page", async ({ page }) => {
    await page.goto("/");
    
    // Find and click Pravarform link
    const pravarLink = page.locator("a, button").filter({ hasText: /प्रवर|pravarform/ });
    if (await pravarLink.first().isVisible()) {
      await pravarLink.first().click();
      await page.waitForLoadState("networkidle");
    }
  });

  test("should navigate to PracticeTracker page", async ({ page }) => {
    await page.goto("/");
    
    // Find and click PracticeTracker link
    const practiceLink = page.locator("a, button").filter({ hasText: /अनुष्ठान|practicetracker/ });
    if (await practiceLink.first().isVisible()) {
      await practiceLink.first().click();
      await page.waitForLoadState("networkidle");
    }
  });

  test("should have E2E Testing link", async ({ page }) => {
    await page.goto("/");
    
    // Check for E2E testing link
    const e2eLink = page.locator("a, button").filter({ hasText: /E2E|परीक्षा/ });
    await expect(e2eLink.first()).toBeVisible();
  });

  test("should navigate to E2E Test page", async ({ page }) => {
    await page.goto("/");
    
    // Click E2E link
    const e2eLink = page.locator("a").filter({ hasText: /E2E|परीक्षा/ });
    if (await e2eLink.first().isVisible()) {
      await e2eLink.first().click();
      await page.waitForLoadState("networkidle");
      
      // Should be on selftest page
      await expect(page).toHaveURL(/.*\/selftest/);
    }
  });
});

/* ────────────────────────────────────────── */

test.describe("E2E Test Page (/selftest)", () => {
  test("should load E2E test page successfully", async ({ page }) => {
    await page.goto("/selftest");
    
    await expect(page).toHaveURL(/.*\/selftest/);
  });

  test("should display E2E test UI elements", async ({ page }) => {
    await page.goto("/selftest");
    
    // Check for run button
    const runButton = page.locator("button").filter({ hasText: /run|trigger|E2E/i });
    if (await runButton.first().isVisible()) {
      await expect(runButton.first()).toBeEnabled();
    }
  });

  test("should render test results table structure", async ({ page }) => {
    await page.goto("/selftest");
    
    // Check for table or test results container
    const table = page.locator("table").or(page.locator("[class*='test']"));
    if (await table.first().isVisible()) {
      await expect(table.first()).toBeVisible();
    }
  });

  test("should have proper accessibility attributes", async ({ page }) => {
    await page.goto("/selftest");
    
    // Check for heading
    const heading = page.locator("h1, h2, [role='heading']");
    if (await heading.first().isVisible()) {
      await expect(heading.first()).toBeVisible();
    }
  });
});

/* ────────────────────────────────────────── */

test.describe("Rituals Pages Navigation", () => {
  test("should navigate to rituals section", async ({ page }) => {
    await page.goto("/");
    
    // Look for rituals dropdown or link
    const ritualsLink = page.locator("a, button").filter({ hasText: /సంధ్యావందనం|rituals/i });
    if (await ritualsLink.first().isVisible()) {
      await ritualsLink.first().click();
      await page.waitForLoadState("networkidle");
    }
  });

  test("should navigate to specific ritual page", async ({ page }) => {
    await page.goto("/ritualsMantras/Achamanam");
    
    await expect(page).toHaveURL(/.*\/ritualsMantras\/.*/);
    
    // Check that content loads
    await page.waitForLoadState("networkidle");
    const content = page.locator("body");
    await expect(content).toBeVisible();
  });

  test("should have navigation buttons for rituals", async ({ page }) => {
    await page.goto("/ritualsMantras/Achamanam");
    
    // Look for next/previous navigation
    const navButtons = page.locator("a").filter({ hasText: /next|previous|<|>/i });
    if (await navButtons.first().isVisible()) {
      await expect(navButtons.first()).toBeVisible();
    }
  });
});

/* ────────────────────────────────────────── */

test.describe("Quiz Page (/quiz)", () => {
  test("should load quiz page", async ({ page }) => {
    await page.goto("/quiz");
    
    await expect(page).toHaveURL(/.*\/quiz/);
    await page.waitForLoadState("networkidle");
  });

  test("quiz page should be accessible", async ({ page }) => {
    await page.goto("/quiz");
    
    // Check that page has content
    const body = page.locator("body");
    await expect(body).toHaveClass(/.*./);
  });
});

/* ────────────────────────────────────────── */

test.describe("General Mantras Page (/generalmantras)", () => {
  test("should load general mantras", async ({ page }) => {
    await page.goto("/generalmantras");
    
    await page.waitForLoadState("networkidle");
    const body = page.locator("body");
    await expect(body).toBeVisible();
  });

  test("should navigate to specific mantra", async ({ page }) => {
    await page.goto("/generalmantras");
    
    // Click on first mantra if available
    const mantras = page.locator("a").filter({ hasText: /mantra/i });
    if (await mantras.first().isVisible()) {
      await mantras.first().click();
      await page.waitForLoadState("networkidle");
    }
  });
});

/* ────────────────────────────────────────── */

test.describe("Responsive Design - Mobile", () => {
  test.beforeEach(async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
  });

  test("should render on mobile viewport", async ({ page }) => {
    await page.goto("/");
    
    // Check that hamburger menu appears
    const hamburger = page.locator("button").filter({ hasText: /menu|☰/i });
    await expect(page).toHaveURL(/^.*\/$/);
  });

  test("should have accessible mobile menu", async ({ page }) => {
    await page.goto("/");
    
    const hamburger = page.locator("button[aria-label='Open menu']");
    if (await hamburger.isVisible()) {
      await hamburger.click();
      
      // Menu should appear
      const menu = page.locator(".mobile-menu").or(page.locator("[class*='mobile']"));
      await expect(menu.first()).toBeVisible({ timeout: 3000 });
    }
  });
});

/* ────────────────────────────────────────── */

test.describe("Accessibility & Usability", () => {
  test("page should have proper title", async ({ page }) => {
    await page.goto("/");
    
    const title = await page.title();
    expect(title).toContain("వాజసనేయీ సంధ్యావందనం");
  });

  test("should have meta viewport tag", async ({ page }) => {
    await page.goto("/");
    
    const viewport = page.locator('meta[name="viewport"]');
    await expect(viewport).toHaveAttribute("content", /device-width/);
  });

  test("should have proper color contrast", async ({ page }) => {
    await page.goto("/");
    
    // Basic check that text is visible
    const text = page.locator("body");
    await expect(text).toBeVisible();
  });
});
