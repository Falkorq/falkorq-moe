import { test, expect } from './fixtures.js';

test('footer has a surface, padding, and 48 px targets', async ({ page }) => {
  await page.goto('/');
  const footer = page.locator('.site-footer');
  await footer.scrollIntoViewIfNeeded();

  const styles = await footer.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      background: style.backgroundColor,
      paddingTop: style.paddingTop,
      paddingBottom: style.paddingBottom,
      borderTop: style.borderTopWidth
    };
  });

  expect(styles.background).not.toBe('rgba(0, 0, 0, 0)');
  expect(styles.paddingTop).toBe('32px');
  expect(styles.paddingBottom).toBe('24px');
  expect(styles.borderTop).toBe('1px');

  const button = page.getByRole('button', { name: 'Наверх' });
  const buttonBox = await button.boundingBox();
  expect(buttonBox.height).toBeGreaterThanOrEqual(48);

  for (const link of await page.locator('.site-footer__links a').all()) {
    const box = await link.boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(48);
  }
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
