import { test, expect } from './fixtures.js';

test('mobile shows the floating bottom navigation, desktop shows the rail', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('#nav-bar')).toBeVisible();
  await expect(page.locator('#nav-rail')).toBeHidden();

  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(page.locator('#nav-rail')).toBeVisible();
  await expect(page.locator('#nav-bar')).toBeHidden();
});

test('primary navigation updates the hash, active state and focus', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.evaluate(() => {
    window.workScrollDone = new Promise((resolve) => {
      document.addEventListener('scrollend', () => resolve(true), { once: true });
    });
  });
  await page.getByRole('navigation', { name: 'Основная навигация' })
    .getByRole('link', { name: 'Работы' }).click();
  await expect(page).toHaveURL(/#work$/);
  await expect(page.locator('#work-title')).toBeFocused();
  await expect(page.locator('.nav-bar__item[href="#work"]')).toHaveAttribute('aria-current', 'location');
  await expect(page.locator('.nav-bar__item[href="#home"]')).not.toHaveAttribute('aria-current');

  await expect.poll(async () => page.locator('.nav-bar__item[href="#work"] .m3-icon')
    .evaluate((icon) => getComputedStyle(icon).fontVariationSettings)).toContain('"FILL" 1');
  await page.evaluate(() => window.workScrollDone);
  await expect(page.getByRole('heading', { name: 'Astrea Hub' })).toBeInViewport({ ratio: 1 });
});

test('the mobile More sheet opens, traps the dialog and returns focus', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const more = page.locator('#more-button');
  await more.click();
  const dialog = page.getByRole('dialog', { name: 'Ещё' });
  await expect(dialog).toBeVisible();
  await expect(page.locator('#more-sheet-close')).toBeFocused();
  await expect(more).toHaveAttribute('aria-expanded', 'true');

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(more).toBeFocused();
  await expect(more).toHaveAttribute('aria-expanded', 'false');
});

test('the More sheet closes on the scrim and navigates from a link', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('#more-button').click();
  await expect(page.getByRole('dialog', { name: 'Ещё' })).toBeVisible();
  await page.locator('.more-sheet__scrim').click({ position: { x: 10, y: 10 } });
  await expect(page.getByRole('dialog', { name: 'Ещё' })).toBeHidden();

  await page.locator('#more-button').click();
  await page.locator('.more-sheet__item[href="#yuna"]').click();
  await expect(page).toHaveURL(/#yuna$/);
  await expect(page.locator('#more-sheet')).toBeHidden();
  await expect(page.locator('#yuna-title')).toBeFocused();
  await expect(page.locator('.more-sheet__item[href="#yuna"]')).toHaveAttribute('aria-current', 'location');
  await expect(page.locator('#more-button')).toHaveClass(/is-active/);
});

test('desktop More menu opens and closes with the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  const railMore = page.locator('#rail-more-button');
  await railMore.click();
  const menu = page.getByRole('menu', { name: 'Ещё' });
  await expect(menu).toBeVisible();
  await expect(page.locator('#more-menu .more-menu__item').first()).toBeFocused();
  await expect(railMore).toHaveAttribute('aria-expanded', 'true');

  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(railMore).toBeFocused();
});

test('scrollspy marks secondary sections and the More button', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('#setup').evaluate((element) => {
    element.scrollIntoView({ block: 'start', behavior: 'instant' });
  });
  await expect(page.locator('#more-button')).toHaveClass(/is-active/, { timeout: 4000 });
  await page.locator('#more-button').click();
  await expect(page.locator('.more-sheet__item[href="#setup"]')).toHaveAttribute('aria-current', 'location');
  await expect(page.locator('.nav-bar__item[aria-current="location"]')).toHaveCount(0);
});

test('back to top returns to home and focuses the title', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('#support').scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await page.locator('#back-to-top').click();
  await expect(page).toHaveURL(/#home$/);
  await expect(page.locator('#home-title')).toBeFocused();
  await expect(page.locator('.nav-bar__item[href="#home"]')).toHaveAttribute('aria-current', 'location');
});
