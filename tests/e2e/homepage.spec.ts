import { expect, test } from '@playwright/test';

test('homepage exposes its title, hero heading, and skip link', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });

  await expect(page).toHaveTitle(/Sergio Jurado/);
  await expect(page.locator('#hero-title')).toContainText('Fullstack Developer');
  await expect(page.getByTestId('skip-to-content')).toHaveAttribute('href', '#content');
});
