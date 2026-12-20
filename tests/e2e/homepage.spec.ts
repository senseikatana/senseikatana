import { expect, test } from '@playwright/test';

test('homepage exposes its title, hero heading, and skip link', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });

  await expect(page).toHaveTitle(/Sergio Jurado/);
  await expect(page.locator('#hero-title')).toContainText('Fullstack Developer');
  await expect(page.getByTestId('skip-to-content')).toHaveAttribute('href', '#content');
});

const notebookRoutes = [
  { path: '/', title: 'Before the first line of code.' },
  { path: '/es', title: 'Antes de la primera línea de código.' },
  { path: '/ca', title: 'Abans de la primera línia de codi.' },
];

for (const { path, title } of notebookRoutes) {
  test(`shows the workshop notebook and its next steps on ${path}`, async ({ page }) => {
    await page.goto(path, { waitUntil: 'domcontentloaded' });

    const notebook = page.getByRole('region', { name: title });
    await expect(notebook.getByRole('listitem')).toHaveCount(3);
    await expect(
      page.locator('main a[href="/blog/hexagonal-architecture-with-nuxt-4"]'),
    ).toBeVisible();
    await expect(page.locator('main a[href="/contact"]')).toBeVisible();
  });
}

test('the notebook fits a narrow viewport', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });

  await page.goto('/ca', { waitUntil: 'domcontentloaded' });

  const notebook = page.getByRole('region', { name: 'Abans de la primera línia de codi.' });
  await expect(notebook).toBeVisible();
  expect(await notebook.evaluate((element) => element.scrollWidth)).toBeLessThanOrEqual(320);
});
