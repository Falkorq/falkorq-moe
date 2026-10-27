import { test, expect } from './fixtures.js';

const QUOTE_CASES = [
  {
    text: "No matter where you go, everyone's connected.",
    source: 'Serial Experiments Lain'
  },
  {
    text: 'The universe has a beginning, but no end.',
    source: 'Steins;Gate'
  },
  {
    text: 'Humans are so interesting.',
    source: 'Death Note'
  },
  {
    text: 'Present day. Present time.',
    source: 'Serial Experiments Lain'
  }
];

test('stats.fm renders a track', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#now-playing-track')).toHaveText('Test Track');
  await expect(page.locator('#now-playing-artist')).toHaveText('Test Artist');
});

test('stats.fm shows update time', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#now-playing-track')).toHaveText('Test Track');
  await expect(page.locator('#now-playing-source')).toContainText('Обновлено');
});

test('stats.fm failure shows fallback', async ({ page }) => {
  await page.unroute('**/api.stats.fm/**');
  await page.route('**/api.stats.fm/**', route => route.abort());
  await page.goto('/');
  await expect(page.locator('#now-playing-track')).toHaveText('Нет данных');
  await expect(page.locator('#now-playing-link')).toHaveAttribute('href', 'https://stats.fm/user/falkorq');
});

test('cached track survives offline reload', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#now-playing-track')).toHaveText('Test Track');
  await page.unroute('**/api.stats.fm/**');
  await page.route('**/api.stats.fm/**', route => route.abort());
  await page.reload();
  await expect(page.locator('#now-playing-track')).toHaveText('Test Track');
  await expect(page.locator('#now-playing-source')).toContainText('Кэш');
});

test('clock uses Moscow time', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#moscow-clock')).toHaveText(/^Москва \d{2}:\d{2}:\d{2}$/);
});

test('reduced motion disables quote rotation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    window.__intervals = [];
    const original = window.setInterval;
    window.setInterval = (fn, ms) => {
      window.__intervals.push(ms);
      return original(fn, ms);
    };
  });
  await page.goto('/');
  const intervals = await page.evaluate(() => window.__intervals);
  expect(intervals).not.toContain(9000);
  await expect(page.locator('#quote-source')).toHaveText('Serial Experiments Lain');
});

test('quote length does not shift the card', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);

  const heights = await page.evaluate((quotes) => {
    const text = document.getElementById('quote-text');
    const source = document.getElementById('quote-source');
    const card = document.getElementById('signals-quote');

    return quotes.map((quote) => {
      text.textContent = quote.text;
      source.textContent = quote.source;
      return card.getBoundingClientRect().height;
    });
  }, QUOTE_CASES);

  heights.forEach((height) => {
    expect(Math.abs(height - heights[0])).toBeLessThanOrEqual(1);
  });
});
