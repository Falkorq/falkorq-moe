import { test, expect } from './fixtures.js';

test('hero uses display large and A1 overlap on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const title = page.getByRole('heading', { level: 1, name: 'FALKORQ' });
  await expect(title).toBeVisible();
  const fontSize = await title.evaluate(el => getComputedStyle(el).fontSize);
  expect(fontSize).toBe('57px');
  const weight = await title.evaluate(el => getComputedStyle(el).fontWeight);
  expect(Number(weight)).toBeGreaterThanOrEqual(700);

  const art = await page.locator('.hero-art').boundingBox();
  const copy = await page.locator('.hero-copy').boundingBox();
  expect(art.y + art.height - copy.y).toBe(32);
});

test('hero keeps content and actions', async ({ page }) => {
  await page.goto('/');
  const hero = page.locator('#home');
  await expect(hero.getByText('Строю сообщества, перевожу мангу и делаю личные инструменты.')).toBeVisible();
  await expect(hero.getByRole('link', { name: 'Смотреть работы' })).toHaveAttribute('href', '#work');
  await expect(hero.getByRole('link', { name: 'Поддержать' })).toHaveAttribute('href', '#support');
  await expect(hero.locator('.hero-art img')).toHaveAttribute('alt', 'Vanilla из NEKOPARA');
});

test('hero actions clear the bottom navigation on a short phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const actions = await page.locator('.hero-actions').boundingBox();
  const nav = await page.locator('.nav-bar').boundingBox();
  expect(actions.y + actions.height).toBeLessThan(nav.y);
});

test('hero stays in one column on medium screens', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const art = await page.locator('.hero-art').boundingBox();
  const copy = await page.locator('.hero-copy').boundingBox();
  expect(copy.x).toBe(art.x);
  expect(copy.width).toBe(art.width);
  expect(art.y + art.height - copy.y).toBe(32);
});

test('hero uses two columns on desktop', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const art = await page.locator('.hero-art').boundingBox();
  const copy = await page.locator('.hero-copy').boundingBox();
  expect(copy.x + copy.width).toBeLessThanOrEqual(art.x);
  expect(copy.y).toBeLessThan(art.y + art.height);
  expect(art.y).toBeLessThan(copy.y + copy.height);
});
