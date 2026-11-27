import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const base = process.env.BASE_URL || 'http://127.0.0.1:8766/';
const out = 'test-results/shots';
await mkdir(out, { recursive: true });

const browser = await chromium.launch({ headless: true });
const errors = [];

for (const [name, width, height] of [
  ['mobile', 390, 844],
  ['small', 360, 640],
  ['tablet', 768, 1024],
  ['desktop', 1280, 800]
]) {
  for (const theme of ['light', 'dark']) {
    const context = await browser.newContext({
      viewport: { width, height },
      deviceScaleFactor: 1,
      reducedMotion: 'no-preference'
    });
    await context.addInitScript((value) => {
      localStorage.setItem('falkorq-theme', value);
    }, theme);
    const page = await context.newPage();
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(`${name}/${theme}: ${message.text()}`);
    });
    page.on('pageerror', (error) => errors.push(`${name}/${theme} pageerror: ${error.message}`));
    await page.route('https://api.stats.fm/**', (route) => route.abort());
    await page.route('https://api.github.com/**', (route) => route.abort());
    await page.goto(base, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${out}/${name}-${theme}-fold.png` });
    await page.screenshot({ path: `${out}/${name}-${theme}-full.png`, fullPage: true });
    const metrics = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      scrollHeight: document.documentElement.scrollHeight,
      h1: document.querySelector('h1')?.textContent?.trim(),
      theme: document.documentElement.dataset.theme
    }));
    console.log(name, theme, JSON.stringify(metrics));
    await context.close();
  }
}

await browser.close();
console.log('errors:', errors.length ? errors : 'none');
