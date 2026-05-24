import { test, expect } from '@playwright/test';

test.describe('Ritual navigation buttons', () => {
  test('Top NEXT button navigates to next ritual', async ({ page }) => {
    await page.goto('/ritualsMantras/YajnavalkyaPrarthana');
    await page.waitForLoadState('networkidle');

    const nextLink = page.locator('div.mb-6 a[href="/ritualsMantras/ApavitrahPavitra"]').first();
    await expect(nextLink).toBeVisible({ timeout: 10000 });
    await nextLink.click();
    await expect(page).toHaveURL(/.*\/ritualsMantras\/ApavitrahPavitra/);
  });

  test('Top PREVIOUS button navigates back', async ({ page }) => {
    await page.goto('/ritualsMantras/ApavitrahPavitra');
    await page.waitForLoadState('networkidle');

    const prevLink = page.locator('div.mb-6 a[href="/ritualsMantras/YajnavalkyaPrarthana"]').first();
    await expect(prevLink).toBeVisible({ timeout: 10000 });
    await prevLink.click();
    await expect(page).toHaveURL(/.*\/ritualsMantras\/YajnavalkyaPrarthana/);
  });

  test('Bottom NEXT button navigates to next ritual', async ({ page }) => {
    await page.goto('/ritualsMantras/YajnavalkyaPrarthana');
    await page.waitForLoadState('networkidle');

    const nextLink = page.locator('div.mt-12 a[href="/ritualsMantras/ApavitrahPavitra"]');
    await expect(nextLink).toBeVisible({ timeout: 10000 });
    await nextLink.click();
    await expect(page).toHaveURL(/.*\/ritualsMantras\/ApavitrahPavitra/);
  });

  test('Bottom PREVIOUS button navigates back', async ({ page }) => {
    await page.goto('/ritualsMantras/ApavitrahPavitra');
    await page.waitForLoadState('networkidle');

    const prevLink = page.locator('div.mt-12 a[href="/ritualsMantras/YajnavalkyaPrarthana"]');
    await expect(prevLink).toBeVisible({ timeout: 10000 });
    await prevLink.click();
    await expect(page).toHaveURL(/.*\/ritualsMantras\/YajnavalkyaPrarthana/);
  });
});
