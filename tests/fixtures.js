import { test as base, expect } from '@playwright/test';

export const test = base.extend({
  page: async ({ page }, use) => {
    await page.addInitScript(() => {
      if (!sessionStorage.getItem('__falkorq_cleared')) {
        localStorage.clear();
        sessionStorage.setItem('__falkorq_cleared', '1');
      }
    });

    await page.route('**/api.stats.fm/**', route => route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        items: [{
          track: {
            name: 'Test Track',
            artists: [{ name: 'Test Artist' }],
            albums: [{ image: '' }],
            externalIds: { spotify: [] }
          },
          endTime: new Date().toISOString()
        }]
      })
    }));

    await use(page);
  }
});

export { expect };
