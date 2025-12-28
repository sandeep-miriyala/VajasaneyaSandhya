import { test, expect } from '@playwright/test';

test.describe('Ritual navigation buttons', () => {

  test('Top NEXT button navigates to next ritual', async ({ page }) => {
    await page.goto('/ritualsMantras/YajnavalkyaPrarthana');

    // Click top next button (first ArrowRight)
    await page.locator('a[href^="/ritualsMantras/"]').nth(1).click();

    // URL should change
    await expect(page).not.toHaveURL(/YajnavalkyaPrarthana/);
  });

  test('Top PREVIOUS button navigates back', async ({ page }) => {
    await page.goto('/ritualsMantras/ApavitrahPavitra');

    // Click top previous button (first ArrowLeft)
    await page.locator('a[href^="/ritualsMantras/"]').first().click();

    await expect(page).not.toHaveURL(/ApavitrahPavitra/);
  });

  test('Bottom NEXT button navigates to next ritual', async ({ page }) => {
    await page.goto('/ritualsMantras/YajnavalkyaPrarthana');

    // Bottom next → last ArrowRight
    await page.locator('a[href^="/ritualsMantras/"]').last().click();

    await expect(page).not.toHaveURL(/YajnavalkyaPrarthana/);
  });

  test('Bottom PREVIOUS button navigates back', async ({ page }) => {
    await page.goto('/ritualsMantras/ApavitrahPavitra');

    // Bottom previous → second last ArrowLeft
    await page.locator('a[href^="/ritualsMantras/"]').nth(-2).click();

    await expect(page).not.toHaveURL(/ApavitrahPavitra/);
  });

});
