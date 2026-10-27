import { test, expect } from './fixtures.js';

test('setup keeps hardware and adds GitHub tools', async ({ page }) => {
  await page.goto('/');
  const setup = page.locator('#setup');
  await expect(page.getByRole('heading', { level: 2, name: 'Сетап' })).toBeVisible();
  await expect(setup.getByText('Intel Xeon E5-2680 v4')).toBeVisible();
  await expect(setup.getByText('Xiaomi 13')).toBeVisible();
  await expect(setup.getByText('Samsung Galaxy A06')).toBeVisible();
  await expect(setup.getByText('iPhone 8')).toBeVisible();
  for (const tool of ['Python', 'JavaScript', 'React', 'Node.js', 'C++', 'Rust', 'SQLite', 'Cloudflare', 'After Effects', 'Photoshop']) {
    await expect(setup.getByText(tool, { exact: true })).toBeVisible();
  }
  await expect(setup.getByText('DeepSeek API')).toBeVisible();
});
