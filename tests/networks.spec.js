import { test, expect } from './fixtures.js';

test('networks includes new contacts and links', async ({ page }) => {
  await page.goto('/');
  const networks = page.locator('#networks');
  await expect(page.getByRole('heading', { level: 2, name: 'Сети' })).toBeVisible();
  await expect(networks.getByText('nyuriri')).toBeVisible();
  await expect(networks.getByText('qq@nyaaa.moe')).toBeVisible();
  await expect(page.locator('#networks').getByRole('link', { name: /GitHub/i }))
    .toHaveAttribute('href', 'https://github.com/Falkorq');
  await expect(page.getByText('f.lkr')).toHaveCount(0);
  const external = page.locator('#networks a[target="_blank"]');
  for (const link of await external.all()) {
    expect(await link.getAttribute('rel')).toContain('noopener');
  }
});

test('network rows use 16 px radius and padding', async ({ page }) => {
  await page.goto('/');
  const row = page.locator('.networks-item').first();
  await expect(row).toHaveCSS('border-radius', '16px');
  await expect(row).toHaveCSS('padding', '16px');
});

test('copying Discord shows a snackbar', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await page.locator('[data-copy="nyuriri"]').click();
  await expect(page.locator('#snackbar')).toHaveClass(/is-visible/);
  await expect(page.locator('#snackbar-text')).toHaveText('Скопировано');
  const clipboard = await page.evaluate(() => navigator.clipboard.readText());
  expect(clipboard).toBe('nyuriri');
});

test('clipboard failure shows an error', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => Promise.reject(new Error('denied')) },
      configurable: true
    });
    document.execCommand = () => false;
  });
  await page.goto('/');
  await page.locator('[data-copy="nyuriri"]').click();
  await expect(page.locator('#snackbar-text')).toHaveText('Не удалось скопировать');
});
