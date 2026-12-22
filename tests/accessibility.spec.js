import { test, expect } from './fixtures.js';
import AxeBuilder from '@axe-core/playwright';

const VIEWPORTS = [
  { name: 'mobile', width: 390, height: 844 },
  { name: 'desktop', width: 1280, height: 800 }
];

function summarize(violations) {
  return violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact,
    help: violation.help,
    nodes: violation.nodes.map((node) => node.target.join(' '))
  }));
}

async function ready(page) {
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => document.fonts.load('24px "Material Symbols Rounded"'));
  await page.evaluate(() => document.fonts.ready);
}

for (const viewport of VIEWPORTS) {
  for (const theme of ['light', 'dark']) {
    test(`axe finds no violations at ${viewport.name} in the ${theme} theme`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/');
      await page.evaluate((nextTheme) => {
        document.documentElement.dataset.theme = nextTheme;
      }, theme);
      await ready(page);

      const results = await new AxeBuilder({ page }).analyze();
      expect(summarize(results.violations)).toEqual([]);
    });
  }
}

test('axe finds no violations with the mobile More sheet open', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.locator('#more-button').click();
  await expect(page.getByRole('dialog', { name: 'Ещё' })).toBeVisible();
  await ready(page);

  const results = await new AxeBuilder({ page }).analyze();
  expect(summarize(results.violations)).toEqual([]);
});

test('axe finds no violations with the desktop More menu open', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.locator('#rail-more-button').click();
  await expect(page.getByRole('menu', { name: 'Ещё' })).toBeVisible();
  await ready(page);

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

test('interactive elements have accessible names and suppress the native tap overlay', async ({ page }) => {
  await page.goto('/');
  const unnamed = await page.evaluate(() => {
    const nodes = [...document.querySelectorAll('button, a')];
    return nodes.filter((node) => {
      const name = (node.getAttribute('aria-label') || node.textContent || '').trim();
      return !name;
    }).length;
  });
  expect(unnamed).toBe(0);
  const highlighted = await page.locator('button, a[href], button *, a[href] *, .hero-avatar, [tabindex="0"]')
    .evaluateAll((nodes) => nodes
      .filter((node) => getComputedStyle(node).webkitTapHighlightColor !== 'rgba(0, 0, 0, 0)')
      .map((node) => node.id || node.outerHTML.slice(0, 100)));
  expect(highlighted).toEqual([]);
});

test('More sheet relies on native dialog semantics', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('#more-sheet')).not.toHaveAttribute('role', 'dialog');
  await page.locator('#more-button').click();
  await expect(page.getByRole('dialog', { name: 'Ещё' })).toBeVisible();
});

test('active navigation icons use the filled Material Symbol', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const mobileFill = await page.locator('.nav-bar__item[aria-current="location"] .m3-icon')
    .evaluate((icon) => getComputedStyle(icon).fontVariationSettings);
  expect(mobileFill).toContain('"FILL" 1');

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  const desktopFill = await page.locator('.nav-rail__item[aria-current="location"] .m3-icon')
    .evaluate((icon) => getComputedStyle(icon).fontVariationSettings);
  expect(desktopFill).toContain('"FILL" 1');
});

test('app menu items keep the 3 px M3 focus ring', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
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
  expect(ring.width).toBe('3px');
  expect(ring.offset).toBe('2px');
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
  await expect(page.locator('#snackbar-text')).toHaveText('Скопировано');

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

test('reduced motion keeps content visible and removes spatial animation', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');

  const hero = await page.locator('.hero-avatar').evaluate((element) => {
    const style = getComputedStyle(element);
    return { opacity: style.opacity, animation: style.animationName };
  });
  expect(hero.opacity).toBe('1');
  expect(hero.animation).toBe('none');

  const shape = await page.locator('.hero-decor__shape').first().evaluate((element) => getComputedStyle(element).animationName);
  expect(shape).toBe('none');

  const reveal = await page.locator('[data-reveal]').first().evaluate((element) => getComputedStyle(element).opacity);
  expect(reveal).toBe('1');
});
