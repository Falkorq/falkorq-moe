import { test, expect } from './fixtures.js';

test('new shell has eight sections and landmarks', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('main > section')).toHaveCount(8);
  await expect(page.getByRole('banner')).toBeVisible();
  await expect(page.getByRole('main')).toBeVisible();
  await expect(page.getByRole('contentinfo')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'FALKORQ' })).toBeVisible();
  for (const name of ['Обо мне', 'Работы', 'Yuna', 'Сигналы', 'Сетап', 'Сети', 'Поддержка']) {
    await expect(page.getByRole('heading', { level: 2, name })).toBeVisible();
  }
  await expect(page.getByRole('contentinfo').getByRole('button', { name: 'Наверх' })).toBeVisible();
});

test('navigation has five entries and More', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Основная навигация' });
  await expect(nav.getByRole('link')).toHaveCount(4);
  await expect(nav.getByRole('button', { name: 'Ещё' })).toBeVisible();
});

test('old decorative layers are gone', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#cosmos-bg')).toHaveCount(0);
  await expect(page.locator('#preloader')).toHaveCount(0);
  await expect(page.locator('#back-to-top-fab')).toHaveCount(0);
});

test('no horizontal overflow at 360 px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  const overflow = await page.evaluate(() =>
    document.documentElement.scrollWidth > document.documentElement.clientWidth
  );
  expect(overflow).toBe(false);
});

test('page cannot be panned sideways', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const result = await page.evaluate(() => {
    window.scrollTo(240, 0);
    return {
      scrollX: window.scrollX,
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth
    };
  });
  expect(result.scrollX).toBe(0);
  expect(result.scrollWidth).toBe(result.clientWidth);
});

test('bottom navigation precedes main in document order', async ({ page }) => {
  await page.goto('/');
  const navBeforeMain = await page.evaluate(() => {
    const nav = document.getElementById('nav-bar');
    const main = document.querySelector('main');
    return Boolean(nav.compareDocumentPosition(main) & Node.DOCUMENT_POSITION_FOLLOWING);
  });
  expect(navBeforeMain).toBe(true);
});

test('desktop More menu lives inside a navigation landmark', async ({ page }) => {
  await page.goto('/');
  const landmark = page.locator('nav[aria-label="Дополнительная навигация"]');
  await expect(landmark).toHaveCount(1);
  await expect(landmark.locator('#more-menu')).toHaveCount(1);
});
