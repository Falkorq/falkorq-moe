import { test, expect } from './fixtures.js';

const SECTIONS = ['home', 'about', 'yuna', 'work', 'signals', 'setup', 'networks', 'support'];

test('page loads with one h1, all sections and landmarks', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Yui Titov / Falkorq');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('#home-title')).toHaveAccessibleName('Yui Titov, также Falkorq');

  for (const id of SECTIONS) {
    await expect(page.locator(`#${id}`)).toHaveCount(1);
  }

  await expect(page.locator('main#main')).toHaveCount(1);
  await expect(page.locator('nav[aria-label="Основная навигация"]')).toHaveCount(1);
  await expect(page.locator('nav[aria-label="Боковая навигация"]')).toHaveCount(1);
  await expect(page.locator('.site-footer')).toHaveCount(1);
});

test('page has no horizontal overflow at 360, 390, 768 and 1280', async ({ page }) => {
  await page.goto('/');
  for (const width of [360, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(150);
    const metrics = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth
    }));
    expect(metrics.scrollWidth, `overflow at ${width}px`).toBeLessThanOrEqual(metrics.clientWidth + 1);
  }
});

test('no page errors on a normal load', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1000);
  expect(errors).toEqual([]);
});

test('stats and GitHub data render after load', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#now-track')).toHaveText('Test Track', { timeout: 5000 });
  await expect(page.locator('#gh-repos')).toHaveText('12');
  await expect(page.locator('#gh-stars')).toHaveText('17');
});
