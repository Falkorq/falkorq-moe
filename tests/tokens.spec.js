import { test, expect } from './fixtures.js';

test('light theme exposes M3 roles', async ({ page }) => {
  await page.goto('/');
  const roles = await page.evaluate(() => {
    const s = getComputedStyle(document.documentElement);
    return {
      primary: s.getPropertyValue('--md-sys-color-primary').trim(),
      surface: s.getPropertyValue('--md-sys-color-surface').trim(),
      onSurface: s.getPropertyValue('--md-sys-color-on-surface').trim(),
      heroShape: s.getPropertyValue('--md-sys-shape-corner-extra-large-increased').trim(),
      hover: s.getPropertyValue('--md-sys-state-hover-opacity').trim()
    };
  });
  expect(roles).toEqual({
    primary: '#315e97',
    surface: '#f8f9ff',
    onSurface: '#191c20',
    heroShape: '32px',
    hover: '0.08'
  });
});

test('dark theme overrides roles', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('falkorq-theme', 'dark'));
  await page.goto('/');
  const primary = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--md-sys-color-primary').trim()
  );
  expect(primary).toBe('#a5c8ff');
});

test('Roboto Flex is available', async ({ page }) => {
  await page.goto('/');
  const loaded = await page.evaluate(async () => {
    await document.fonts.load('16px "Roboto Flex"');
    await document.fonts.ready;
    return document.fonts.check('16px "Roboto Flex"');
  });
  expect(loaded).toBe(true);
});
