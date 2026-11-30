import { test, expect } from './fixtures.js';

test('bottom navigation hides on user scroll down and returns on scroll up', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const nav = page.locator('#nav-bar');

  await page.evaluate(() => {
    window.dispatchEvent(new WheelEvent('wheel', { deltaY: 400, bubbles: true }));
    window.scrollTo({ top: 1000, behavior: 'instant' });
  });
  await expect(nav).toHaveClass(/is-hidden/);
  await expect(nav).toHaveJSProperty('inert', true);

  await page.evaluate(() => {
    window.dispatchEvent(new WheelEvent('wheel', { deltaY: -400, bubbles: true }));
    window.scrollTo({ top: 300, behavior: 'instant' });
  });
  await expect(nav).not.toHaveClass(/is-hidden/);
  await expect(nav).toHaveJSProperty('inert', false);
});

test('work groups become swipeable snap rows on phones', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('#work').evaluate((element) => {
    element.scrollIntoView({ block: 'start', behavior: 'instant' });
  });

  const grid = page.locator('.work-grid').first();
  const metrics = await grid.evaluate((element) => ({
    overflowX: getComputedStyle(element).overflowX,
    snap: getComputedStyle(element).scrollSnapType,
    scrollWidth: element.scrollWidth,
    clientWidth: element.clientWidth
  }));
  expect(metrics.overflowX).toBe('auto');
  expect(metrics.snap).toContain('inline');
  expect(metrics.scrollWidth).toBeGreaterThan(metrics.clientWidth);

  const progress = page.locator('.work-group__progress span').first();
  await expect.poll(() => progress.evaluate((element) => getComputedStyle(element).transform))
    .toContain('matrix(0');
  await grid.evaluate((element) => {
    element.scrollLeft = element.scrollWidth;
  });
  await expect.poll(() => progress.evaluate((element) => getComputedStyle(element).transform))
    .toContain('matrix(1');
});

test('avatar boop changes the sticker, spawns hearts and respects reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const sticker = page.locator('.sticker');

  const hearts = await page.evaluate(() => {
    document.querySelector('.sticker').click();
    return document.querySelectorAll('.boop-heart').length;
  });
  expect(hearts).toBe(5);
  await expect(sticker).toHaveText('nya~');
  await expect(sticker).toHaveAttribute('aria-label', 'nya~ Погладить Vanilla');
  await expect(page.locator('#avatar-status')).toHaveText('Vanilla мурчит: nya~');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const reducedHearts = await page.evaluate(() => {
    document.querySelector('.sticker').click();
    return document.querySelectorAll('.boop-heart').length;
  });
  expect(reducedHearts).toBe(0);
  await expect(page.locator('.hero-avatar')).toHaveCSS('animation-name', 'none');
});
