import { test, expect } from './fixtures.js';

const wallets = {
  ton: 'UQAUYIuLb0QuCONNoDoH6Q0IQn-MD7Xmhy8-Qdlk1uOecIa-',
  usdtTrc20: 'TVqZm7VYQTk6rUZLn3MTBKVU6K3EGdKv7F',
  usdtTon: 'UQBMcNt9SLaOxz8aJhJmEXXP_qNUrTztZy_ngVyE2FnenCDS'
};

test('support keeps all wallets and invoices', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 2, name: 'Поддержка' })).toBeVisible();
  for (const value of Object.values(wallets)) {
    await expect(page.locator(`[data-copy="${value}"]`)).toBeAttached();
  }
  await expect(page.locator('#support').getByText('Telegram Send')).toBeVisible();
  await expect(page.locator('#support').getByText('xRocket')).toBeVisible();
});

test('wallet copy works and long addresses do not overflow at 360 px', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  const wallet = page.locator(`[data-copy="${wallets.ton}"]`);
  await wallet.click();
  await expect(page.locator('#snackbar-text')).toHaveText('Скопировано');
  const clipboard = await page.evaluate(() => navigator.clipboard.readText());
  expect(clipboard).toBe(wallets.ton);
  const overflow = await page.evaluate(() =>
    document.documentElement.scrollWidth > document.documentElement.clientWidth
  );
  expect(overflow).toBe(false);
});
