import { test, expect } from './fixtures.js';

test('work lists five projects and roles', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 2, name: 'Работы' })).toBeVisible();
  for (const name of ['AstreaMedia', 'Seimei', 'Titans of Loneliness', 'DiwineWaifus', 'LilithTeam']) {
    await expect(page.getByRole('heading', { level: 3, name })).toBeVisible();
  }
  await expect(page.locator('#work').getByText('Управление')).toBeVisible();
  await expect(page.locator('#work').getByText('Перевод и типографика')).toBeVisible();
  await expect(page.locator('#work').getByText('Менеджер')).toHaveCount(0);
  await expect(page.getByText('Сооснователь')).toHaveCount(2);
  await expect(page.getByText('Участник')).toHaveCount(1);
});
