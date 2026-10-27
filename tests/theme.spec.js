import { test, expect } from './fixtures.js';

test('light theme is default and toggle persists', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: 'Переключить тему' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  const saved = await page.evaluate(() => localStorage.getItem('falkorq-theme'));
  expect(saved).toBe('dark');
  const themeColor = await page.locator('meta[name="theme-color"]').getAttribute('content');
  expect(themeColor.toLowerCase()).toBe('#111318');
});

test('saved dark theme applies before paint', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('falkorq-theme', 'dark'));
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(bg).toBe('rgb(17, 19, 24)');
});

test('top app bar menu opens and closes', async ({ page }) => {
  await page.goto('/');
  const button = page.getByRole('button', { name: 'Меню сайта' });
  await button.click();
  const menu = page.getByRole('menu', { name: 'Меню сайта' });
  await expect(menu).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(button).toBeFocused();
});

test('top app bar changes surface on scroll', async ({ page }) => {
  await page.goto('/');
  const bar = page.locator('#top-app-bar');
  await expect(bar).not.toHaveClass(/is-scrolled/);

  const maxScroll = await page.evaluate(() => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo(0, Math.max(1, Math.min(320, max)));
    return max;
  });
  expect(maxScroll).toBeGreaterThan(0);
  await expect(bar).toHaveClass(/is-scrolled/);
  await expect(bar).toHaveCSS('background-color', 'rgb(232, 237, 246)');

  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(bar).not.toHaveClass(/is-scrolled/);
  await expect(bar).toHaveCSS('background-color', 'rgb(248, 249, 255)');
});
