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

test('active bottom navigation indicator uses primary container', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const indicator = page.getByRole('navigation', { name: 'Основная навигация' })
    .getByRole('link', { name: 'Главная' })
    .locator('.nav-bar__indicator');
  await expect(indicator).toHaveCSS('background-color', 'rgb(213, 227, 255)');
  await expect(indicator).toHaveCSS('color', 'rgb(0, 29, 54)');
});

function splitTopLevel(value) {
  const parts = [];
  let depth = 0;
  let start = 0;
  for (let index = 0; index < value.length; index += 1) {
    const character = value[index];
    if (character === '(') {
      depth += 1;
    } else if (character === ')') {
      depth -= 1;
    } else if (character === ',' && depth === 0) {
      parts.push(value.slice(start, index).trim());
      start = index + 1;
    }
  }
  parts.push(value.slice(start).trim());
  return parts;
}

function readBackgroundMotion(style) {
  const properties = splitTopLevel(style.transitionProperty);
  const durations = splitTopLevel(style.transitionDuration);
  const timings = splitTopLevel(style.transitionTimingFunction);
  const index = properties.indexOf('background-color');
  return { duration: durations[index], timing: timings[index] };
}

test('navigation indicators use 300 ms emphasized motion', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const mobile = await page.locator('.nav-bar__indicator').first().evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      properties: style.transitionProperty,
      durations: style.transitionDuration,
      timings: style.transitionTimingFunction
    };
  });
  const mobileMotion = readBackgroundMotion({
    transitionProperty: mobile.properties,
    transitionDuration: mobile.durations,
    transitionTimingFunction: mobile.timings
  });
  expect(mobileMotion.duration).toBe('0.3s');
  expect(mobileMotion.timing).toBe('cubic-bezier(0.2, 0, 0, 1)');

  await page.setViewportSize({ width: 1280, height: 800 });
  const rail = await page.locator('.nav-rail__indicator').first().evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      properties: style.transitionProperty,
      durations: style.transitionDuration,
      timings: style.transitionTimingFunction
    };
  });
  const railMotion = readBackgroundMotion({
    transitionProperty: rail.properties,
    transitionDuration: rail.durations,
    transitionTimingFunction: rail.timings
  });
  expect(railMotion.duration).toBe('0.3s');
  expect(railMotion.timing).toBe('cubic-bezier(0.2, 0, 0, 1)');
});

test('top app bar and rail respect top and side safe-area insets', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await page.evaluate(() => {
    const root = document.documentElement.style;
    root.setProperty('--safe-area-top', '47px');
    root.setProperty('--safe-area-left', '20px');
    root.setProperty('--safe-area-right', '20px');
  });
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(resolve)));

  const bar = await page.locator('#top-app-bar').boundingBox();
  const brand = await page.locator('.brand').boundingBox();
  const rail = await page.locator('#nav-rail').boundingBox();
  const themeToggle = await page.locator('#theme-toggle').boundingBox();
  const scrollPaddingTop = await page.evaluate(
    () => Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)
  );

  expect(bar.height).toBeGreaterThanOrEqual(111);
  expect(brand.y).toBeGreaterThanOrEqual(47);
  expect(brand.y + brand.height).toBeLessThanOrEqual(bar.y + bar.height + 0.5);
  expect(themeToggle.x + themeToggle.width).toBeLessThanOrEqual(1280 - 20);
  expect(rail.y).toBeGreaterThanOrEqual(bar.y + bar.height - 0.5);
  expect(scrollPaddingTop).toBeGreaterThanOrEqual(111);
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
  const focusInside = await page.evaluate(() => !!document.activeElement?.closest('dialog'));
  expect(focusInside).toBe(true);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(more).toBeFocused();
});

test('sheet locks body scroll and restores the scroll position', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.evaluate(() => window.scrollTo({ top: 400, behavior: 'instant' }));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  const before = await page.evaluate(() => window.scrollY);

  const more = page.getByRole('navigation', { name: 'Основная навигация' })
    .getByRole('button', { name: 'Ещё' });
  await more.click();
  const dialog = page.getByRole('dialog', { name: 'Ещё' });
  await expect(dialog).toBeVisible();

  const locked = await page.evaluate(() => {
    const styles = getComputedStyle(document.body);
    return {
      classLocked: document.body.classList.contains('is-scroll-locked'),
      position: styles.position,
      overflow: styles.overflow,
      overscrollBehavior: styles.overscrollBehavior,
      top: document.body.style.top
    };
  });
  expect(locked.classLocked).toBe(true);
  expect(locked.position).toBe('fixed');
  expect(locked.overflow).toBe('hidden');
  expect(locked.overscrollBehavior).toBe('contain');
  expect(locked.top).toBe(`-${before}px`);

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(before);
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

test('footer back-to-top returns to the top, sets #home, and focuses the heading', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Наверх' }).click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect(page).toHaveURL(/#home$/);
  await expect(page.getByRole('heading', { level: 1, name: 'FALKORQ' })).toBeFocused();
});

test('sheet closes on backdrop click and returns focus', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const more = page.getByRole('navigation', { name: 'Основная навигация' })
    .getByRole('button', { name: 'Ещё' });
  await more.click();
  const dialog = page.getByRole('dialog', { name: 'Ещё' });
  await expect(dialog).toBeVisible();
  await page.mouse.click(195, 120);
  await expect(dialog).toBeHidden();
  await expect(more).toBeFocused();
});

test('sheet link closes, updates hash, and focuses the heading', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Основная навигация' })
    .getByRole('button', { name: 'Ещё' }).click();
  const dialog = page.getByRole('dialog', { name: 'Ещё' });
  await dialog.getByRole('link', { name: 'Yuna' }).click();
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(/#yuna$/);
  const heading = page.getByRole('heading', { level: 2, name: 'Yuna' });
  await expect(heading).toBeFocused();
  await expect(heading).toBeInViewport();
  await expect(page.getByRole('navigation', { name: 'Основная навигация' })
    .getByRole('button', { name: 'Ещё' })).toHaveClass(/is-active/);
});

test('secondary sections mark their More entries current', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Основная навигация' });
  await nav.getByRole('button', { name: 'Ещё' }).click();
  const dialog = page.getByRole('dialog', { name: 'Ещё' });
  await dialog.getByRole('link', { name: 'Yuna' }).click();
  await expect(page).toHaveURL(/#yuna$/);

  await nav.getByRole('button', { name: 'Ещё' }).click();
  await expect(dialog.getByRole('link', { name: 'Yuna' })).toHaveAttribute('aria-current', 'location');
  await expect(dialog.getByRole('link', { name: 'Сетап' })).not.toHaveAttribute('aria-current', 'location');
  await page.keyboard.press('Escape');

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  const rail = page.getByRole('navigation', { name: 'Боковая навигация' });
  await rail.getByRole('button', { name: 'Ещё' }).click();
  const menu = page.getByRole('menu', { name: 'Ещё' });
  await menu.getByRole('menuitem', { name: 'Yuna' }).click();
  await expect(page).toHaveURL(/#yuna$/);

  await rail.getByRole('button', { name: 'Ещё' }).click();
  await expect(menu.getByRole('menuitem', { name: 'Yuna' })).toHaveAttribute('aria-current', 'location');
  await expect(menu.getByRole('menuitem', { name: 'Сетап' })).not.toHaveAttribute('aria-current', 'location');
});

test('menu closes on escape and outside click', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  const more = page.getByRole('navigation', { name: 'Боковая навигация' })
    .getByRole('button', { name: 'Ещё' });
  await more.click();
  const menu = page.getByRole('menu', { name: 'Ещё' });
  await expect(menu).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(more).toBeFocused();

  await more.click();
  await expect(menu).toBeVisible();
  await page.mouse.click(700, 100);
  await expect(menu).toBeHidden();
});

test('menu item closes, updates hash, and focuses the heading', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Боковая навигация' })
    .getByRole('button', { name: 'Ещё' }).click();
  const menu = page.getByRole('menu', { name: 'Ещё' });
  await menu.getByRole('menuitem', { name: 'Сетап' }).click();
  await expect(menu).toBeHidden();
  await expect(page).toHaveURL(/#setup$/);
  const heading = page.getByRole('heading', { level: 2, name: 'Сетап' });
  await expect(heading).toBeFocused();
  await expect(heading).toBeInViewport();
});

test('swipe down closes the sheet', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const more = page.getByRole('navigation', { name: 'Основная навигация' })
    .getByRole('button', { name: 'Ещё' });
  await more.click();
  const dialog = page.getByRole('dialog', { name: 'Ещё' });
  await expect(dialog).toBeVisible();

  await page.evaluate(() => {
    const surface = document.querySelector('.more-sheet__surface');
    const makeTouch = (y) => new Touch({
      identifier: 1,
      target: surface,
      clientX: 195,
      clientY: y,
      pageX: 195,
      pageY: y,
      screenX: 195,
      screenY: y
    });
    const fire = (type, y) => {
      const touch = makeTouch(y);
      const isEnd = type === 'touchend';
      surface.dispatchEvent(new TouchEvent(type, {
        bubbles: true,
        cancelable: true,
        touches: isEnd ? [] : [touch],
        targetTouches: isEnd ? [] : [touch],
        changedTouches: [touch]
      }));
    };
    fire('touchstart', 700);
    fire('touchend', 780);
  });

  await expect(dialog).toBeHidden();
  await expect(more).toBeFocused();
});

test('primary navigation is reached before main content in tab order', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const sequence = [];
  for (let index = 0; index < 14; index += 1) {
    await page.keyboard.press('Tab');
    sequence.push(await page.evaluate(() => {
      const active = document.activeElement;
      if (!active) return 'none';
      if (active.closest('#nav-bar')) return 'nav';
      if (active.closest('main')) return 'main';
      if (active.closest('.site-footer')) return 'footer';
      return active.tagName.toLowerCase();
    }));
  }

  const navIndex = sequence.indexOf('nav');
  const mainIndex = sequence.indexOf('main');
  expect(navIndex).toBeGreaterThanOrEqual(0);
  expect(mainIndex).toBeGreaterThan(navIndex);
});

test('section navigation lands below the top app bar without sideways drift', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Основная навигация' });

  for (const [id, label] of [['about', 'Обо мне'], ['work', 'Работы'], ['signals', 'Сигналы']]) {
    await nav.getByRole('link', { name: label }).click();
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
    await page.waitForTimeout(1400);

    const layout = await page.evaluate((sectionId) => {
      const section = document.getElementById(sectionId);
      const bar = document.getElementById('top-app-bar');
      const root = document.documentElement;
      return {
        gap: section.getBoundingClientRect().top - bar.getBoundingClientRect().bottom,
        scrollX: window.scrollX,
        scrollWidth: root.scrollWidth,
        clientWidth: root.clientWidth
      };
    }, id);

    expect(layout.gap).toBeGreaterThanOrEqual(-0.5);
    expect(layout.gap).toBeLessThanOrEqual(1);
    expect(layout.scrollX).toBe(0);
    expect(layout.scrollWidth).toBe(layout.clientWidth);
  }
});

test('navigation indicators change color without a pop or twitch', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Основная навигация' });
  await nav.getByRole('link', { name: 'Сигналы' }).click();

  const style = await nav
    .getByRole('link', { name: 'Сигналы' })
    .locator('.nav-bar__indicator')
    .evaluate((element) => {
      const computed = getComputedStyle(element);
      return { animationName: computed.animationName, transform: computed.transform };
    });

  expect(style.animationName).toBe('none');
  expect(style.transform).toBe('none');
});

test('More links show a visible selected state', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Основная навигация' });
  await nav.getByRole('button', { name: 'Ещё' }).click();
  const dialog = page.getByRole('dialog', { name: 'Ещё' });
  await dialog.getByRole('link', { name: 'Yuna' }).click();

  await nav.getByRole('button', { name: 'Ещё' }).click();
  const selected = dialog.getByRole('link', { name: 'Yuna' });
  const unselected = dialog.getByRole('link', { name: 'Сетап' });
  const selectedStyle = await selected.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      background: style.backgroundColor,
      fill: getComputedStyle(element.querySelector('.m3-icon')).fontVariationSettings
    };
  });
  const unselectedBackground = await unselected.evaluate(
    (element) => getComputedStyle(element).backgroundColor
  );
  expect(selectedStyle.background).not.toBe(unselectedBackground);
  expect(selectedStyle.fill).toContain('"FILL" 1');
});
