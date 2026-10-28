import { test, expect } from './fixtures.js';

test('hero uses an expressive display title with A1 overlap on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const title = page.getByRole('heading', { level: 1, name: 'FALKORQ' });
  await expect(title).toBeVisible();
  const fontSize = await title.evaluate(el => Number.parseFloat(getComputedStyle(el).fontSize));
  expect(fontSize).toBeGreaterThanOrEqual(60);
  expect(fontSize).toBeLessThanOrEqual(76);
  const weight = await title.evaluate(el => getComputedStyle(el).fontWeight);
  expect(Number(weight)).toBeGreaterThanOrEqual(600);

  const art = await page.locator('.hero-art').boundingBox();
  const copy = await page.locator('.hero-copy').boundingBox();
  expect(art.y + art.height - copy.y).toBe(32);
});

test('hero keeps content and actions', async ({ page }) => {
  await page.goto('/');
  const hero = page.locator('#home');
  await expect(hero.getByText('Работаю с Telegram-сообществами')).toBeVisible();
  await expect(hero.getByText('Охват больше 30 тыс.')).toBeVisible();
  await expect(hero.getByText('30K+ охвата')).toBeVisible();
  await expect(hero.getByRole('link', { name: 'Смотреть работы' })).toHaveAttribute('href', '#work');
  await expect(hero.getByRole('link', { name: 'Поддержать' })).toHaveAttribute('href', '#support');
  await expect(hero.locator('.hero-art img')).toHaveAttribute('alt', 'Vanilla из NEKOPARA');
});

const SHORT_PHONES = [
  { width: 375, height: 667 },
  { width: 360, height: 740 },
  { width: 390, height: 760 },
  { width: 390, height: 844 },
  { width: 360, height: 800 }
];

for (const viewport of SHORT_PHONES) {
  test(`hero actions clear the bottom navigation at ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);

    const actions = await page.locator('.hero-actions').boundingBox();
    const nav = await page.locator('.nav-bar').boundingBox();
    expect(actions.y + actions.height).toBeLessThan(nav.y);

    for (const button of await page.locator('.hero-actions .button').all()) {
      const box = await button.boundingBox();
      expect(box.height).toBeGreaterThanOrEqual(48);
    }

    const art = page.locator('.hero-art img');
    await expect(art).toBeVisible();
    await expect.poll(() => art.evaluate((image) => image.naturalWidth)).toBeGreaterThan(0);
  });
}

test('hero card keeps symmetrical side padding on short phones', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 760 });
  await page.goto('/');
  const data = await page.evaluate(() => {
    const copy = document.querySelector('.hero-copy');
    const style = getComputedStyle(copy);
    const copyRect = copy.getBoundingClientRect();
    const rangeRight = (selector) => {
      const range = document.createRange();
      range.selectNodeContents(document.querySelector(selector));
      return range.getBoundingClientRect().right;
    };
    const boxRight = (selector) =>
      document.querySelector(selector).getBoundingClientRect().right;
    return {
      paddingLeft: style.paddingLeft,
      paddingRight: style.paddingRight,
      titleGap: copyRect.right - rangeRight('.hero-title'),
      textGap: copyRect.right - rangeRight('.hero-text'),
      chipsGap: copyRect.right - boxRight('.hero-chips'),
      actionsGap: copyRect.right - boxRight('.hero-actions')
    };
  });

  expect(data.paddingLeft).toBe('16px');
  expect(data.paddingRight).toBe('16px');
  for (const gap of [data.titleGap, data.textGap, data.chipsGap, data.actionsGap]) {
    expect(gap).toBeGreaterThanOrEqual(16);
  }
});

test('hero CTA clears the nav with a 34 px bottom safe-area inset', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => {
    document.documentElement.style.setProperty('--safe-area-bottom', '34px');
  });
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(resolve)));

  const actions = await page.locator('.hero-actions').boundingBox();
  const nav = await page.locator('.nav-bar').boundingBox();
  expect(nav.height).toBeGreaterThanOrEqual(114);
  expect(actions.y + actions.height).toBeLessThan(nav.y);

  for (const button of await page.locator('.hero-actions .button').all()) {
    const box = await button.boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(48);
  }
});

test('hero stays in one column on medium screens with capped art', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const art = await page.locator('.hero-art').boundingBox();
  const copy = await page.locator('.hero-copy').boundingBox();
  expect(copy.x).toBe(art.x);
  expect(copy.width).toBe(art.width);
  expect(art.y + art.height - copy.y).toBe(32);
  expect(art.height).toBeLessThanOrEqual(320);
});

test('hero CTAs update the hash and focus the target heading', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('link', { name: 'Смотреть работы' }).click();
  await expect(page).toHaveURL(/#work$/);
  await expect(page.getByRole('heading', { level: 2, name: 'Работы' })).toBeFocused();

  await page.goto('/');
  await page.getByRole('link', { name: 'Поддержать' }).click();
  await expect(page).toHaveURL(/#support$/);
  await expect(page.getByRole('heading', { level: 2, name: 'Поддержка' })).toBeFocused();
});

test('hero uses two columns on desktop', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const art = await page.locator('.hero-art').boundingBox();
  const copy = await page.locator('.hero-copy').boundingBox();
  expect(copy.x + copy.width).toBeLessThanOrEqual(art.x);
  expect(copy.y).toBeLessThan(art.y + art.height);
  expect(art.y).toBeLessThan(copy.y + copy.height);
});
