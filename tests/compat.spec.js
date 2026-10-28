import { test, expect } from './fixtures.js';

test('@compat page loads with one h1 and no overflow at 390', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const response = await page.goto('/');
  expect(response.status()).toBe(200);
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.getByRole('heading', { level: 1, name: 'FALKORQ' })).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth
  );
  expect(overflow).toBe(false);
  await expect(page.getByRole('navigation', { name: 'Основная навигация' })).toBeVisible();
});

test('@compat theme toggle persists after reload', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: 'Переключить тему' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(await page.evaluate(() => localStorage.getItem('falkorq-theme'))).toBe('dark');
});

test('@compat mobile sheet opens and footer is visible', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Основная навигация' })
    .getByRole('button', { name: 'Ещё' }).click();
  const dialog = page.getByRole('dialog', { name: 'Ещё' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('link')).toHaveCount(4);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await page.locator('.site-footer').scrollIntoViewIfNeeded();
  await expect(page.getByRole('contentinfo')).toBeVisible();
});

test('@compat desktop rail and More menu open', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await expect(page.getByRole('navigation', { name: 'Боковая навигация' })).toBeVisible();
  await page.getByRole('navigation', { name: 'Боковая навигация' })
    .getByRole('button', { name: 'Ещё' }).click();
  const menu = page.getByRole('menu', { name: 'Ещё' });
  await expect(menu).toBeVisible();
  await expect(menu.getByRole('menuitem')).toHaveCount(4);
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
});

test('@compat 640x800 zoom proxy keeps the medium layout', async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 800 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth
  );
  expect(overflow).toBe(false);
  await expect(page.getByRole('navigation', { name: 'Боковая навигация' })).toBeVisible();
  const [portrait, lead] = await Promise.all([
    page.locator('.about-portrait').boundingBox(),
    page.locator('.about-lead').boundingBox()
  ]);
  expect(portrait.x + portrait.width).toBeLessThanOrEqual(lead.x);
});
