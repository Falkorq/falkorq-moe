import { test, expect } from './fixtures.js';

const TITLE = 'Yui Titov / Falkorq';
const DESCRIPTION = 'Yui Titov. Сообщества, перевод манги и личные инструменты. Москва.';
const CANONICAL = 'https://falkorq.moe/';
const SHARE_IMAGE = 'https://falkorq.moe/assets/share-1200x630.jpg';

test('metadata is complete', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(TITLE);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    DESCRIPTION
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', CANONICAL);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /share-1200x630\.jpg$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
});

test('JSON-LD Person is valid', async ({ page }) => {
  await page.goto('/');
  const json = await page.locator('script[type="application/ld+json"]').textContent();
  const data = JSON.parse(json);
  expect(data['@type']).toBe('Person');
  expect(data.name).toBe('Yui Titov');
});

test('Open Graph and Twitter metadata are complete', async ({ page }) => {
  await page.goto('/');
  const og = property => page.locator(`meta[property="${property}"]`);
  const twitter = name => page.locator(`meta[name="${name}"]`);

  await expect(og('og:type')).toHaveAttribute('content', 'website');
  await expect(og('og:title')).toHaveAttribute('content', TITLE);
  await expect(og('og:description')).toHaveAttribute('content', DESCRIPTION);
  await expect(og('og:url')).toHaveAttribute('content', CANONICAL);
  await expect(og('og:locale')).toHaveAttribute('content', 'ru_RU');
  await expect(og('og:image')).toHaveAttribute('content', SHARE_IMAGE);
  await expect(og('og:image:width')).toHaveAttribute('content', '1200');
  await expect(og('og:image:height')).toHaveAttribute('content', '630');

  await expect(twitter('twitter:card')).toHaveAttribute('content', 'summary_large_image');
  await expect(twitter('twitter:title')).toHaveAttribute('content', TITLE);
  await expect(twitter('twitter:description')).toHaveAttribute('content', DESCRIPTION);
  await expect(twitter('twitter:image')).toHaveAttribute('content', SHARE_IMAGE);
});

test('JSON-LD Person lists identity and profiles', async ({ page }) => {
  await page.goto('/');
  const json = await page.locator('script[type="application/ld+json"]').textContent();
  const data = JSON.parse(json);

  expect(data['@context']).toBe('https://schema.org');
  expect(data.alternateName).toBe('Falkorq');
  expect(data.url).toBe(CANONICAL);
  expect(data.sameAs).toEqual([
    'https://t.me/falkorq',
    'https://github.com/Falkorq',
    'https://stats.fm/user/falkorq'
  ]);
});

test('theme-color follows the selected theme', async ({ page }) => {
  await page.goto('/');
  const themeColor = page.locator('meta[name="theme-color"]');
  await expect(themeColor).toHaveAttribute('content', '#f8f9ff');

  await page.locator('#theme-toggle').click();
  await expect(themeColor).toHaveAttribute('content', '#111318');
});

test('favicon and apple touch icon are square PNGs', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', /favicon\.png\?v=/);
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveCount(1);

  const sizes = await page.evaluate(async () => {
    const load = async (src) => {
      const image = new Image();
      image.src = src;
      await image.decode();
      return { width: image.naturalWidth, height: image.naturalHeight };
    };
    return {
      icon: await load('/favicon.png'),
      apple: await load('/apple-touch-icon.png')
    };
  });

  expect(sizes.icon.width).toBe(sizes.icon.height);
  expect(sizes.icon.width).toBeGreaterThanOrEqual(256);
  expect(sizes.apple).toEqual({ width: 180, height: 180 });
});

test('share image is a 1200 by 630 JPEG', async ({ page }) => {
  await page.goto('/');
  const image = await page.evaluate(async () => {
    const img = new Image();
    img.src = '/assets/share-1200x630.jpg';
    await img.decode();
    return { width: img.naturalWidth, height: img.naturalHeight };
  });

  expect(image).toEqual({ width: 1200, height: 630 });
});
