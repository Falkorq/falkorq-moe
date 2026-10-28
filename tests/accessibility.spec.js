import { test, expect } from './fixtures.js';
import AxeBuilder from '@axe-core/playwright';

const VIEWPORTS = [
  { name: 'mobile', width: 390, height: 844 },
  { name: 'desktop', width: 1280, height: 800 }
];

const THEMES = ['light', 'dark'];

function summarize(violations) {
  return violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact,
    help: violation.help,
    nodes: violation.nodes.map((node) => node.target.join(' '))
  }));
}

for (const viewport of VIEWPORTS) {
  for (const theme of THEMES) {
    test(`axe finds no violations at ${viewport.name} in the ${theme} theme`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/');
      await page.evaluate((nextTheme) => {
        document.documentElement.dataset.theme = nextTheme;
      }, theme);
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(() => document.fonts.load('24px "Material Symbols Rounded"'));
      await page.evaluate(() => document.fonts.ready);

      const results = await new AxeBuilder({ page }).analyze();
      expect(summarize(results.violations)).toEqual([]);
    });
  }
}

test('axe finds no violations with the mobile More sheet open', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Основная навигация' })
    .getByRole('button', { name: 'Ещё' }).click();
  await expect(page.getByRole('dialog', { name: 'Ещё' })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => document.fonts.load('24px "Material Symbols Rounded"'));

  const results = await new AxeBuilder({ page }).analyze();
  expect(summarize(results.violations)).toEqual([]);
});

test('axe finds no violations with the desktop More menu open', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Боковая навигация' })
    .getByRole('button', { name: 'Ещё' }).click();
  await expect(page.getByRole('menu', { name: 'Ещё' })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => document.fonts.load('24px "Material Symbols Rounded"'));

  const results = await new AxeBuilder({ page }).analyze();
  expect(summarize(results.violations)).toEqual([]);
});

test('skip link moves focus to main', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Перейти к содержанию' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
});

test('interactive elements have accessible names', async ({ page }) => {
  await page.goto('/');
  const unnamed = await page.evaluate(() => {
    const nodes = [...document.querySelectorAll('button, a')];
    return nodes.filter((node) => {
      const name = (node.getAttribute('aria-label') || node.textContent || '').trim();
      return !name;
    }).length;
  });
  expect(unnamed).toBe(0);
});

test('more sheet relies on native dialog semantics', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#more-sheet')).not.toHaveAttribute('role', 'dialog');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('navigation', { name: 'Основная навигация' })
    .getByRole('button', { name: 'Ещё' }).click();
  await expect(page.getByRole('dialog', { name: 'Ещё' })).toBeVisible();
});

test('quote card is a named group and English quotes declare their language', async ({ page }) => {
  await page.goto('/');
  const quote = page.locator('#signals-quote');
  await expect(quote).toHaveAttribute('role', 'group');
  await expect(quote).toHaveAttribute('aria-label', /Цитата/);
  await expect(page.getByRole('group', { name: /Цитата/ })).toBeVisible();
  await expect(page.locator('#quote-text')).toHaveAttribute('lang', 'en');
  await expect(page.locator('.site-footer__quote blockquote')).toHaveAttribute('lang', 'en');
});

test('active navigation icons use the filled Material Symbol', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const mobileFill = await page.locator('.nav-bar__item[aria-current="location"] .m3-icon')
    .evaluate((icon) => getComputedStyle(icon).fontVariationSettings);
  expect(mobileFill).toContain('"FILL" 1');

  await page.setViewportSize({ width: 1280, height: 800 });
  const desktopFill = await page.locator('.nav-rail__item[aria-current="location"] .m3-icon')
    .evaluate((icon) => getComputedStyle(icon).fontVariationSettings);
  expect(desktopFill).toContain('"FILL" 1');
});

test('app menu items keep the global focus ring', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(page.locator('#app-menu-button')).toBeFocused();
  await page.keyboard.press('Enter');

  const firstItem = page.locator('#app-menu [role="menuitem"]').first();
  await expect(firstItem).toBeFocused();
  const ring = await firstItem.evaluate((item) => {
    const style = getComputedStyle(item);
    return {
      offset: style.outlineOffset,
      width: style.outlineWidth,
      focusVisible: item.matches(':focus-visible')
    };
  });
  expect(ring.focusVisible).toBe(true);
  expect(ring.width).toBe('2px');
  expect(ring.offset).toBe('2px');
});

test('Space activates links in the app menu and the More menu', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');

  await page.locator('#app-menu-button').click();
  const appItem = page.locator('#app-menu [role="menuitem"]').first();
  await expect(appItem).toBeFocused();
  await page.evaluate(() => {
    const item = document.querySelector('#app-menu [role="menuitem"]');
    item.setAttribute('href', '#networks');
    item.removeAttribute('target');
  });
  await page.keyboard.press('Space');
  await expect(page).toHaveURL(/#networks$/);
  await expect(page.locator('#app-menu')).toBeHidden();

  await page.getByRole('navigation', { name: 'Боковая навигация' })
    .getByRole('button', { name: 'Ещё' }).click();
  const moreItem = page.getByRole('menuitem', { name: 'Yuna' });
  await expect(moreItem).toBeFocused();
  await page.keyboard.press('Space');
  await expect(page).toHaveURL(/#yuna$/);
  await expect(page.getByRole('menu', { name: 'Ещё' })).toBeHidden();
});

test('snackbar becomes visible before its message is set', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    window.__snackbarRecords = [];
    const snackbar = document.getElementById('snackbar');
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        if (record.type === 'attributes') {
          window.__snackbarRecords.push({
            type: 'attribute',
            id: record.target.id,
            name: record.attributeName
          });
          continue;
        }
        const element = record.target.nodeType === Node.ELEMENT_NODE
          ? record.target
          : record.target.parentElement;
        window.__snackbarRecords.push({ type: 'text', id: element ? element.id : '' });
      }
    });
    observer.observe(snackbar, {
      attributes: true,
      attributeFilter: ['hidden'],
      childList: true,
      characterData: true,
      subtree: true
    });
  });

  await page.locator('[data-copy="nyuriri"]').click();
  await expect(page.locator('#snackbar')).toBeVisible();

  const records = await page.evaluate(() => window.__snackbarRecords);
  const hiddenIndex = records.findIndex(
    (record) => record.type === 'attribute' && record.id === 'snackbar' && record.name === 'hidden'
  );
  const textIndex = records.findIndex(
    (record) => record.type === 'text' && record.id === 'snackbar-text'
  );
  expect(hiddenIndex).toBeGreaterThanOrEqual(0);
  expect(textIndex).toBeGreaterThan(hiddenIndex);
});

test('snackbar pauses auto-hide while focused and restores focus', async ({ page }) => {
  await page.goto('/');
  const tile = page.locator('[data-copy="nyuriri"]');
  await tile.focus();
  await page.keyboard.press('Enter');

  const snackbar = page.locator('#snackbar');
  const action = page.locator('#snackbar-action');
  await expect(snackbar).toBeVisible();
  await action.focus();

  await page.waitForTimeout(4500);
  await expect(snackbar).toBeVisible();

  await page.keyboard.press('Enter');
  await expect(snackbar).toBeHidden();
  await expect(tile).toBeFocused();
});

test('snackbar action participates in the ripple', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-copy="nyuriri"]').click();

  const action = page.locator('#snackbar-action');
  await expect(action).toBeVisible();
  await action.dispatchEvent('pointerdown', { button: 0, clientX: 16, clientY: 16 });
  await expect(action.locator('.ripple')).toHaveCount(1);
});
