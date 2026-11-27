import { test as base, expect } from '@playwright/test';

const STATS_BODY = JSON.stringify({
  items: [{
    track: {
      name: 'Test Track',
      artists: [{ name: 'Test Artist' }],
      albums: [{ image: '' }],
      externalIds: { spotify: ['0123456789abcdefghijkl'] }
    },
    endTime: new Date().toISOString()
  }]
});

const GITHUB_USER = JSON.stringify({
  public_repos: 12,
  followers: 34
});

const GITHUB_REPOS = JSON.stringify([
  { language: 'JavaScript', stargazers_count: 10, fork: false },
  { language: 'Python', stargazers_count: 5, fork: false },
  { language: 'CSS', stargazers_count: 2, fork: false }
]);

export const test = base.extend({
  context: async ({ context, browserName }, use) => {
    if (browserName === 'chromium') {
      await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    }
    await use(context);
  },
  page: async ({ page }, use) => {
    await page.addInitScript(() => {
      if (!sessionStorage.getItem('__falkorq_cleared')) {
        localStorage.clear();
        sessionStorage.setItem('__falkorq_cleared', '1');
      }
    });

    await page.route('**/api.stats.fm/**', (route) => route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: STATS_BODY
    }));

    await page.route('**/api.github.com/users/Falkorq/repos**', (route) => route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: GITHUB_REPOS
    }));

    await page.route('**/api.github.com/users/Falkorq', (route) => route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: GITHUB_USER
    }));

    await use(page);
  }
});

export { expect };
