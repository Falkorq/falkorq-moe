import { test, expect } from './fixtures.js';

test('static server serves the site', async ({ page }) => {
  const response = await page.goto('/');
  expect(response.status()).toBe(200);
  await expect(page).toHaveTitle(/falkor/i);
});
