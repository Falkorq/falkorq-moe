import { test, expect } from './fixtures.js';

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

test('light theme is the default and can switch to dark', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#f9f9ff');
  await expect(page.locator('#theme-toggle')).toHaveAttribute('aria-label', 'Включить тёмную тему');
  await expect(page.locator('#theme-toggle')).toHaveAttribute('aria-pressed', 'false');

  await page.locator('#theme-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#060e1b');
  await expect(page.locator('#theme-toggle')).toHaveAttribute('aria-label', 'Включить светлую тему');
  await expect(page.locator('#theme-toggle')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#theme-icon')).toHaveText('light_mode');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('falkorq-theme'))).toBe('dark');
});

test('saved dark theme applies before paint and survives reload', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('falkorq-theme', 'dark'));
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#060e1b');

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('#theme-icon')).toHaveText('light_mode');
});

test('dark theme can switch back to light', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('falkorq-theme', 'dark'));
  await page.goto('/');
  await page.locator('#theme-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#f9f9ff');
  await expect(page.locator('#theme-icon')).toHaveText('dark_mode');
});

test('theme toggle works on the view-transition path', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await page.locator('#theme-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#060e1b');
  await expect.poll(() => errors).toEqual([]);
});

test('both themes keep the M3 color roles', async ({ page }) => {
  await page.goto('/');
  const light = await page.evaluate(() => {
    const style = getComputedStyle(document.documentElement);
    return {
      primary: style.getPropertyValue('--md-sys-color-primary').trim(),
      surface: style.getPropertyValue('--md-sys-color-surface').trim(),
      onSurface: style.getPropertyValue('--md-sys-color-on-surface').trim()
    };
  });
  expect(light.primary).toBe('#2060a6');
  expect(light.surface).toBe('#f9f9ff');

  await page.locator('#theme-toggle').click();
  const dark = await page.evaluate(() => {
    const style = getComputedStyle(document.documentElement);
    return {
      primary: style.getPropertyValue('--md-sys-color-primary').trim(),
      surface: style.getPropertyValue('--md-sys-color-surface').trim()
    };
  });
  expect(dark.primary).toBe('#a6c8ff');
  expect(dark.surface).toBe('#060e1b');
});
