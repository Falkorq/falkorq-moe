import { test, expect } from './fixtures.js';

test('about keeps bio, portrait, and three cards', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 2, name: 'Обо мне' })).toBeVisible();
  await expect(page.getByText('Меня зовут Yui.')).toBeVisible();
  await expect(page.locator('.about-portrait img')).toHaveAttribute('alt', 'Vanilla у моря');
  for (const name of ['Сообщества', 'Перевод и типографика', 'Инструменты и автоматизация']) {
    await expect(page.getByRole('heading', { level: 3, name })).toBeVisible();
  }
  await expect(page.locator('#about').getByText('17 лет')).toBeVisible();
  await expect(page.locator('#about').getByText('RU / EN')).toBeVisible();
});
