import { test, expect } from './fixtures.js';

function yunaDayLabel(days) {
  const lastTwo = days % 100;
  const last = days % 10;

  if (last === 1 && lastTwo !== 11) return 'день вместе';
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return 'дня вместе';
  return 'дней вместе';
}

test('Yuna counter matches days since 2025-06-01', async ({ page }) => {
  await page.goto('/');
  const expected = await page.evaluate(() => {
    const since = new Date('2025-06-01T00:00:00+03:00').getTime();
    return Math.max(0, Math.floor((Date.now() - since) / 86400000));
  });
  await expect(page.locator('#yuna-days')).toHaveText(String(expected));
  await expect(page.locator('#yuna-label')).toHaveText(yunaDayLabel(expected));
});

test('Yuna keeps photo and note', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 2, name: 'Yuna' })).toBeVisible();
  await expect(page.getByText('Поддерживаем друг друга и придумываем новое.')).toBeVisible();
  await expect(page.locator('.yuna-photo img')).toBeVisible();
});

test('Yuna shows subtitle, sign, and photo assets', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('#yuna');
  await expect(section.getByText('Вместе с 1 июня 2025')).toBeVisible();
  await expect(section.locator('#yuna-label')).toBeVisible();
  await expect(section.getByText('Yui & Yuna · Falkor')).toBeVisible();

  const source = section.locator('.yuna-photo source');
  await expect(source).toHaveAttribute('type', 'image/webp');
  await expect(source).toHaveAttribute(
    'srcset',
    'assets/hero-640.webp 640w, assets/hero-1080.webp 1080w'
  );

  const image = section.locator('.yuna-photo img');
  await expect(image).toHaveAttribute('src', 'assets/hero.jpg');
  await expect(image).toHaveAttribute('alt', 'Vanilla с надувным кругом');
  await expect(image).toHaveAttribute('width', '1080');
  await expect(image).toHaveAttribute('height', '1080');
  await expect(image).toHaveAttribute('loading', 'lazy');
  await expect(image).toHaveAttribute('decoding', 'async');
  await expect(section.locator('.yuna-photo__caption')).toHaveText('Vanilla · NEKOPARA');
});

test('Yuna photo loads from its sources', async ({ page }) => {
  await page.goto('/');
  const image = page.locator('.yuna-photo img');
  await image.scrollIntoViewIfNeeded();
  await expect.poll(() => image.evaluate((node) => node.naturalWidth)).toBeGreaterThan(0);
});

test('Yuna stacks cards on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const counter = await page.locator('.yuna-counter').boundingBox();
  const note = await page.locator('.yuna-note').boundingBox();
  expect(note.y).toBeGreaterThanOrEqual(counter.y + counter.height - 0.5);
  expect(counter.x).toBe(note.x);
});

test('Yuna places counter and note side by side on desktop', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const counter = await page.locator('.yuna-counter').boundingBox();
  const note = await page.locator('.yuna-note').boundingBox();
  expect(counter.x + counter.width).toBeLessThanOrEqual(note.x + 0.5);
  expect(Math.abs(counter.y - note.y)).toBeLessThan(1);
});

test('Yuna counter refreshes when the tab becomes visible', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    document.getElementById('yuna-days').textContent = '0';
    document.dispatchEvent(new Event('visibilitychange'));
  });
  const expected = await page.evaluate(() => {
    const since = new Date('2025-06-01T00:00:00+03:00').getTime();
    return Math.max(0, Math.floor((Date.now() - since) / 86400000));
  });
  await expect(page.locator('#yuna-days')).toHaveText(String(expected));
});
