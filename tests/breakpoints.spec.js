import { test, expect } from './fixtures.js';

test.use({ viewport: { width: 768, height: 1024 } });

async function boxes(page, selectors) {
  return Promise.all(selectors.map((selector) => page.locator(selector).first().boundingBox()));
}

test('About uses two columns at 768', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const [portrait, lead] = await boxes(page, ['.about-portrait', '.about-lead']);
  expect(portrait.x + portrait.width).toBeLessThanOrEqual(lead.x);
  expect(Math.abs(portrait.y - lead.y)).toBeLessThan(2);
});

test('Work groups use two columns at 768', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const groups = page.locator('.work-group');
  expect(await groups.count()).toBe(2);
  const first = await groups.nth(0).boundingBox();
  const second = await groups.nth(1).boundingBox();
  expect(first.x + first.width).toBeLessThanOrEqual(second.x);
  expect(Math.abs(first.y - second.y)).toBeLessThan(2);
});

test('Networks groups use two columns at 768', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const groups = page.locator('.networks-group');
  const first = await groups.nth(0).boundingBox();
  const second = await groups.nth(1).boundingBox();
  expect(first.x + first.width).toBeLessThanOrEqual(second.x);
  expect(Math.abs(first.y - second.y)).toBeLessThan(2);
});

test('Signals uses two columns at 768', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const [nowPlaying, status, quote] = await boxes(page, ['.now-playing', '.signals-status', '.signals-quote']);
  expect(nowPlaying.x + nowPlaying.width).toBeLessThanOrEqual(status.x);
  expect(Math.abs(nowPlaying.y - status.y)).toBeLessThan(2);
  expect(quote.y).toBeGreaterThanOrEqual(Math.max(nowPlaying.y + nowPlaying.height, status.y + status.height) - 1);
});

test('Yuna uses two columns at 768', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const [photo, summary] = await boxes(page, ['.yuna-photo', '.yuna-summary']);
  expect(photo.x + photo.width).toBeLessThanOrEqual(summary.x);
  expect(Math.abs(photo.y - summary.y)).toBeLessThan(2);
});

test('Setup cards use two columns at 768', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const cards = page.locator('.setup-grid .spec-card');
  const first = await cards.nth(0).boundingBox();
  const second = await cards.nth(1).boundingBox();
  expect(first.x + first.width).toBeLessThanOrEqual(second.x);
  expect(Math.abs(first.y - second.y)).toBeLessThan(2);
});

test('Support wallets use two columns at 768 and three at 900', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  let tiles = page.locator('.wallet-tile');
  const first = await tiles.nth(0).boundingBox();
  const second = await tiles.nth(1).boundingBox();
  const third = await tiles.nth(2).boundingBox();
  expect(first.x + first.width).toBeLessThanOrEqual(second.x);
  expect(Math.abs(first.y - second.y)).toBeLessThan(2);
  expect(third.y).toBeGreaterThanOrEqual(second.y + second.height - 1);

  await page.setViewportSize({ width: 900, height: 900 });
  await page.evaluate(() => document.fonts.ready);
  tiles = page.locator('.wallet-tile');
  const firstWide = await tiles.nth(0).boundingBox();
  const secondWide = await tiles.nth(1).boundingBox();
  const thirdWide = await tiles.nth(2).boundingBox();
  expect(Math.abs(firstWide.y - secondWide.y)).toBeLessThan(2);
  expect(Math.abs(firstWide.y - thirdWide.y)).toBeLessThan(2);
});

test('work art is capped at its 736 px source width', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const art = await page.locator('.work-art').boundingBox();
  expect(art.width).toBeLessThanOrEqual(736);
});
