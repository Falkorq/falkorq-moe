import { test, expect } from './fixtures.js';

test('no forbidden decoration or external font imports', async ({ page }) => {
  await page.goto('/');
  const html = await page.content();
  expect(html).not.toContain('cosmos-bg');
  expect(html).not.toContain('preloader');
  const cssText = await page.evaluate(() =>
    [...document.styleSheets].map(sheet => {
      try {
        return [...sheet.cssRules].map(rule => rule.cssText).join('');
      } catch {
        return '';
      }
    }).join('')
  );
  expect(cssText).not.toContain('backdrop-filter');
  expect(cssText).not.toContain('fonts.googleapis.com');
  const canvasCount = await page.locator('canvas').count();
  expect(canvasCount).toBe(0);
});

test('hero is prioritized and below-fold images are lazy', async ({ page }) => {
  await page.goto('/');
  const hero = page.locator('.hero-art img');
  await expect(hero).toHaveAttribute('fetchpriority', 'high');
  await expect(hero).toHaveAttribute('width');
  await expect(hero).toHaveAttribute('height');
  const lazyImages = page.locator('main img[loading="lazy"]');
  expect(await lazyImages.count()).toBeGreaterThan(0);
});

test('self-hosted font files are referenced', async ({ page }) => {
  await page.goto('/');
  const fontFaces = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].map(f => f.family);
  });
  expect(fontFaces).toContain('Roboto Flex');
  expect(fontFaces).toContain('Material Symbols Rounded');
});

test('hero has no gradient or decorative shadow', async ({ page }) => {
  await page.goto('/');
  const heroTitle = page.locator('.hero-title');
  const gradient = await heroTitle.evaluate(el => getComputedStyle(el).backgroundImage);
  expect(gradient).toBe('none');
  const shadow = await page.locator('.hero-copy').evaluate(el => getComputedStyle(el).boxShadow);
  expect(shadow).toBe('none');
});

test('icon font payload stays small', async ({ page }) => {
  const response = await page.request.get('/assets/fonts/material-symbols-rounded.woff2');
  expect(response.ok()).toBe(true);
  const body = await response.body();
  expect(body.length).toBeLessThan(250000);
});

test('critical assets are preloaded', async ({ page }) => {
  await page.goto('/');
  const preloads = await page
    .locator('link[rel="preload"]')
    .evaluateAll(nodes =>
      nodes.map(node => ({
        href: node.getAttribute('href'),
        as: node.getAttribute('as'),
        type: node.getAttribute('type')
      }))
    );
  expect(preloads).toContainEqual({
    href: 'assets/vanilla-hero-640.webp',
    as: 'image',
    type: 'image/webp'
  });
  expect(preloads).toContainEqual({
    href: 'assets/fonts/roboto-flex-cyrillic.woff2',
    as: 'font',
    type: 'font/woff2'
  });
  expect(preloads).toContainEqual({
    href: 'assets/fonts/material-symbols-rounded.woff2',
    as: 'font',
    type: 'font/woff2'
  });
});

test('below-fold art offers WebP with a JPG fallback', async ({ page }) => {
  await page.goto('/');
  const arts = [
    { container: '#work .work-art', name: 'vanilla-projects' },
    { container: '#signals .signals-quote', name: 'vanilla-signals' },
    { container: '#setup .setup-heading', name: 'vanilla-setup' },
    { container: '#networks .networks-heading', name: 'vanilla-links' },
    { container: '#support .support-heading', name: 'vanilla-support' }
  ];

  for (const art of arts) {
    const picture = page.locator(`${art.container} picture`).first();
    await expect(picture).toHaveCount(1);
    await expect(picture.locator('source[type="image/webp"]')).toHaveAttribute(
      'srcset',
      new RegExp(`${art.name}\\.webp`)
    );
    await expect(picture.locator('img')).toHaveAttribute('src', `assets/${art.name}.jpg`);
    await expect(picture.locator('img')).toHaveAttribute('loading', 'lazy');
    await expect(picture.locator('img')).toHaveAttribute('decoding', 'async');
  }
});

test('compact avatars load their 160 px WebP variant', async ({ page }) => {
  await page.goto('/');
  const avatars = [
    { container: '#setup .setup-avatar', name: 'vanilla-setup', fullWidth: 736 },
    { container: '#networks .networks-avatar', name: 'vanilla-links', fullWidth: 736 },
    { container: '#support .support-avatar', name: 'vanilla-support', fullWidth: 686 }
  ];

  for (const avatar of avatars) {
    const picture = page.locator(avatar.container).first();
    const source = picture.locator('source[type="image/webp"]');
    await expect(source).toHaveAttribute('srcset', new RegExp(`${avatar.name}-160\\.webp 160w`));
    await expect(source).toHaveAttribute(
      'srcset',
      new RegExp(`${avatar.name}\\.webp ${avatar.fullWidth}w`)
    );
    await expect(source).toHaveAttribute('sizes', '(min-width: 840px) 80px, 56px');

    const image = picture.locator('img');
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((node) => node.naturalWidth)).toBeGreaterThan(0);
    const currentSrc = await image.evaluate((node) => node.currentSrc);
    expect(currentSrc).toContain(`${avatar.name}-160.webp`);
  }
});

test('CSS and JS are cache-busted with a deploy version', async ({ page }) => {
  await page.goto('/');
  const version = '20261028-6';
  const styles = await page.locator('link[rel="stylesheet"]').evaluateAll(
    (nodes) => nodes.map((node) => node.getAttribute('href'))
  );
  expect(styles).toHaveLength(5);
  styles.forEach((href) => {
    expect(href).toBe(`css/${href.split('/').pop().split('?')[0]}?v=${version}`);
  });
  await expect(page.locator(`script[src="js/main.js?v=${version}"]`)).toHaveCount(1);
});
