import { test, expect } from './fixtures.js';

test('footer has a surface, padding, and 48 px targets', async ({ page }) => {
  await page.goto('/');
  const footer = page.locator('.site-footer');
  await footer.scrollIntoViewIfNeeded();

  await expect(footer).toHaveCSS('background-color', 'rgb(242, 243, 250)');
  await expect(footer).toHaveCSS('padding-top', '32px');
  await expect(footer).toHaveCSS('padding-bottom', '24px');
  await expect(footer).toHaveCSS('border-top-width', '1px');

  const button = page.getByRole('button', { name: 'Наверх' });
  const buttonBox = await button.boundingBox();
  expect(buttonBox.height).toBeGreaterThanOrEqual(48);

  for (const link of await page.locator('.site-footer__links a').all()) {
    const box = await link.boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(48);
  }
});

test('back-to-top ripple does not change the button box', async ({ page }) => {
  await page.goto('/');
  const button = page.locator('#back-to-top');
  await button.scrollIntoViewIfNeeded();
  await expect(button).toHaveCSS('display', 'flex');
  const result = await button.evaluate((element) => {
    const before = element.getBoundingClientRect();
    const point = {
      x: before.left + before.width / 2,
      y: before.top + before.height / 2
    };
    element.dispatchEvent(new PointerEvent('pointerdown', {
      bubbles: true,
      cancelable: true,
      button: 0,
      clientX: point.x,
      clientY: point.y
    }));
    const after = element.getBoundingClientRect();
    return {
      ripple: Boolean(element.querySelector(':scope > .ripple')),
      before: { width: before.width, height: before.height },
      after: { width: after.width, height: after.height }
    };
  });

  expect(result.ripple).toBe(true);
  expect(Math.abs(result.after.width - result.before.width)).toBeLessThanOrEqual(0.5);
  expect(Math.abs(result.after.height - result.before.height)).toBeLessThanOrEqual(0.5);
});

test('footer fits at 360 px in both themes', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  await page.locator('.site-footer').scrollIntoViewIfNeeded();

  const light = await page.locator('.site-footer').evaluate(
    (element) => getComputedStyle(element).backgroundColor
  );
  expect(light).toBe('rgb(242, 243, 250)');

  await page.evaluate(() => {
    document.documentElement.dataset.theme = 'dark';
  });
  const dark = await page.locator('.site-footer').evaluate(
    (element) => getComputedStyle(element).backgroundColor
  );
  expect(dark).toBe('rgb(25, 28, 32)');

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth
  );
  expect(overflow).toBe(false);
});
