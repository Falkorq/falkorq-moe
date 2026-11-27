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
  {
    language: 'JavaScript',
    stargazers_count: 10,
    fork: false,
    languages_url: 'https://api.github.com/repos/Falkorq/one/languages'
  },
  {
    language: 'Python',
    stargazers_count: 5,
    fork: false,
    languages_url: 'https://api.github.com/repos/Falkorq/two/languages'
  },
  {
    language: 'CSS',
    stargazers_count: 2,
    fork: false,
    languages_url: 'https://api.github.com/repos/Falkorq/three/languages'
  }
]);

const GITHUB_AGGREGATE = JSON.stringify({
  generatedAt: '2026-11-28T01:00:00.000Z',
  login: 'Falkorq',
  scope: 'all',
  repos: 12,
  followers: 34,
  stars: 17,
  languages: [
    { name: 'TypeScript', color: '#3178c6', bytes: 700, percent: 70 },
    { name: 'CSS', color: '#563d7c', bytes: 100, percent: 10 },
    { name: 'JavaScript', color: '#f1e05a', bytes: 80, percent: 8 },
    { name: 'Python', color: '#3572a5', bytes: 60, percent: 6 },
    { name: 'Shell', color: '#89e051', bytes: 40, percent: 4 },
    { name: 'PowerShell', color: '#012456', bytes: 20, percent: 2 }
  ]
});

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

    await page.route('**/api.github.com/repos/Falkorq/one/languages', (route) => route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ JavaScript: 600, TypeScript: 400 })
    }));

    await page.route('**/api.github.com/repos/Falkorq/two/languages', (route) => route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ Python: 500, HTML: 100 })
    }));

    await page.route('**/api.github.com/repos/Falkorq/three/languages', (route) => route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ CSS: 200, JavaScript: 50 })
    }));

    await page.route('**/data/github.json', (route) => route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: GITHUB_AGGREGATE
    }));

    await use(page);
  }
});

export { expect };
