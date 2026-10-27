import { test, expect } from './fixtures.js';

test('mobile shows bottom navigation, desktop shows rail', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByRole('navigation', { name: 'Основная навигация' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Боковая навигация' })).toBeHidden();

  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(page.getByRole('navigation', { name: 'Боковая навигация' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Основная навигация' })).toBeHidden();
});

test('More opens a dialog and returns focus', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const more = page.getByRole('navigation', { name: 'Основная навигация' })
    .getByRole('button', { name: 'Ещё' });
  await more.click();
  const dialog = page.getByRole('dialog', { name: 'Ещё' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('link', { name: 'Yuna' })).toBeVisible();
  await page.keyboard.press('Tab');
  const focusInside = await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'));
  expect(focusInside).toBe(true);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(more).toBeFocused();
});

test('desktop More opens a menu', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Боковая навигация' })
    .getByRole('button', { name: 'Ещё' }).click();
  const menu = page.getByRole('menu', { name: 'Ещё' });
  await expect(menu).toBeVisible();
  await expect(menu.getByRole('menuitem', { name: 'Yuna' })).toBeVisible();
});

test('clicking a nav item scrolls and marks active', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Основная навигация' });
  await nav.getByRole('link', { name: 'Работы' }).click();
  await expect(page).toHaveURL(/#work$/);
  await expect(page.getByRole('heading', { level: 2, name: 'Работы' })).toBeInViewport();
  await expect(nav.getByRole('link', { name: 'Работы' })).toHaveAttribute('aria-current', 'location');
});

test('footer back-to-top returns to the top', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Наверх' }).click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test('sheet closes on backdrop click and returns focus', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const more = page.getByRole('navigation', { name: 'Основная навигация' })
    .getByRole('button', { name: 'Ещё' });
  await more.click();
  const dialog = page.getByRole('dialog', { name: 'Ещё' });
  await expect(dialog).toBeVisible();
  await page.mouse.click(195, 120);
  await expect(dialog).toBeHidden();
  await expect(more).toBeFocused();
});

test('sheet link closes, updates hash, and focuses the heading', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Основная навигация' })
    .getByRole('button', { name: 'Ещё' }).click();
  const dialog = page.getByRole('dialog', { name: 'Ещё' });
  await dialog.getByRole('link', { name: 'Yuna' }).click();
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(/#yuna$/);
  const heading = page.getByRole('heading', { level: 2, name: 'Yuna' });
  await expect(heading).toBeFocused();
  await expect(heading).toBeInViewport();
  await expect(page.getByRole('navigation', { name: 'Основная навигация' })
    .getByRole('button', { name: 'Ещё' })).toHaveClass(/is-active/);
});

test('menu closes on escape and outside click', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  const more = page.getByRole('navigation', { name: 'Боковая навигация' })
    .getByRole('button', { name: 'Ещё' });
  await more.click();
  const menu = page.getByRole('menu', { name: 'Ещё' });
  await expect(menu).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(more).toBeFocused();

  await more.click();
  await expect(menu).toBeVisible();
  await page.mouse.click(700, 100);
  await expect(menu).toBeHidden();
});

test('menu item closes, updates hash, and focuses the heading', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Боковая навигация' })
    .getByRole('button', { name: 'Ещё' }).click();
  const menu = page.getByRole('menu', { name: 'Ещё' });
  await menu.getByRole('menuitem', { name: 'Сетап' }).click();
  await expect(menu).toBeHidden();
  await expect(page).toHaveURL(/#setup$/);
  const heading = page.getByRole('heading', { level: 2, name: 'Сетап' });
  await expect(heading).toBeFocused();
  await expect(heading).toBeInViewport();
});

test('swipe down closes the sheet', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const more = page.getByRole('navigation', { name: 'Основная навигация' })
    .getByRole('button', { name: 'Ещё' });
  await more.click();
  const dialog = page.getByRole('dialog', { name: 'Ещё' });
  await expect(dialog).toBeVisible();

  await page.evaluate(() => {
    const surface = document.querySelector('.more-sheet__surface');
    const makeTouch = (y) => new Touch({
      identifier: 1,
      target: surface,
      clientX: 195,
      clientY: y,
      pageX: 195,
      pageY: y,
      screenX: 195,
      screenY: y
    });
    const fire = (type, y) => {
      const touch = makeTouch(y);
      const isEnd = type === 'touchend';
      surface.dispatchEvent(new TouchEvent(type, {
        bubbles: true,
        cancelable: true,
        touches: isEnd ? [] : [touch],
        targetTouches: isEnd ? [] : [touch],
        changedTouches: [touch]
      }));
    };
    fire('touchstart', 700);
    fire('touchend', 780);
  });

  await expect(dialog).toBeHidden();
  await expect(more).toBeFocused();
});
