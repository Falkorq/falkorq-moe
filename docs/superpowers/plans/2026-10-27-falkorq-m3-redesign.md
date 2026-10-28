# falkorq.moe Material 3 Expressive Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Переделать falkorq.moe в мобильный Material 3 Expressive сайт с русскими текстами, сохранив все 8 разделов и текущие данные.

**Architecture:** Статический HTML/CSS/JS без сборки. M3-токены живут в отдельном CSS-файле, компоненты в другом, секции в третьем. Один deferred JS-файл управляет темой, навигацией, bottom sheet, копированием, stats.fm, часами, счётчиком Yuna и цитатами. Playwright проверяет адаптивность, доступность и поведение.

**Tech Stack:** HTML5, CSS3, vanilla JavaScript, Playwright, axe-core, Python static server, Pillow для WebP.

**Spec:** `docs/superpowers/specs/2026-10-27-falkorq-m3-redesign-design.md`

## Global Constraints

- Сайт остаётся статическим. Нет runtime-зависимостей и сборки.
- Dev-зависимости нужны только для тестов и шрифтов.
- Node >=24.8, Python 3, Playwright Chromium, WebKit и Firefox.
- Главная тема светлая. Тёмная включается кнопкой. Ключ `falkorq-theme`.
- 8 секций: `home`, `about`, `work`, `yuna`, `signals`, `setup`, `networks`, `support`.
- Навигация: 5 пунктов и More. Mobile bottom bar, desktop rail.
- Все пользовательские тексты на русском и соответствуют stop-slop.
- Запрещены canvas, preloader, gradient text, `backdrop-filter`, декоративные тени, FAB, кастомные арки.
- Только M3-токены. Без произвольных hex в компонентах.
- Touch-target не меньше 48 px.
- Тесты пишем до реализации. Каждая задача заканчивается прохождением теста и коммитом.
- Не удалять старые ассеты без отдельного согласования.

## Review Focus

1. **360 px и длинные адреса кошельков.** На узком экране адреса не должны создавать горизонтальный скролл. Тест: `tests/support.spec.js`.
2. **Bottom sheet и клавиатура.** Фокус остаётся внутри sheet, ESC закрывает, фокус возвращается на «Ещё». Тест: `tests/navigation.spec.js`.
3. **Тема без вспышки.** Сохранённая тёмная тема применяется до первой отрисовки. Тест: `tests/theme.spec.js`.
4. **stats.fm без сети.** Ошибка и кэш не ломают страницу. Тест: `tests/signals.spec.js`.
5. **Отказ clipboard.** Ошибка копирования показывает snackbar. Тест: `tests/networks.spec.js`.

---

### Task 1: Test harness

**Files:**
- Create: `package.json`
- Create: `playwright.config.js`
- Create: `tests/fixtures.js`
- Create: `tests/smoke.spec.js`
- Modify: `.gitignore`

**Interfaces:**
- Produces: Playwright fixture `test` and `expect` for all later tests.
- Produces: page fixture that clears `localStorage` and mocks stats.fm by default.

- [ ] **Step 1: Write `package.json`**

```json
{
  "name": "falkorq-moe",
  "private": true,
  "type": "module",
  "engines": {
    "node": ">=24.8"
  },
  "scripts": {
    "serve": "python -m http.server 8765 --bind 127.0.0.1",
    "test": "playwright test",
    "test:mobile": "playwright test --project=mobile",
    "test:desktop": "playwright test --project=desktop",
    "validate:html": "html-validate index.html"
  },
  "devDependencies": {
    "@axe-core/playwright": "^4.10.0",
    "@fontsource-variable/roboto-flex": "^5.3.0",
    "@playwright/test": "^1.55.0",
    "html-validate": "^11.17.0",
    "material-symbols": "^0.48.2"
  }
}
```

- [ ] **Step 2: Write `playwright.config.js`**

```js
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:8765',
    trace: 'on-first-retry'
  },
  webServer: {
    command: 'python -m http.server 8765 --bind 127.0.0.1',
    url: 'http://127.0.0.1:8765',
    reuseExistingServer: true,
    timeout: 120000
  },
  projects: [
    { name: 'mobile', use: { ...devices['Pixel 7'] }, grepInvert: /@compat/ },
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } },
      grepInvert: /@compat/
    },
    {
      name: 'compat-webkit',
      use: { ...devices['Desktop Safari'], viewport: { width: 1280, height: 800 } },
      grep: /@compat/
    },
    {
      name: 'compat-firefox',
      use: { ...devices['Desktop Firefox'], viewport: { width: 1280, height: 800 } },
      grep: /@compat/
    }
  ]
});
```

- [ ] **Step 3: Write `tests/fixtures.js`**

```js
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
```

- [ ] **Step 4: Write `tests/smoke.spec.js`**

```js
import { test, expect } from './fixtures.js';

test('static server serves the site', async ({ page }) => {
  const response = await page.goto('/');
  expect(response.status()).toBe(200);
  await expect(page).toHaveTitle(/falkor/i);
});
```

- [ ] **Step 5: Update `.gitignore`**

Add `node_modules/`, `test-results/`, `playwright-report/`, `blob-report/`.

- [ ] **Step 6: Install and run**

Run: `npm install`
Run: `npx playwright install chromium webkit firefox`
Run: `npm test -- tests/smoke.spec.js`
Expected: PASS in mobile and desktop projects.

- [ ] **Step 7: Commit**

```bash
git add package.json package-lock.json playwright.config.js tests .gitignore
git commit -m "test: add Playwright harness"
```

---

### Task 2: M3 tokens and self-hosted fonts

**Files:**
- Create: `css/tokens.css`
- Create: `css/fonts.css`
- Create: `assets/fonts/roboto-flex-cyrillic.woff2`
- Create: `assets/fonts/roboto-flex-latin.woff2`
- Create: `assets/fonts/material-symbols-rounded.woff2`
- Create: `tests/tokens.spec.js`
- Modify: `index.html`

**Interfaces:**
- Produces: CSS variables `--md-sys-color-*`, `--md-sys-typescale-*`, `--md-sys-shape-*`, `--md-sys-state-*`, `--md-sys-motion-*`.
- Produces: font families `Roboto Flex` and `Material Symbols Rounded`.
- Produces: inline theme bootstrap with key `falkorq-theme`.

- [ ] **Step 1: Write the failing test**

`tests/tokens.spec.js`:

```js
import { test, expect } from './fixtures.js';

test('light theme exposes M3 roles', async ({ page }) => {
  await page.goto('/');
  const roles = await page.evaluate(() => {
    const s = getComputedStyle(document.documentElement);
    return {
      primary: s.getPropertyValue('--md-sys-color-primary').trim(),
      surface: s.getPropertyValue('--md-sys-color-surface').trim(),
      onSurface: s.getPropertyValue('--md-sys-color-on-surface').trim(),
      heroShape: s.getPropertyValue('--md-sys-shape-corner-extra-large-increased').trim(),
      hover: s.getPropertyValue('--md-sys-state-hover-opacity').trim()
    };
  });
  expect(roles).toEqual({
    primary: '#315e97',
    surface: '#f8f9ff',
    onSurface: '#191c20',
    heroShape: '32px',
    hover: '0.08'
  });
});

test('dark theme overrides roles', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('falkorq-theme', 'dark'));
  await page.goto('/');
  const primary = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--md-sys-color-primary').trim()
  );
  expect(primary).toBe('#a5c8ff');
});

test('Roboto Flex is available', async ({ page }) => {
  await page.goto('/');
  const loaded = await page.evaluate(async () => {
    await document.fonts.load('16px "Roboto Flex"');
    await document.fonts.ready;
    return document.fonts.check('16px "Roboto Flex"');
  });
  expect(loaded).toBe(true);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/tokens.spec.js`
Expected: FAIL, variables and font are missing.

- [ ] **Step 3: Copy font files**

```powershell
New-Item -ItemType Directory -Force -Path assets/fonts | Out-Null
Copy-Item node_modules/@fontsource-variable/roboto-flex/files/roboto-flex-cyrillic-wght-normal.woff2 assets/fonts/roboto-flex-cyrillic.woff2
Copy-Item node_modules/@fontsource-variable/roboto-flex/files/roboto-flex-latin-wght-normal.woff2 assets/fonts/roboto-flex-latin.woff2
Copy-Item node_modules/material-symbols/material-symbols-rounded.woff2 assets/fonts/material-symbols-rounded.woff2
```

- [ ] **Step 4: Write `css/tokens.css`**

Copy the light and dark role tables from spec §4.1. Add type scale, shape, state, motion, and spacing tokens. Use `:root, :root[data-theme="light"]` for light and `:root[data-theme="dark"]` for dark. Set `color-scheme: light` and `color-scheme: dark` per theme.

- [ ] **Step 5: Write `css/fonts.css`**

Add two `@font-face` blocks for Roboto Flex with `unicode-range` for Cyrillic and Latin, `font-weight: 100 1000`, `font-display: swap`. Add Material Symbols Rounded with `font-weight: 100 700`, `font-display: block`.

- [ ] **Step 6: Update `index.html` head**

Add `css/fonts.css` and `css/tokens.css` after the existing stylesheet links so the new tokens win the cascade. Replace the old theme bootstrap with:

```html
<script>
  try {
    const saved = localStorage.getItem('falkorq-theme');
    document.documentElement.dataset.theme = saved === 'dark' ? 'dark' : 'light';
  } catch {
    document.documentElement.dataset.theme = 'light';
  }
</script>
```

- [ ] **Step 7: Run test to verify it passes**

Run: `npm test -- tests/tokens.spec.js`
Expected: PASS.

- [ ] **Step 8: Commit**

```bash
git add css assets/fonts index.html tests/tokens.spec.js
git commit -m "feat: add M3 tokens and self-hosted fonts"
```

---

### Task 3: HTML shell and base layout

**Files:**
- Modify: `index.html`
- Create: `css/base.css`
- Create: `css/components.css`
- Create: `css/sections.css`
- Create: `js/main.js`
- Create: `tests/shell.spec.js`

**Interfaces:**
- Produces: landmarks `header`, `nav`, `main`, `footer`.
- Produces: 8 sections with `data-section` and IDs from the spec.
- Produces: CSS classes `.section`, `.container`, `.section-header`, `.section-title`, `.section-subtitle`, `.skip-link`, `.visually-hidden`, `.m3-icon`.

- [ ] **Step 1: Write the failing test**

`tests/shell.spec.js`:

```js
import { test, expect } from './fixtures.js';

test('new shell has eight sections and landmarks', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('main > section')).toHaveCount(8);
  await expect(page.getByRole('banner')).toBeVisible();
  await expect(page.getByRole('main')).toBeVisible();
  await expect(page.getByRole('contentinfo')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'FALKORQ' })).toBeVisible();
  for (const name of ['Обо мне', 'Работы', 'Yuna', 'Сигналы', 'Сетап', 'Сети', 'Поддержка']) {
    await expect(page.getByRole('heading', { level: 2, name })).toBeVisible();
  }
  await expect(page.getByRole('contentinfo').getByRole('button', { name: 'Наверх' })).toBeVisible();
});

test('navigation has five entries and More', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Основная навигация' });
  await expect(nav.getByRole('link')).toHaveCount(4);
  await expect(nav.getByRole('button', { name: 'Ещё' })).toBeVisible();
});

test('old decorative layers are gone', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#cosmos-bg')).toHaveCount(0);
  await expect(page.locator('#preloader')).toHaveCount(0);
  await expect(page.locator('#back-to-top-fab')).toHaveCount(0);
});

test('no horizontal overflow at 360 px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  const overflow = await page.evaluate(() =>
    document.documentElement.scrollWidth > document.documentElement.clientWidth
  );
  expect(overflow).toBe(false);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/shell.spec.js`
Expected: FAIL, old page has no new shell.

- [ ] **Step 3: Rewrite `index.html`**

Build the shell from spec §2 and §5. Include skip link, top app bar, main with 8 sections and headings, bottom nav, rail, More sheet dialog, More menu, snackbar, footer. Section bodies can be empty placeholders except headings. Create empty `css/components.css`, `css/sections.css`, and a minimal `js/main.js` with `function init() {}` and a DOMContentLoaded call. Link all three CSS files and `js/main.js` with `defer`.

- [ ] **Step 4: Write `css/base.css`**

Reset, `box-sizing`, body background and text, font family, `line-height`, smooth scroll with reduced-motion guard, `scroll-padding-top`, section spacing, container width, section header typography, focus-visible, image defaults, `.visually-hidden`, `.skip-link`.

- [ ] **Step 5: Run test to verify it passes**

Run: `npm test -- tests/shell.spec.js`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add index.html css/base.css tests/shell.spec.js
git commit -m "feat: add semantic M3 shell"
```

---

### Task 4: Theme engine and top app bar

**Files:**
- Create: `css/components.css`
- Create: `js/main.js`
- Create: `tests/theme.spec.js`
- Modify: `index.html`

**Interfaces:**
- Produces: `applyTheme(theme: 'light' | 'dark'): void`
- Produces: `initTheme(): void`
- Produces: `initAppMenu(): void`
- Produces: `init(): void` with task-specific calls.

- [ ] **Step 1: Write the failing test**

`tests/theme.spec.js`:

```js
import { test, expect } from './fixtures.js';

test('light theme is default and toggle persists', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: 'Переключить тему' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  const saved = await page.evaluate(() => localStorage.getItem('falkorq-theme'));
  expect(saved).toBe('dark');
  const themeColor = await page.locator('meta[name="theme-color"]').getAttribute('content');
  expect(themeColor.toLowerCase()).toBe('#111318');
});

test('saved dark theme applies before paint', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('falkorq-theme', 'dark'));
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(bg).toBe('rgb(17, 19, 24)');
});

test('top app bar menu opens and closes', async ({ page }) => {
  await page.goto('/');
  const button = page.getByRole('button', { name: 'Меню сайта' });
  await button.click();
  const menu = page.getByRole('menu', { name: 'Меню сайта' });
  await expect(menu).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(button).toBeFocused();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/theme.spec.js`
Expected: FAIL, toggle and menu do not exist.

- [ ] **Step 3: Write top app bar styles**

Add the top app bar menu markup to `index.html`: GitHub, email, Telegram. In `css/components.css`, add `.top-app-bar`, `.brand`, `.icon-button`, `.app-menu`, `.app-menu__item`. Use surface, 64 px height, sticky, no blur, 48 px targets. The menu button gets `aria-label="Меню сайта"`. The menu element gets `role="menu"` and `aria-label="Меню сайта"`. Each menu link gets `role="menuitem"`.

- [ ] **Step 4: Write `js/main.js` theme and menu**

Define `THEME_KEY = 'falkorq-theme'`. `applyTheme` sets `data-theme`, updates `meta[name="theme-color"]`, and updates the toggle icon. `initTheme` reads storage, applies the theme, wires the button. `initAppMenu` toggles `hidden`, `aria-expanded`, closes on Escape and outside click, returns focus. `init()` calls both.

- [ ] **Step 5: Run test to verify it passes**

Run: `npm test -- tests/theme.spec.js`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add css/components.css js/main.js tests/theme.spec.js index.html
git commit -m "feat: add theme engine and top app bar"
```

---

### Task 5: Navigation, scrollspy, and More

**Files:**
- Modify: `css/components.css`
- Modify: `js/main.js`
- Create: `tests/navigation.spec.js`
- Modify: `index.html`

**Interfaces:**
- Produces: `initNavigation(): void`
- Produces: `openMore(): void`
- Produces: `closeMore(): void`
- Produces: `setActiveSection(id: string): void`
- Produces: `scrollToSection(id: string): void`

- [ ] **Step 1: Write the failing test**

`tests/navigation.spec.js`:

```js
import { test, expect } from './fixtures.js';

test('mobile shows bottom navigation, desktop shows rail', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByRole('navigation', { name: 'Основная навигация' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Боковая навигация' })).toBeHidden();

  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(page.getByRole('navigation', { name: 'Боковая навигация' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Основная навигация' })).toBeHidden();
});

test('More opens a dialog and returns focus', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const more = page.getByRole('navigation', { name: 'Основная навигация' })
    .getByRole('button', { name: 'Ещё' });
  await more.click();
  const dialog = page.getByRole('dialog', { name: 'Ещё' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('link', { name: 'Yuna' })).toBeVisible();
  await page.keyboard.press('Tab');
  const focusInside = await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'));
  expect(focusInside).toBe(true);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(more).toBeFocused();
});

test('desktop More opens a menu', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Боковая навигация' })
    .getByRole('button', { name: 'Ещё' }).click();
  const menu = page.getByRole('menu', { name: 'Ещё' });
  await expect(menu).toBeVisible();
  await expect(menu.getByRole('menuitem', { name: 'Yuna' })).toBeVisible();
});

test('clicking a nav item scrolls and marks active', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Основная навигация' });
  await nav.getByRole('link', { name: 'Работы' }).click();
  await expect(page).toHaveURL(/#work$/);
  await expect(page.getByRole('heading', { level: 2, name: 'Работы' })).toBeInViewport();
  await expect(nav.getByRole('link', { name: 'Работы' })).toHaveAttribute('aria-current', 'location');
});

test('footer back-to-top returns to the top', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Наверх' }).click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/navigation.spec.js`
Expected: FAIL, nav behavior is missing.

- [ ] **Step 3: Add nav styles**

In `css/components.css`, add `.nav-bar`, `.nav-bar__item`, `.nav-bar__indicator`, `.nav-rail`, `.nav-rail__item`, `.more-sheet`, `.more-sheet__surface`, `.more-sheet__scrim`, `.more-menu`, `.more-menu__item`. Bottom bar 80 px plus safe area. Rail 80 px, positioned below the 64 px top app bar, with an 80 px inline-start content offset. Active indicator 64x32 on mobile, 56x32 on rail. The More sheet and desktop More menu contain Yuna, Сетап, Сети, Поддержка. The More sheet has `aria-label="Ещё"`, the desktop More menu has `role="menu"` and `aria-label="Ещё"`, and each menu item gets `role="menuitem"`.

- [ ] **Step 4: Add navigation behavior**

In `js/main.js`, implement `initNavigation`, `openMore`, `closeMore`, `setActiveSection`, `scrollToSection`. Call `initNavigation()` from `init()`. Use `matchMedia('(min-width: 600px)')` to choose sheet or menu. Use `IntersectionObserver` with `rootMargin: '-40% 0px -55% 0px'`. Set `aria-current="location"` on the active nav link. Close the sheet or menu before scrolling. After scrolling, move focus to the section heading with `tabindex="-1"`. Wire `#back-to-top` to scroll to the top.

- [ ] **Step 5: Run test to verify it passes**

Run: `npm test -- tests/navigation.spec.js`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add css/components.css js/main.js tests/navigation.spec.js index.html
git commit -m "feat: add responsive M3 navigation"
```

---

### Task 6: Hero A1

**Files:**
- Modify: `index.html`
- Modify: `css/sections.css`
- Create: `assets/vanilla-hero-640.webp`
- Create: `tests/hero.spec.js`

**Interfaces:**
- Produces: classes `.hero`, `.hero-art`, `.hero-copy`, `.hero-title`, `.hero-actions`, `.chip`, `.button`.
- Produces: hero CTA links to `#work` and `#support`.

- [ ] **Step 1: Write the failing test**

`tests/hero.spec.js`:

```js
import { test, expect } from './fixtures.js';

test('hero uses display large and A1 overlap on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const title = page.getByRole('heading', { level: 1, name: 'FALKORQ' });
  await expect(title).toBeVisible();
  const fontSize = await title.evaluate(el => getComputedStyle(el).fontSize);
  expect(fontSize).toBe('57px');
  const weight = await title.evaluate(el => getComputedStyle(el).fontWeight);
  expect(Number(weight)).toBeGreaterThanOrEqual(700);

  const art = await page.locator('.hero-art').boundingBox();
  const copy = await page.locator('.hero-copy').boundingBox();
  expect(copy.y).toBeLessThan(art.y + art.height);
});

test('hero keeps content and actions', async ({ page }) => {
  await page.goto('/');
  const hero = page.locator('#home');
  await expect(hero.getByText('Строю сообщества, перевожу мангу и делаю личные инструменты.')).toBeVisible();
  await expect(hero.getByRole('link', { name: 'Смотреть работы' })).toHaveAttribute('href', '#work');
  await expect(hero.getByRole('link', { name: 'Поддержать' })).toHaveAttribute('href', '#support');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/hero.spec.js`
Expected: FAIL, hero content and styles are missing.

- [ ] **Step 3: Generate WebP**

```powershell
python -c "from PIL import Image; im=Image.open('assets/vanilla-hero.jpg'); im.save('assets/vanilla-hero-640.webp','WEBP',quality=82,method=6)"
```

- [ ] **Step 4: Add hero markup and styles**

Use `<picture>` with `assets/vanilla-hero-640.webp` and `assets/vanilla-hero.jpg` fallback. Add the copy card, chips, and buttons from spec §3.2. Mobile: art 32 px radius, copy card overlaps by 32 px. Medium (600–839 px): keep one column and cap the art at 320 px so the wordmark and CTA stay readable. Desktop (840+ px): two columns, text left, art right. Short phones (height <=820/740 px) cap the art at 240/180 px so the CTA row stays above the bottom navigation. Use `display-large` with variable weight 700 for the wordmark.

- [ ] **Step 5: Run test to verify it passes**

Run: `npm test -- tests/hero.spec.js`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add index.html css/sections.css assets/vanilla-hero-640.webp tests/hero.spec.js
git commit -m "feat: add A1 mobile-first hero"
```

---

### Task 7: About

**Files:**
- Modify: `index.html`
- Modify: `css/sections.css`
- Create: `tests/about.spec.js`

**Interfaces:**
- Produces: classes `.about`, `.about-portrait`, `.about-lead`, `.about-cards`, `.feature-card`.
- Consumes: `.card`, `.chip` from earlier tasks.

- [ ] **Step 1: Write the failing test**

`tests/about.spec.js`:

```js
import { test, expect } from './fixtures.js';

test('about keeps bio, portrait, and three cards', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 2, name: 'Обо мне' })).toBeVisible();
  await expect(page.getByText('Меня зовут Yui.')).toBeVisible();
  await expect(page.locator('.about-portrait img')).toHaveAttribute('alt', 'Vanilla by the sea');
  for (const name of ['Сообщества', 'Перевод и типографика', 'Инструменты и автоматизация']) {
    await expect(page.getByRole('heading', { level: 3, name })).toBeVisible();
  }
  await expect(page.locator('#about').getByText('17 лет')).toBeVisible();
  await expect(page.locator('#about').getByText('RU / EN')).toBeVisible();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/about.spec.js`
Expected: FAIL, content is missing.

- [ ] **Step 3: Add About markup and styles**

Copy spec §3.3. Use a portrait card with `<picture>` and the existing WebP sources, a lead card, and three feature cards. Mobile: one column. From 600 px: portrait 0.7fr, text 1.3fr; keep the same two-column layout at 840+ with a wider gap.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/about.spec.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add index.html css/sections.css tests/about.spec.js
git commit -m "feat: add About section"
```

---

### Task 8: Work

**Files:**
- Modify: `index.html`
- Modify: `css/sections.css`
- Create: `tests/work.spec.js`

**Interfaces:**
- Produces: classes `.work-group`, `.project-row`, `.project-meta`, `.role-chip`.
- Consumes: `.card`, `.chip` from earlier tasks.

- [ ] **Step 1: Write the failing test**

`tests/work.spec.js`:

```js
import { test, expect } from './fixtures.js';

test('work lists five projects and roles', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 2, name: 'Работы' })).toBeVisible();
  for (const name of ['AstreaMedia', 'Seimei', 'Titans of Loneliness', 'DiwineWaifus', 'LilithTeam']) {
    await expect(page.getByRole('heading', { level: 3, name })).toBeVisible();
  }
  await expect(page.locator('#work').getByText('Управление')).toBeVisible();
  await expect(page.locator('#work').getByText('Перевод и типографика')).toBeVisible();
  await expect(page.getByText('Менеджер')).toHaveCount(2);
  await expect(page.getByText('Сооснователь')).toHaveCount(2);
  await expect(page.getByText('Участник')).toHaveCount(1);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/work.spec.js`
Expected: FAIL, projects are missing.

- [ ] **Step 3: Add Work markup and styles**

Copy spec §3.4. Use list rows with a title, description, and role chip. Project names are `h3`. Group labels are `<p class="work-group__label">`, not headings, because the About section already has an h3 with the same text. Keep the art break card. From 600 px, the two project groups sit side by side with the art below, capped at 736 px; from 840 px the rows become horizontal.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/work.spec.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add index.html css/sections.css tests/work.spec.js
git commit -m "feat: add Work section"
```

---

### Task 9: Yuna and counter

**Files:**
- Modify: `index.html`
- Modify: `css/sections.css`
- Modify: `js/main.js`
- Create: `tests/yuna.spec.js`

**Interfaces:**
- Produces: `initYunaCounter(): void`
- Produces: element `#yuna-days`.

- [ ] **Step 1: Write the failing test**

`tests/yuna.spec.js`:

```js
import { test, expect } from './fixtures.js';

test('Yuna counter matches days since 2025-06-01', async ({ page }) => {
  await page.goto('/');
  const expected = await page.evaluate(() => {
    const since = new Date('2025-06-01T00:00:00+03:00').getTime();
    return Math.max(0, Math.floor((Date.now() - since) / 86400000));
  });
  await expect(page.locator('#yuna-days')).toHaveText(String(expected));
});

test('Yuna keeps photo and note', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 2, name: 'Yuna' })).toBeVisible();
  await expect(page.getByText('Рядом каждый день.')).toBeVisible();
  await expect(page.locator('.yuna-photo img')).toBeVisible();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/yuna.spec.js`
Expected: FAIL, counter is missing.

- [ ] **Step 3: Add Yuna markup, styles, and counter**

Copy spec §3.5. Add `initYunaCounter` to `js/main.js`, call it from `init()`, and update the value on `visibilitychange`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/yuna.spec.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add index.html css/sections.css js/main.js tests/yuna.spec.js
git commit -m "feat: add Yuna section and counter"
```

---

### Task 10: Signals, stats.fm, clock, quotes

**Files:**
- Modify: `index.html`
- Modify: `css/sections.css`
- Modify: `js/main.js`
- Create: `tests/signals.spec.js`

**Interfaces:**
- Produces: `initStatsFm(): void`
- Produces: `initClock(): void`
- Produces: `initQuotes(): void`
- Produces: element IDs `#now-playing-track`, `#now-playing-artist`, `#now-playing-link`, `#moscow-clock`, `#quote-text`, `#quote-source`.

- [ ] **Step 1: Write the failing test**

`tests/signals.spec.js`:

```js
import { test, expect } from './fixtures.js';

test('stats.fm renders a track', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#now-playing-track')).toHaveText('Test Track');
  await expect(page.locator('#now-playing-artist')).toHaveText('Test Artist');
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/signals.spec.js`
Expected: FAIL, signals elements and logic are missing.

- [ ] **Step 3: Add Signals markup and styles**

Copy spec §3.6. Use a now playing card, status list, clock chip, quote card.

- [ ] **Step 4: Add Signals logic**

In `js/main.js`, implement the three functions and call all three from `init()`. `initStatsFm` uses `fetch` with `AbortSignal.timeout(10000)`, caches in `localStorage` under `falkorq-recent-track-v1`, and falls back to cache then to `Нет данных`. `initClock` uses `Intl.DateTimeFormat('ru-RU', { timeZone: 'Europe/Moscow', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })`. `initQuotes` rotates every 9000 ms unless `prefers-reduced-motion`, the tab is hidden, or the card has focus.

- [ ] **Step 5: Run test to verify it passes**

Run: `npm test -- tests/signals.spec.js`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add index.html css/sections.css js/main.js tests/signals.spec.js
git commit -m "feat: add Signals with stats.fm, clock, and quotes"
```

---

### Task 11: Setup

**Files:**
- Modify: `index.html`
- Modify: `css/sections.css`
- Create: `tests/setup.spec.js`

**Interfaces:**
- Produces: classes `.setup-grid`, `.spec-card`, `.spec-row`, `.tool-chips`.
- Consumes: `.chip` and `.card`.

- [ ] **Step 1: Write the failing test**

`tests/setup.spec.js`:

```js
import { test, expect } from './fixtures.js';

test('setup keeps hardware and adds GitHub tools', async ({ page }) => {
  await page.goto('/');
  const setup = page.locator('#setup');
  await expect(page.getByRole('heading', { level: 2, name: 'Сетап' })).toBeVisible();
  await expect(setup.getByText('Intel Xeon E5-2680 v4')).toBeVisible();
  await expect(setup.getByText('Xiaomi 13')).toBeVisible();
  await expect(setup.getByText('Samsung Galaxy A06')).toBeVisible();
  await expect(setup.getByText('iPhone 8')).toBeVisible();
  for (const tool of ['Python', 'JavaScript', 'React', 'Node.js', 'C++', 'Rust', 'SQLite', 'Cloudflare', 'After Effects', 'Photoshop']) {
    await expect(setup.getByText(tool, { exact: true })).toBeVisible();
  }
  await expect(setup.getByText('DeepSeek API')).toBeVisible();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/setup.spec.js`
Expected: FAIL, setup content is missing.

- [ ] **Step 3: Add Setup markup and styles**

Copy spec §3.7. Use three cards: workstation, phones, tools. Tools render as chips in a wrapping row.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/setup.spec.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add index.html css/sections.css tests/setup.spec.js
git commit -m "feat: add Setup with GitHub tools"
```

---

### Task 12: Networks, copy, snackbar, ripple

**Files:**
- Modify: `index.html`
- Modify: `css/sections.css`
- Modify: `css/components.css`
- Modify: `js/main.js`
- Create: `tests/networks.spec.js`

**Interfaces:**
- Produces: `showSnackbar(message: string): void`
- Produces: `copyToClipboard(text: string): Promise<boolean>`
- Produces: `initCopyables(): void`
- Produces: `initRipple(): void`
- Produces: elements `#snackbar`, `#snackbar-text`.
- Data attribute: `[data-copy]`.

- [ ] **Step 1: Write the failing test**

`tests/networks.spec.js`:

```js
import { test, expect } from './fixtures.js';

test('networks includes new contacts and links', async ({ page }) => {
  await page.goto('/');
  const networks = page.locator('#networks');
  await expect(page.getByRole('heading', { level: 2, name: 'Сети' })).toBeVisible();
  await expect(networks.getByText('nyuriri')).toBeVisible();
  await expect(networks.getByText('qq@nyaaa.moe')).toBeVisible();
  await expect(page.locator('#networks').getByRole('link', { name: /GitHub/i }))
    .toHaveAttribute('href', 'https://github.com/Falkorq');
  await expect(page.getByText('f.lkr')).toHaveCount(0);
  const external = page.locator('#networks a[target="_blank"]');
  for (const link of await external.all()) {
    expect(await link.getAttribute('rel')).toContain('noopener');
  }
});

test('copying Discord shows a snackbar', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await page.locator('[data-copy="nyuriri"]').click();
  await expect(page.locator('#snackbar')).toHaveClass(/is-visible/);
  await expect(page.locator('#snackbar-text')).toHaveText('Скопировано');
  const clipboard = await page.evaluate(() => navigator.clipboard.readText());
  expect(clipboard).toBe('nyuriri');
});

test('clipboard failure shows an error', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => Promise.reject(new Error('denied')) },
      configurable: true
    });
    document.execCommand = () => false;
  });
  await page.goto('/');
  await page.locator('[data-copy="nyuriri"]').click();
  await expect(page.locator('#snackbar-text')).toHaveText('Не удалось скопировать');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/networks.spec.js`
Expected: FAIL, networks content and copy logic are missing.

- [ ] **Step 3: Add Networks markup and styles**

Copy spec §3.8. Add Telegram, social, contacts, and anime/manga groups. Add `data-copy="nyuriri"` to the Discord tile and `data-copy="qq@nyaaa.moe"` to the email tile. Add GitHub link with `target="_blank"` and `rel="noopener noreferrer"`. From 600 px the groups use two columns with 16 px list-row padding; from 840 px the gap grows to 32 px.

- [ ] **Step 4: Add snackbar and copy logic**

Add snackbar markup if missing. In `css/components.css`, add `.snackbar` and `.is-visible`. In `js/main.js`, implement `showSnackbar`, `copyToClipboard`, `initCopyables`, and `initRipple`. `copyToClipboard` tries `navigator.clipboard.writeText`, then falls back to a textarea with `document.execCommand('copy')`. `initCopyables` wires every `[data-copy]`, shows «Скопировано» on success and «Не удалось скопировать» on failure, and restores the icon after 2 seconds. `initRipple` adds a span with class `ripple` on pointerdown for `.m3-interactive`, unless reduced motion. Call all from `init()`.

- [ ] **Step 5: Run test to verify it passes**

Run: `npm test -- tests/networks.spec.js`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add index.html css/sections.css css/components.css js/main.js tests/networks.spec.js
git commit -m "feat: add Networks with copy and snackbar"
```

---

### Task 13: Support

**Files:**
- Modify: `index.html`
- Modify: `css/sections.css`
- Create: `tests/support.spec.js`

**Interfaces:**
- Consumes: `[data-copy]`, `showSnackbar`, `initCopyables` from Task 12.

- [ ] **Step 1: Write the failing test**

`tests/support.spec.js`:

```js
import { test, expect } from './fixtures.js';

const wallets = {
  ton: 'UQAUYIuLb0QuCONNoDoH6Q0IQn-MD7Xmhy8-Qdlk1uOecIa-',
  usdtTrc20: 'TVqZm7VYQTk6rUZLn3MTBKVU6K3EGdKv7F',
  usdtTon: 'UQBMcNt9SLaOxz8aJhJmEXXP_qNUrTztZy_ngVyE2FnenCDS'
};

test('support keeps all wallets and invoices', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 2, name: 'Поддержка' })).toBeVisible();
  for (const value of Object.values(wallets)) {
    await expect(page.locator(`[data-copy="${value}"]`)).toBeAttached();
  }
  await expect(page.getByText('Telegram Send')).toBeVisible();
  await expect(page.getByText('xRocket')).toBeVisible();
});

test('wallet copy works and long addresses do not overflow at 360 px', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  const wallet = page.locator(`[data-copy="${wallets.ton}"]`);
  await wallet.click();
  await expect(page.locator('#snackbar-text')).toHaveText('Скопировано');
  const clipboard = await page.evaluate(() => navigator.clipboard.readText());
  expect(clipboard).toBe(wallets.ton);
  const overflow = await page.evaluate(() =>
    document.documentElement.scrollWidth > document.documentElement.clientWidth
  );
  expect(overflow).toBe(false);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/support.spec.js`
Expected: FAIL, support content is missing.

- [ ] **Step 3: Add Support markup and styles**

Copy spec §3.9. Keep the three wallet addresses exact. Wallet tiles use `data-copy` and `overflow-wrap: anywhere`. Add the two invoices and the colophon. No new JS. Wallet tiles use filled `surface-container`: 2 columns from 600 px and 3 from 840 px.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/support.spec.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add index.html css/sections.css tests/support.spec.js
git commit -m "feat: add Support section"
```

---

### Task 14: Accessibility audit

**Files:**
- Modify: `index.html`
- Modify: `css/base.css`
- Modify: `css/components.css`
- Create: `tests/accessibility.spec.js`

**Interfaces:**
- Produces: skip link target `#main`.
- Produces: focus management for menus and sheet.
- Produces: `aria-hidden="true"` on decorative icons.

- [ ] **Step 1: Write the failing test**

`tests/accessibility.spec.js`:

```js
import { test, expect } from './fixtures.js';
import AxeBuilder from '@axe-core/playwright';

test('axe finds no violations', async ({ page }) => {
  await page.goto('/');
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});

test('skip link moves focus to main', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Перейти к содержанию' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
});

test('interactive elements have accessible names', async ({ page }) => {
  await page.goto('/');
  const unnamed = await page.evaluate(() => {
    const nodes = [...document.querySelectorAll('button, a')];
    return nodes.filter(node => {
      const name = (node.getAttribute('aria-label') || node.textContent || '').trim();
      return !name;
    }).length;
  });
  expect(unnamed).toBe(0);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/accessibility.spec.js`
Expected: FAIL, axe violations or focus issues exist.

- [ ] **Step 3: Fix accessibility**

Add `tabindex="-1"` to `#main`. Add `aria-hidden="true"` to all decorative Material Symbols. Add `aria-label` to icon-only buttons. Ensure every section has `aria-labelledby` pointing to its heading. Add visible focus styles. Fix color contrast if axe reports it. Ensure the bottom sheet and menu return focus.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/accessibility.spec.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add index.html css tests/accessibility.spec.js
git commit -m "fix: pass accessibility audit"
```

---

### Task 15: Performance

**Files:**
- Modify: `index.html`
- Modify: `css/fonts.css`
- Modify: `css/sections.css`
- Modify: `assets/fonts/material-symbols-rounded.woff2`
- Create: `assets/*.webp`
- Create: `tests/performance.spec.js`

**Interfaces:**
- Produces: `<picture>` for hero and art images.
- Produces: preload hints for hero image, Roboto Flex Cyrillic, and the icon subset.
- Produces: `loading="lazy"` on below-fold images.
- Produces: a Material Symbols subset under 250 KB.

- [ ] **Step 1: Write the failing test**

`tests/performance.spec.js`:

```js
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/performance.spec.js`
Expected: FAIL, old external fonts and non-lazy images remain.

- [ ] **Step 3: Generate WebP assets**

```powershell
python -c "from PIL import Image; names=['vanilla-projects','vanilla-links','vanilla-setup','vanilla-signals','vanilla-support']; [Image.open(f'assets/{n}.jpg').save(f'assets/{n}.webp','WEBP',quality=82,method=6) for n in names]"
```

Keep the JPG fallbacks.

- [ ] **Step 4: Subset Material Symbols**

Collect every icon ligature from `index.html`, dedupe it, and subset the full 5.4 MB variable font to the used glyphs. Keep the same output path so `css/fonts.css` does not change.

```powershell
$icons = (Select-String -Path index.html -Pattern '<span class="m3-icon">([a-z0-9_]+)</span>' -AllMatches).Matches | ForEach-Object { $_.Groups[1].Value } | Sort-Object -Unique
$icons -join ' '
python -m pip install fonttools brotli
python -c "import sys; from fontTools.subset import main; icons=sys.argv[1]; sys.argv=['pyftsubset','assets/fonts/material-symbols-rounded.woff2','--text='+icons,'--flavor=woff2','--layout-features=*','--output-file=assets/fonts/material-symbols-rounded.woff2']; main()" ($icons -join ' ')
```

Add a budget test to `tests/performance.spec.js`:

```js
test('icon font payload stays small', async ({ page }) => {
  const response = await page.request.get('/assets/fonts/material-symbols-rounded.woff2');
  expect(response.ok()).toBe(true);
  const body = await response.body();
  expect(body.length).toBeLessThan(250000);
});
```

- [ ] **Step 5: Update images and preloads**

Use `<picture>` with WebP source and JPG/JPEG fallback. Add `fetchpriority="high"`, `decoding="async"`, `width`, and `height` to the hero. Add `loading="lazy"` and `decoding="async"` to below-fold images. Add 160 px WebP variants for the three compact avatars and a `sizes="(min-width: 840px) 80px, 56px"` source so the small tile does not download the 736 px file. The Support source keeps its real 686 px width. Add:

```html
<link rel="preload" as="image" href="assets/vanilla-hero-640.webp" type="image/webp" fetchpriority="high">
<link rel="preload" as="font" href="assets/fonts/roboto-flex-cyrillic.woff2" type="font/woff2" crossorigin>
<link rel="preload" as="font" href="assets/fonts/material-symbols-rounded.woff2" type="font/woff2" crossorigin>
```

- [ ] **Step 6: Run test to verify it passes**

Run: `npm test -- tests/performance.spec.js`
Expected: PASS.

- [ ] **Step 7: Run Lighthouse**

Start the site in another terminal with `npm run serve`. Then run:

`npx lighthouse http://127.0.0.1:8765 --only-categories=performance,accessibility,best-practices,seo --form-factor=mobile --throttling-method=simulate --view`

Expected: performance 90+, accessibility 90+. If Lighthouse cannot find Chrome, point `CHROME_PATH` at the Playwright Chromium binary.

- [ ] **Step 8: Commit**

```bash
git add index.html css assets tests/performance.spec.js
git commit -m "perf: optimize images, fonts, and loading"
```

---

### Task 16: SEO and share image

**Files:**
- Modify: `index.html`
- Create: `assets/share-1200x630.jpg`
- Create: `tests/seo.spec.js`

**Interfaces:**
- Produces: title, description, canonical, OG, Twitter, JSON-LD.

- [ ] **Step 1: Write the failing test**

`tests/seo.spec.js`:

```js
import { test, expect } from './fixtures.js';

test('metadata is complete', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Yui Titov / Falkorq');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    'Yui Titov. Сообщества, перевод манги и личные инструменты. Москва.'
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://falkorq.moe/');
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /share-1200x630\.jpg$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
});

test('JSON-LD Person is valid', async ({ page }) => {
  await page.goto('/');
  const json = await page.locator('script[type="application/ld+json"]').textContent();
  const data = JSON.parse(json);
  expect(data['@type']).toBe('Person');
  expect(data.name).toBe('Yui Titov');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/seo.spec.js`
Expected: FAIL, metadata is old.

- [ ] **Step 3: Add metadata**

Add title, description, canonical, OG, Twitter, `og:locale=ru_RU`, theme-color for light and dark, and JSON-LD Person with `sameAs` links.

- [ ] **Step 4: Generate share image**

Start the site in another terminal with `npm run serve`. Then run:

```powershell
npx playwright screenshot --viewport-size="1200,630" --wait-for-timeout=1500 http://127.0.0.1:8765/ assets/share-1200x630.jpg
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npm test -- tests/seo.spec.js`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add index.html assets/share-1200x630.jpg tests/seo.spec.js
git commit -m "feat: add SEO metadata and share image"
```

---

### Task 17: Documentation

**Files:**
- Modify: `README.md`
- Modify: `docs/DEVELOPMENT.md`

**Interfaces:**
- Produces: docs that match the new file structure and test commands.

- [ ] **Step 1: Update `README.md`**

Describe the M3 Expressive redesign, mobile-first navigation, Russian UI, file table, local run with `python -m http.server 8765`, and test commands `npm install`, `npx playwright install chromium`, `npm test`.

- [ ] **Step 2: Update `docs/DEVELOPMENT.md`**

Document tokens, fonts, components, JS modules, responsive breakpoints, accessibility, performance budget, and the fact that the site has no build step. Remove old claims about glass, cosmos, preloader, and 8 nav items.

- [ ] **Step 3: Verify docs**

Run: `npm test`
Expected: all tests pass.

- [ ] **Step 4: Commit**

```bash
git add README.md docs/DEVELOPMENT.md
git commit -m "docs: update redesign documentation"
```

---

### Task 18: Final verification

**Files:**
- No new files.

- [ ] **Step 1: Run the full suite**

Run: `npm test`
Expected: all tests pass in mobile, desktop, compat-webkit, and compat-firefox projects. Compat tests cover page load, one h1, theme persistence, navigation surfaces, footer, no overflow at 390, and a 640x800 200% zoom proxy.

- [ ] **Step 2: Check viewports**

Manual or Playwright screenshots at 375x667, 360x740, 390x760, 390x844, 768x1024, 1280x800. Check: no overflow, bottom nav and rail switch correctly, bottom sheet fits, hero is readable, wallet addresses wrap.

- [ ] **Step 3: Check themes and motion**

Toggle light and dark. Reload and confirm persistence. Enable reduced motion and confirm quote rotation and ripple stop.

- [ ] **Step 4: Check content**

Confirm all 8 sections, 5 projects, 3 wallets, 2 invoices, stats.fm, clock, Yuna counter, Discord `nyuriri`, email `qq@nyaaa.moe`, GitHub link. Confirm `f.lkr` is absent.

- [ ] **Step 5: Validate HTML and check console**

Run: `npm run validate:html`
Expected: no errors.

Run Lighthouse mobile. Confirm performance 90+, accessibility 90+, no console errors.

- [ ] **Step 6: Final review amendments**

The 2026-10-28 review added the final fix wave: footer styles, short-phone hero clearance, 600 px medium grids with the hero exception, bottom-nav DOM order and open-state axe tests, WebKit/Firefox compat projects, avatar `srcset`, M3 consistency fixes, hash/focus handling, cache-busting, docs accuracy, and dead-code cleanup. The implementation and test contracts live in this repository at HEAD after that wave.

- [ ] **Step 7: Final commit**

If any fixes landed:

```bash
git add -A
git commit -m "chore: final verification fixes"
```
