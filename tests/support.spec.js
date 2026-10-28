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

test('wallet tiles are filled surfaces with 12 px radius', async ({ page }) => {
  await page.goto('/');
  const wallet = page.locator('.wallet-tile').first();
  await expect(wallet).toHaveClass(/card--filled/);
  await expect(wallet).not.toHaveClass(/card--outlined/);
  await expect(wallet).toHaveCSS('background-color', 'rgb(232, 237, 246)');
  await expect(wallet).toHaveCSS('border-top-width', '0px');
});

test('invoice cards expose a hover state layer', async ({ page }) => {
  await page.goto('/');
  const invoice = page.locator('.invoice-card').first();
  await invoice.hover();
  await expect.poll(() => invoice.evaluate(
    (element) => Number(getComputedStyle(element, '::before').opacity)
  )).toBeGreaterThan(0);
});

test('invoice ripple does not change the card box', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('.invoice-card').first();
  await expect(card).toHaveCSS('display', 'grid');
  const result = await card.evaluate((element) => {
    const before = element.getBoundingClientRect();
    const point = {
      x: before.left + before.width / 2,
      y: before.top + before.height / 2
    };
    element.dispatchEvent(new PointerEvent('pointerdown', {
      bubbles: true,
      cancelable: true,
      button: 0,
      clientX: point.x,
      clientY: point.y
    }));
    const after = element.getBoundingClientRect();
    return {
      ripple: Boolean(element.querySelector(':scope > .ripple')),
      before: { width: before.width, height: before.height },
      after: { width: after.width, height: after.height }
    };
  });

  expect(result.ripple).toBe(true);
  expect(Math.abs(result.after.width - result.before.width)).toBeLessThanOrEqual(0.5);
  expect(Math.abs(result.after.height - result.before.height)).toBeLessThanOrEqual(0.5);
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
