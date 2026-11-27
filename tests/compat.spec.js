import { test, expect } from './fixtures.js';

test('@compat page loads with one h1 and no overflow at 390', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('#home-title')).toBeVisible();
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth
  }));
  expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth + 1);
});

test('@compat theme toggle persists after reload', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.locator('#theme-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('#theme-icon')).toHaveText('light_mode');
});

test('@compat mobile sheet opens and the footer is reachable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('#more-button').click();
  await expect(page.getByRole('dialog', { name: 'Ещё' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Ещё' })).toBeHidden();
  await page.locator('.site-footer').scrollIntoViewIfNeeded();
  await expect(page.locator('.site-footer')).toBeVisible();
});

test('@compat desktop rail and More menu open', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await expect(page.locator('#nav-rail')).toBeVisible();
  await page.locator('#rail-more-button').click();
  await expect(page.getByRole('menu', { name: 'Ещё' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('menu', { name: 'Ещё' })).toBeHidden();
});

test('@compat Material shape clipping and tabs still work', async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 800 });
  await page.goto('/');
  const clip = await page.locator('.hero-avatar__ring').evaluate((element) => getComputedStyle(element).clipPath);
  expect(clip).toContain('url(');

  await page.locator('#setup-tab-code').click();
  await expect(page.locator('#setup-panel-code')).toBeVisible();
  await expect(page.locator('#setup-panel-code')).toContainText('DeepSeek API');
});
