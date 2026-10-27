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
  expect(copy.y).toBeLessThan(art.y + art.height);
});

test('hero keeps content and actions', async ({ page }) => {
  await page.goto('/');
  const hero = page.locator('#home');
  await expect(hero.getByText('Строю сообщества, перевожу мангу и делаю личные инструменты.')).toBeVisible();
  await expect(hero.getByRole('link', { name: 'Смотреть работы' })).toHaveAttribute('href', '#work');
  await expect(hero.getByRole('link', { name: 'Поддержать' })).toHaveAttribute('href', '#support');
});
