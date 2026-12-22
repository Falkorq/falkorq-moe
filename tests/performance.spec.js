import { readFileSync, statSync } from 'node:fs';
import { test, expect } from './fixtures.js';

const ROOT = process.cwd();
const read = (path) => readFileSync(`${ROOT}/${path}`, 'utf8');

const CSS_FILES = [
  'css/fonts.css',
  'css/tokens.css',
  'css/base.css',
  'css/components.css',
  'css/sections.css',
  'css/site.css'
];

test('CSS has no external font imports, decorative gradients or backdrop blur', async () => {
  const css = CSS_FILES.map(read).join('\n');
  expect(css).not.toMatch(/@import\s+url\(['"]?https?:/i);
  expect(css).not.toMatch(/gradient\(/i);
  expect(css).not.toMatch(/backdrop-filter/i);
  expect(css).not.toMatch(/fonts\.googleapis|fonts\.gstatic/i);
});

test('self-hosted fonts are referenced and the HTML does not use Google Fonts', async ({ page }) => {
  const html = read('index.html');
  expect(html).not.toMatch(/fonts\.googleapis|fonts\.gstatic/i);
  expect(html).toContain('assets/fonts/roboto-flex-cyrillic.woff2');

  await page.goto('/');
  const fonts = await page.evaluate(async () => {
    await document.fonts.ready;
    return {
      roboto: document.fonts.check('16px "Roboto Flex"'),
      symbols: document.fonts.check('24px "Material Symbols Rounded"')
    };
  });
  expect(fonts.roboto).toBe(true);
  expect(fonts.symbols).toBe(true);
});

test('critical assets are preloaded', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('link[rel="preload"][as="image"][href="assets/avatar-320.webp"]')).toHaveCount(1);
  await expect(page.locator('link[rel="preload"][as="image"][imagesrcset*="portrait-480.webp"]')).toHaveCount(1);
  await expect(page.locator('link[rel="preload"][as="font"][href*="roboto-flex-cyrillic"]')).toHaveCount(1);
  await expect(page.locator('link[rel="preload"][as="font"][href*="roboto-flex-latin"]')).toHaveCount(1);
  await expect(page.locator('link[rel="preload"][as="font"][href*="material-symbols-rounded"]')).toHaveCount(1);
});

test('hero is prioritized and below-fold images are lazy', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.hero-avatar img')).toHaveAttribute('fetchpriority', 'high');
  await expect(page.locator('.about-portrait img')).toHaveAttribute('loading', 'eager');
  await expect(page.locator('.about-portrait img')).toHaveAttribute('fetchpriority', 'high');
  for (const selector of ['.yuna-photo img', '.work-art img', '.quote-card__art img']) {
    await expect(page.locator(selector)).toHaveAttribute('loading', 'lazy');
  }
});

test('hero has no decorative gradient or shadow', async ({ page }) => {
  await page.goto('/');
  const style = await page.locator('.hero-card').evaluate((element) => {
    const computed = getComputedStyle(element);
    return { image: computed.backgroundImage, shadow: computed.boxShadow };
  });
  expect(style.image).toBe('none');
  expect(style.shadow).toBe('none');
});

test('below-fold art offers WebP with a JPG fallback', async ({ page }) => {
  await page.goto('/');
  for (const selector of ['.about-portrait', '.yuna-photo', '.work-art', '.quote-card__art']) {
    await expect(page.locator(`${selector} source[type="image/webp"]`)).toHaveCount(1);
    await expect(page.locator(`${selector} img`)).toHaveCount(1);
  }
});

test('icon font payload stays under the 250 KB budget', () => {
  const size = statSync(`${ROOT}/assets/fonts/material-symbols-rounded.woff2`).size;
  expect(size).toBeLessThan(250000);
});

test('avatar payloads stay small', () => {
  expect(statSync(`${ROOT}/assets/avatar-320.webp`).size).toBeLessThan(30000);
  expect(statSync(`${ROOT}/assets/avatar-640.webp`).size).toBeLessThan(60000);
});

test('CSS and JS are cache-busted with a deploy version', async ({ page }) => {
  await page.goto('/');
  const links = await page.locator('link[rel="stylesheet"]').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href')));
  expect(links).toEqual(['css/site.css?v=20261222-1']);
  const script = await page.locator('script[src]').getAttribute('src');
  expect(script).toContain('?v=20261222-1');
});

test('all runtime requests are same-origin except the two data APIs', async ({ page }) => {
  const foreign = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.origin === 'http://127.0.0.1:8765') return;
    if (url.hostname === 'api.stats.fm' || url.hostname === 'api.github.com') return;
    if (url.protocol === 'data:') return;
    foreign.push(request.url());
  });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1000);
  expect(foreign).toEqual([]);
});
