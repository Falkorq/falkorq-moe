import { test, expect } from './fixtures.js';

test('about keeps the portrait, bio, three cards and figures', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.about-portrait')).toBeVisible();
  await page.locator('.about-portrait').scrollIntoViewIfNeeded();
  await expect.poll(async () => page.locator('.about-portrait img').evaluate((image) => image.naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator('.about-lead__text')).toContainText('Пять лет работаю с Telegram-сообществами');
  await expect(page.locator('.feature-card')).toHaveCount(3);
  await expect(page.locator('.feature-card__title')).toContainText(['Сообщества', 'Перевод', 'Код']);
  await expect(page.locator('.stat')).toHaveCount(4);
  await expect(page.locator('.stat-strip')).toContainText('30K+');
});

test('above-fold content is instant and below-fold cards reveal on scroll', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const leadOpacity = await page.locator('.about-lead').evaluate((element) => getComputedStyle(element).opacity);
  expect(leadOpacity).toBe('1');

  const work = page.locator('.work-card').first();
  const before = await work.evaluate((element) => getComputedStyle(element).opacity);
  expect(before).toBe('0');
  await work.scrollIntoViewIfNeeded();
  await expect.poll(async () => work.evaluate((element) => getComputedStyle(element).opacity)).toBe('1');
});

test('Yuna keeps the photo, day counter and note', async ({ page }) => {
  await page.goto('/');
  await page.locator('#yuna').scrollIntoViewIfNeeded();
  await expect(page.locator('.yuna-counter__value')).toHaveText(/^\d[\d\s]*$/);
  const days = Number((await page.locator('.yuna-counter__value').textContent()).replace(/\s/g, ''));
  expect(days).toBeGreaterThan(500);
  await expect(page.locator('#yuna-label')).toHaveText(/д(ень|ня|ней) вместе/);
  await expect(page.locator('.yuna-note')).toHaveText('Поддерживаем друг друга и придумываем новое.');
  await expect(page.locator('.yuna-sign')).toHaveText('Yui & Yuna');
  await expect.poll(async () => page.locator('.yuna-photo img').evaluate((image) => image.naturalWidth)).toBeGreaterThan(0);
});

test('work lists five projects, roles and the art card', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.work-card')).toHaveCount(5);
  await expect(page.locator('.work-card__title')).toContainText([
    'AstreaMedia',
    'Seimei',
    'Titans of Loneliness',
    'DiwineWaifus',
    'LilithTeam'
  ]);
  await expect(page.getByText('Сооснователь', { exact: true })).toHaveCount(2);
  await expect(page.getByText('Участник', { exact: true })).toHaveCount(1);
  await page.locator('.work-art').scrollIntoViewIfNeeded();
  await expect.poll(async () => page.locator('.work-art img').evaluate((image) => image.naturalWidth)).toBeGreaterThan(0);
});

test('setup tabs switch with click and keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('.tab')).toHaveCount(3);
  await expect(page.locator('#setup-tab-station')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#setup-panel-station')).toBeVisible();
  await expect(page.locator('#setup-panel-phones')).toBeHidden();

  await page.locator('#setup-tab-phones').click();
  await expect(page.locator('#setup-tab-phones')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#setup-panel-phones')).toBeVisible();
  await expect(page.locator('#setup-panel-station')).toBeHidden();
  await expect(page.locator('#setup-panel-phones')).toContainText('Xiaomi 13');

  await page.locator('#setup-tab-phones').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#setup-tab-code')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#setup-tab-code')).toBeFocused();
  await expect(page.locator('#setup-panel-code')).toContainText('DeepSeek API');

  await page.keyboard.press('Home');
  await expect(page.locator('#setup-tab-station')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#setup-panel-station')).toContainText('Intel Xeon E5-2697A v4');

  const indicator = await page.locator('#tab-indicator').evaluate((element) => {
    const style = element.getBoundingClientRect();
    return { width: style.width, transform: getComputedStyle(element).transform };
  });
  expect(indicator.width).toBeGreaterThan(80);
  expect(indicator.transform).not.toBe('none');
});

test('networks expose all contacts and copy Discord', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('.network-group')).toHaveCount(3);
  await expect(page.locator('.link-row')).toHaveCount(15);
  await expect(page.locator('.link-row[href="https://t.me/falkorq"]')).toHaveCount(1);
  await expect(page.locator('.link-row[href="https://github.com/Falkorq"]')).toHaveCount(1);
  await expect(page.locator('.link-row[href*="shikimori"]')).toHaveCount(1);
  await expect(page.locator('.link-row[href*="myanimelist"]')).toHaveCount(1);

  await page.locator('[data-copy="nyuriri"]').scrollIntoViewIfNeeded();
  await page.locator('[data-copy="nyuriri"]').click();
  await expect(page.locator('#snackbar')).toBeVisible();
  await expect(page.locator('#snackbar-text')).toHaveText('Скопировано');
  await expect(page.locator('[data-copy="nyuriri"] [data-copy-icon]')).toHaveText('check_circle');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe('nyuriri');
});

test('support keeps six wallets and two invoices, with copy', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('.wallet')).toHaveCount(6);
  await expect(page.locator('.invoice')).toHaveCount(2);
  await expect(page.locator('.wallet').first()).toContainText('yui-falkorq.ton');
  await expect(page.locator('.wallet').first()).toContainText('Предпочтительно');

  await page.locator('.wallet').first().scrollIntoViewIfNeeded();
  await page.locator('.wallet').first().click();
  await expect(page.locator('#snackbar-text')).toHaveText('Скопировано');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe('yui-falkorq.ton');
});

test('long wallet addresses never overflow at 360 px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  await page.locator('#support').scrollIntoViewIfNeeded();
  const overflow = await page.evaluate(() => {
    const wallets = [...document.querySelectorAll('.wallet')];
    return wallets.some((wallet) => wallet.scrollWidth > wallet.clientWidth + 1);
  });
  expect(overflow).toBe(false);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});
