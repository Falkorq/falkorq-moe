import { test, expect } from './fixtures.js';

async function swipe(page, selector, fromX, toX, y = 300) {
  await page.evaluate(({ selector, fromX, toX, y }) => {
    const element = document.querySelector(selector);
    if (!element) return;
    const fire = (type, x) => element.dispatchEvent(new PointerEvent(type, {
      bubbles: true,
      pointerType: 'touch',
      pointerId: 7,
      clientX: x,
      clientY: y
    }));
    fire('pointerdown', fromX);
    fire('pointerup', toX);
  }, { selector, fromX, toX, y });
}

test('swiping the setup panels changes tabs', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('#setup').scrollIntoViewIfNeeded();
  await expect(page.locator('#setup-tab-station')).toHaveAttribute('aria-selected', 'true');

  await swipe(page, '.tab-panels', 320, 80);
  await expect(page.locator('#setup-tab-phones')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#setup-panel-phones')).toBeVisible();

  await swipe(page, '.tab-panels', 80, 320);
  await expect(page.locator('#setup-tab-station')).toHaveAttribute('aria-selected', 'true');
});

test('swiping the quote card moves to another quote', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('#quote-card').scrollIntoViewIfNeeded();
  const quote = page.locator('#quote-text');
  const before = await quote.textContent();

  await swipe(page, '#quote-card', 320, 80);
  await expect(quote).not.toHaveText(before);
  await expect(page.locator('#quote-source')).not.toHaveText('');
});

test('long-pressing the wallet address copies it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('#support').scrollIntoViewIfNeeded();
  const address = page.locator('#wallet-address');
  const value = (await address.textContent()).trim();

  await page.evaluate(() => {
    const element = document.querySelector('#wallet-address');
    element.dispatchEvent(new PointerEvent('pointerdown', {
      bubbles: true,
      pointerType: 'touch',
      pointerId: 11,
      clientX: 120,
      clientY: 300
    }));
  });
  await page.waitForTimeout(600);
  await page.evaluate(() => {
    const element = document.querySelector('#wallet-address');
    element.dispatchEvent(new PointerEvent('pointerup', {
      bubbles: true,
      pointerType: 'touch',
      pointerId: 11,
      clientX: 120,
      clientY: 300
    }));
  });

  await expect(page.locator('#snackbar')).toBeVisible();
  await expect(page.locator('#snackbar-text')).toHaveText('Скопировано');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(value);
});
