import { test, expect } from './fixtures.js';

test('metadata is complete', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Yui Titov / Falkorq');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Telegram-сообщества/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://falkorq.moe/');
});

test('Open Graph and Twitter metadata are complete', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'website');
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', 'Yui Titov / Falkorq');
  const shareUrl = 'https://falkorq.moe/assets/share-2026.jpg?v=20261222-1';
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', shareUrl);
  await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute('content', '1200');
  await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute('content', '630');
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content', shareUrl);
});

test('JSON-LD Person is valid and lists the profiles', async ({ page }) => {
  await page.goto('/');
  const data = await page.locator('script[type="application/ld+json"]').evaluate((script) => JSON.parse(script.textContent));
  expect(data['@context']).toBe('https://schema.org');
  expect(data['@type']).toBe('Person');
  expect(data.name).toBe('Yui Titov');
  expect(data.alternateName).toBe('Falkorq');
  expect(data.sameAs).toEqual(expect.arrayContaining([
    'https://t.me/falkorq',
    'https://github.com/Falkorq',
    'https://stats.fm/user/falkorq'
  ]));
});

test('theme-color follows the selected theme', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#f9f9ff');
  await page.locator('#theme-toggle').click();
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#060e1b');
});

test('share image is exactly 1200 by 630', async ({ page }) => {
  await page.goto('/');
  const size = await page.evaluate(async () => {
    const response = await fetch('/assets/share-2026.jpg');
    const bitmap = await createImageBitmap(await response.blob());
    return { width: bitmap.width, height: bitmap.height };
  });
  expect(size).toEqual({ width: 1200, height: 630 });
});

test('favicon and apple touch icon are square PNGs', async ({ page }) => {
  await page.goto('/');
  for (const href of ['/favicon.png?v=20261127-1', '/apple-touch-icon.png?v=20261127-1']) {
    const size = await page.evaluate(async (url) => {
      const response = await fetch(url);
      const bitmap = await createImageBitmap(await response.blob());
      return { width: bitmap.width, height: bitmap.height };
    }, href);
    expect(size.width).toBe(size.height);
    expect(size.width).toBeGreaterThanOrEqual(180);
  }
});
