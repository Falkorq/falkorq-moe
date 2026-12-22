import { test, expect } from './fixtures.js';

test('hero contains the banner identity, avatar and quick links', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('.hero-greeting')).toHaveText('привет, я');
  await expect(page.locator('#home-title')).toHaveAccessibleName('Yui Titov, также Falkorq');
  await expect(page.locator('.hero-tagline')).toHaveText('телеграм, манга и всякое своё.');
  await expect(page.locator('.hero-meta .meta-chip')).toHaveCount(3);
  await expect(page.locator('.meta-chip')).toContainText(['Москва', '18 лет', 'март']);
  await expect(page.locator('.hero-actions .button')).toHaveCount(2);
  await expect(page.locator('.quick-links .quick-link')).toHaveCount(4);
  await expect(page.locator('.sticker')).toHaveText('meow.');

  const imageLoaded = await page.locator('.hero-avatar img').evaluate((image) => ({
    complete: image.complete,
    width: image.naturalWidth,
    current: image.currentSrc
  }));
  expect(imageLoaded.complete).toBe(true);
  expect(imageLoaded.width).toBeGreaterThan(100);
  expect(imageLoaded.current).toMatch(/avatar-(320|640)\.webp$/);

  await expect(page.locator('.quick-link[href="#home"]')).toContainText('falkorq.moe');
  await expect(page.locator('.quick-link[href="https://t.me/maybefalkor"]')).toContainText('@maybefalkor');
  await expect(page.locator('.quick-link[href="https://t.me/PLFLK"]')).toContainText('@PLFLK');
  await expect(page.locator('.quick-link[href="https://t.me/falkorq"]')).toContainText('@falkorq');
});

for (const [width, height] of [[360, 640], [375, 667], [390, 844]]) {
  test(`hero actions clear the bottom navigation at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    const geometry = await page.evaluate(() => {
      const actions = document.querySelector('.hero-actions').getBoundingClientRect();
      const nav = document.querySelector('#nav-bar').getBoundingClientRect();
      return { actionsBottom: actions.bottom, navTop: nav.top };
    });
    expect(geometry.actionsBottom).toBeLessThan(geometry.navTop - 8);
  });
}

test('hero uses two columns on desktop', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  const geometry = await page.evaluate(() => {
    const avatar = document.querySelector('.hero-avatar-wrap').getBoundingClientRect();
    const copy = document.querySelector('.hero-copy').getBoundingClientRect();
    return {
      avatarRight: avatar.right,
      copyLeft: copy.left,
      copyWidth: copy.width,
      titleSize: parseFloat(getComputedStyle(document.querySelector('.hero-title')).fontSize)
    };
  });
  expect(geometry.avatarRight).toBeLessThan(geometry.copyLeft);
  expect(geometry.copyWidth).toBeGreaterThan(300);
  expect(geometry.titleSize).toBeGreaterThan(50);
});

test('the avatar is preloaded and marked high priority', async ({ page }) => {
  await page.goto('/');
  const preload = page.locator('link[rel="preload"][as="image"][href="assets/avatar-320.webp"]');
  await expect(preload).toHaveAttribute('href', 'assets/avatar-320.webp');
  await expect(preload).toHaveAttribute('fetchpriority', 'high');
  await expect(page.locator('.hero-avatar img')).toHaveAttribute('fetchpriority', 'high');
});

test('the cat reacts to taps and the keyboard, including with reduced motion', async ({ page, isMobile }) => {
  await page.goto('/');
  const cat = page.getByRole('button', { name: 'Погладить кота' });
  const status = page.locator('#cat-status');
  if (isMobile) await cat.tap();
  else await cat.click();
  await expect(status).toHaveText('Кот мурчит');
  await expect(cat.locator('.hero-cat__smile')).toHaveCSS('opacity', '1');
  await expect(status).toBeEmpty();

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await cat.press('Enter');
  await expect(status).toHaveText('Кот мурчит');
  await expect(cat.locator('svg')).toHaveCSS('animation-name', 'none');
  await expect(cat.locator('.hero-cat__eyes')).toHaveCSS('animation-name', 'none');
});

test('the cat looks toward the pointer and stops tracking with reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  const face = page.locator('.hero-cat__face');
  await page.mouse.move(400, 200);
  await expect.poll(() => face.evaluate((node) =>
    new DOMMatrix(getComputedStyle(node).transform).m41
  )).toBeLessThan(-1);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.mouse.move(700, 300);
  await expect(face).toHaveCSS('transform', 'none');
});
