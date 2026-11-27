import { chromium } from 'playwright';

const base = process.env.BASE_URL || 'http://127.0.0.1:8765';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({
  viewport: { width: 1200, height: 630 },
  deviceScaleFactor: 1
});
await page.goto(`${base}/scripts/og-card.html`, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(200);
await page.screenshot({ path: 'assets/share-2026.jpg', type: 'jpeg', quality: 90 });
await browser.close();
console.log('assets/share-2026.jpg');
