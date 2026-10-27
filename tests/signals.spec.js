import { test, expect } from './fixtures.js';

test('stats.fm renders a track', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#now-playing-track')).toHaveText('Test Track');
  await expect(page.locator('#now-playing-artist')).toHaveText('Test Artist');
});

test('stats.fm failure shows fallback', async ({ page }) => {
  await page.unroute('**/api.stats.fm/**');
  await page.route('**/api.stats.fm/**', route => route.abort());
  await page.goto('/');
  await expect(page.locator('#now-playing-track')).toHaveText('Нет данных');
  await expect(page.locator('#now-playing-link')).toHaveAttribute('href', 'https://stats.fm/user/falkorq');
});

test('cached track survives offline reload', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#now-playing-track')).toHaveText('Test Track');
  await page.unroute('**/api.stats.fm/**');
  await page.route('**/api.stats.fm/**', route => route.abort());
  await page.reload();
  await expect(page.locator('#now-playing-track')).toHaveText('Test Track');
});

test('clock uses Moscow time', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#moscow-clock')).toHaveText(/^Москва \d{2}:\d{2}:\d{2}$/);
});

test('reduced motion disables quote rotation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    window.__intervals = [];
    const original = window.setInterval;
    window.setInterval = (fn, ms) => {
      window.__intervals.push(ms);
      return original(fn, ms);
    };
  });
  await page.goto('/');
  const intervals = await page.evaluate(() => window.__intervals);
  expect(intervals).not.toContain(9000);
  await expect(page.locator('#quote-source')).toHaveText('Serial Experiments Lain');
});
