import { test, expect } from './fixtures.js';

test('Moscow clock renders local time and date', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#moscow-clock')).toHaveText(/^\d{2}:\d{2}$/);
  await expect(page.locator('#moscow-seconds')).toHaveText(/^:\d{2}$/);
  await expect(page.locator('#moscow-date')).not.toHaveText('—');
  await expect(page.locator('#moscow-date')).toContainText(/\d/);
});

test('clock hands match Moscow time and reduced motion hides the ticking hand', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-03-01T10:30:45Z'));
  await page.goto('/');
  await expect(page.locator('#moscow-clock')).toHaveText('13:30');
  await expect(page.locator('#clock-hour')).toHaveAttribute('transform', 'rotate(45)');
  await expect(page.locator('#clock-minute')).toHaveAttribute('transform', 'rotate(184.5)');
  await expect(page.locator('#clock-second')).toHaveAttribute('transform', 'rotate(270)');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('#clock-second')).toHaveCSS('display', 'none');
});

test('stats.fm renders the current track and Spotify destination', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#now-track')).toHaveText('Test Track', { timeout: 5000 });
  await expect(page.locator('#now-artist')).toHaveText('Test Artist');
  await expect(page.locator('#now-source')).toContainText('stats.fm');
  await expect(page.locator('#status-track')).toHaveText('Test Artist · Test Track');
  await expect(page.locator('#now-link')).toHaveText(/Трек в Spotify/);
  await expect(page.locator('#now-link')).toHaveAttribute('href', 'https://open.spotify.com/track/0123456789abcdefghijkl');
  await expect(page.locator('#now-cover-fallback')).toBeVisible();
  await expect(page.locator('.now-card')).toHaveClass(/has-track/);
});

test('GitHub renders repositories, followers, stars and the aggregate languages', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#gh-repos')).toHaveText('12', { timeout: 5000 });
  await expect(page.locator('#gh-followers')).toHaveText('34');
  await expect(page.locator('#gh-stars')).toHaveText('17');
  await expect(page.locator('#gh-scope')).toContainText('все мои репозитории');
  await expect(page.locator('#lang-legend')).toContainText('TypeScript 70%');
  await expect(page.locator('#lang-legend')).toContainText('CSS 10%');
  await expect(page.locator('#lang-legend')).toContainText('JavaScript 8%');
  await expect(page.locator('#lang-legend')).toContainText('Python 6%');
  await expect(page.locator('#lang-legend')).toContainText('Shell 4%');
  await expect(page.locator('#lang-legend')).toContainText('PowerShell 2%');
  const segments = await page.locator('#language-bar .language-bar__seg').count();
  expect(segments).toBe(6);
  const widths = await page.evaluate(() => [...document.querySelectorAll('#language-bar .language-bar__seg')].map((node) => node.style.width));
  expect(widths.every((width) => parseFloat(width) > 0)).toBe(true);
});

test('public GitHub fallback uses language bytes and labels its scope', async ({ page }) => {
  await page.unroute('**/data/github.json');
  await page.route('**/data/github.json', (route) => route.abort());
  await page.goto('/');
  await expect(page.locator('#gh-scope')).toContainText('публичные репозитории');
  await expect(page.locator('#lang-legend')).toContainText('JavaScript');
  await expect(page.locator('#lang-legend')).toContainText('Python');
  await expect(page.locator('#lang-legend')).toContainText('CSS');
  await expect(page.locator('#gh-repos')).toHaveText('12');
});

test('stats.fm failure falls back to a readable empty state', async ({ page }) => {
  await page.unroute('**/api.stats.fm/**');
  await page.route('**/api.stats.fm/**', (route) => route.abort());
  await page.goto('/');
  await expect(page.locator('#now-track')).toHaveText('Нет данных', { timeout: 5000 });
  await expect(page.locator('#now-source')).toHaveText('Профиль пока недоступен');
  await expect(page.locator('#status-track')).toHaveText('Нет данных');
  await expect(page.locator('.now-card')).not.toHaveClass(/has-track/);
});

test('GitHub failure falls back without breaking the card', async ({ page }) => {
  await page.unroute('**/data/github.json');
  await page.route('**/data/github.json', (route) => route.abort());
  await page.unroute('**/api.github.com/**');
  await page.route('**/api.github.com/**', (route) => route.abort());
  await page.goto('/');
  await expect(page.locator('#gh-repos')).toHaveText('—', { timeout: 5000 });
  await expect(page.locator('#gh-scope')).toHaveText('нет данных');
  await expect(page.locator('#lang-legend')).toContainText('GitHub временно недоступен');
});

test('a cached track survives a failed refresh', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('falkorq-recent-track-v2', JSON.stringify({
      title: 'Cached Track',
      artist: 'Cached Artist',
      image: '',
      url: 'https://stats.fm/user/falkorq',
      fetchedAt: new Date().toISOString()
    }));
  });
  await page.unroute('**/api.stats.fm/**');
  await page.route('**/api.stats.fm/**', (route) => route.abort());
  await page.goto('/');
  await expect(page.locator('#now-track')).toHaveText('Cached Track', { timeout: 5000 });
  await expect(page.locator('#now-artist')).toHaveText('Cached Artist');
  await expect(page.locator('#now-source')).toContainText('из кэша');
});

test('quote card is a named group with English quotes', async ({ page }) => {
  await page.goto('/');
  const quote = page.locator('#quote-card');
  await expect(quote).toHaveAttribute('role', 'group');
  await expect(quote).toHaveAttribute('aria-label', /Цитата/);
  await expect(page.locator('#quote-text')).toHaveAttribute('lang', 'en');
  await expect(page.locator('#quote-text')).toContainText("everyone's connected");
  await expect(page.locator('.site-footer__quote blockquote')).toHaveAttribute('lang', 'en');
});
