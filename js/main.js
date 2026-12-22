(() => {
  'use strict';

  const MOSCOW_TIME_ZONE = 'Europe/Moscow';
  const THEME_KEY = 'falkorq-theme';
  const RECENT_TRACK_CACHE_KEY = 'falkorq-recent-track-v2';
  const GITHUB_CACHE_KEY = 'falkorq-github-v4';
  const STATS_FM_PROFILE = 'https://stats.fm/user/falkorq';
  const STATS_FM_RECENT_URL = 'https://api.stats.fm/api/v1/users/falkorq/streams/recent';
  const GITHUB_USER_URL = 'https://api.github.com/users/Falkorq';
  const GITHUB_REPOS_URL = 'https://api.github.com/users/Falkorq/repos?per_page=100&sort=updated';
  const STATS_FM_POLL_MS = 300000;
  const GITHUB_POLL_MS = 3600000;
  const QUOTE_ROTATION_MS = 9000;
  const SECONDARY_SECTIONS = new Set(['yuna', 'setup', 'networks', 'support']);
  const PRIMARY_SECTIONS = new Set(['home', 'about', 'work', 'signals']);
  const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const coarsePointerQuery = window.matchMedia('(pointer: coarse)');

  const LANGUAGE_COLORS = {
    TypeScript: '#3178c6',
    JavaScript: '#f1e05a',
    CSS: '#563d7c',
    HTML: '#e34c26',
    Python: '#3572a5',
    Shell: '#89e051',
    PowerShell: '#012456',
    Dockerfile: '#384d54',
    Rust: '#dea584',
    'C++': '#f34b7d',
    C: '#555555',
    Java: '#b07219',
    'C#': '#178600',
    Vue: '#41b883',
    Svelte: '#ff3e00',
    Go: '#00add8',
    Ruby: '#701516',
    PHP: '#4f5d95',
    Lua: '#000080',
    Kotlin: '#a97bff',
    Swift: '#f05138',
    SCSS: '#c6538c',
    Less: '#1d365d',
    Astro: '#ff5a03',
    MDX: '#fcb32c',
    Nix: '#7e7eff'
  };

  const QUOTES = [
    {
      text: "No matter where you go, everyone's connected.",
      source: 'Serial Experiments Lain'
    },
    {
      text: 'The world is not beautiful, therefore it is.',
      source: "Kino's Journey"
    },
    {
      text: "If you don't take risks, you can't create a future.",
      source: 'One Piece'
    }
  ];

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reducedMotion = () => reduceMotionQuery.matches;

  function haptic(duration = 8) {
    if (reducedMotion() || !coarsePointerQuery.matches) return;
    if (typeof navigator.vibrate !== 'function') return;
    try {
      navigator.vibrate(duration);
    } catch {
      /* vibration can be blocked by the browser */
    }
  }

  function store(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage can be unavailable */
    }
  }

  function readStore(key) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : null;
    } catch {
      return null;
    }
  }

  function formatNumber(value) {
    return new Intl.NumberFormat('ru-RU').format(value);
  }

  function animateNumber(node, target, duration = 900, format = formatNumber) {
    if (!node) return;
    if (reducedMotion()) {
      node.textContent = format(target);
      return;
    }
    const started = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - started) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      node.textContent = format(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  function isInViewport(node, ratio = 0.92) {
    if (!node) return false;
    const rect = node.getBoundingClientRect();
    return rect.top < window.innerHeight * ratio && rect.bottom > 0;
  }

  function relativeTime(iso) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    const minutes = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60000));
    if (minutes < 1) return 'только что';
    if (minutes < 60) return `${minutes} мин назад`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} ч назад`;
    return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short' }).format(date);
  }

  function pluralDays(value) {
    const mod10 = value % 10;
    const mod100 = value % 100;
    if (mod10 === 1 && mod100 !== 11) return 'день вместе';
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'дня вместе';
    return 'дней вместе';
  }

  /* Theme ------------------------------------------------------------------ */
  let themeToggle;
  let themeIcon;
  let themeColorMeta;

  function paintTheme(theme) {
    const dark = theme === 'dark';
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    if (themeColorMeta) themeColorMeta.content = dark ? '#060e1b' : '#f9f9ff';
    if (themeIcon) themeIcon.textContent = dark ? 'light_mode' : 'dark_mode';
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(dark));
      themeToggle.setAttribute('aria-label', dark ? 'Включить светлую тему' : 'Включить тёмную тему');
    }
    try {
      localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
    } catch {
      /* storage can be unavailable */
    }
  }

  function applyThemeWithoutTransitions(theme) {
    document.documentElement.classList.add('theme-switching');
    paintTheme(theme);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => document.documentElement.classList.remove('theme-switching'));
    });
  }

  function toggleTheme(event) {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';

    if (!document.startViewTransition || reducedMotion()) {
      applyThemeWithoutTransitions(next);
      return;
    }

    const x = Number.isFinite(event?.clientX) ? event.clientX : window.innerWidth - 40;
    const y = Number.isFinite(event?.clientY) ? event.clientY : 40;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

    const transition = document.startViewTransition(() => paintTheme(next));
    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${radius}px at ${x}px ${y}px)`
            ]
          },
          {
            duration: 520,
            easing: 'cubic-bezier(0.2, 0, 0, 1)',
            pseudoElement: '::view-transition-new(root)'
          }
        );
      })
      .catch(() => {
        /* view transitions are progressive enhancement */
      });
  }

  function initTheme() {
    themeToggle = $('#theme-toggle');
    themeIcon = $('#theme-icon');
    themeColorMeta = $('meta[name="theme-color"]');
    paintTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
    themeToggle?.addEventListener('click', toggleTheme);
  }

  /* Top app bar ------------------------------------------------------------ */
  function initTopBar() {
    const header = $('#top-app-bar');
    if (!header) return;

    const sentinel = document.createElement('span');
    sentinel.setAttribute('aria-hidden', 'true');
    sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:1px;pointer-events:none;';
    document.body.prepend(sentinel);

    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(
      ([entry]) => header.classList.toggle('is-scrolled', !entry.isIntersecting),
      { threshold: 0 }
    );
    observer.observe(sentinel);
  }

  /* Mobile bottom navigation ------------------------------------------------ */
  function initMobileNavAutoHide() {
    const nav = $('#nav-bar');
    if (!nav) return;

    const mobile = window.matchMedia('(max-width: 839px)');
    let lastY = window.scrollY;
    let userScrollUntil = 0;
    let frame = 0;

    const setHidden = (hidden) => {
      if (nav.classList.contains('is-hidden') === hidden) return;
      nav.classList.toggle('is-hidden', hidden);
      if ('inert' in nav) nav.inert = hidden;
    };

    const show = () => setHidden(false);

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const delta = y - lastY;
      const locked = performance.now() < navLockUntil;
      const focused = nav.contains(document.activeElement);
      const nearBottom = y + window.innerHeight >= document.documentElement.scrollHeight - 160;
      const userScrolling = performance.now() <= userScrollUntil;

      if (!mobile.matches || reducedMotion() || locked || focused || y < 96 || nearBottom) {
        show();
      } else if (userScrolling && delta > 8) {
        setHidden(true);
      } else if (delta < -8) {
        show();
      }
      lastY = y;
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const markTouch = () => {
      userScrollUntil = performance.now() + 1200;
    };

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('wheel', markTouch, { passive: true });
    window.addEventListener('touchstart', markTouch, { passive: true });
    window.addEventListener('touchmove', markTouch, { passive: true });
    window.addEventListener('keydown', show, true);
    nav.addEventListener('focusin', show);
    mobile.addEventListener('change', () => {
      show();
      lastY = window.scrollY;
    });
    reduceMotionQuery.addEventListener?.('change', show);
    window.addEventListener('pageshow', show);
    show();
  }

  /* Menus ------------------------------------------------------------------ */
  function initAppMenu() {
    const button = $('#app-menu-button');
    const menu = $('#app-menu');
    if (!button || !menu) return;

    const items = $$('.app-menu__item', menu);
    let open = false;

    const focusItem = (index) => {
      if (!items.length) return;
      const safe = (index + items.length) % items.length;
      items[safe].focus();
    };

    const close = (returnFocus = false) => {
      if (!open) return;
      open = false;
      menu.hidden = true;
      button.setAttribute('aria-expanded', 'false');
      if (returnFocus) button.focus();
    };

    const openMenu = () => {
      closeMenusExcept(menu);
      open = true;
      menu.hidden = false;
      button.setAttribute('aria-expanded', 'true');
      requestAnimationFrame(() => focusItem(0));
    };

    button.addEventListener('click', () => (open ? close(true) : openMenu()));

    button.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        openMenu();
      }
    });

    menu.addEventListener('keydown', (event) => {
      const index = items.indexOf(document.activeElement);
      if (event.key === 'Escape') {
        event.preventDefault();
        close(true);
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        focusItem(index + 1);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        focusItem(index - 1);
      } else if (event.key === 'Home') {
        event.preventDefault();
        focusItem(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        focusItem(items.length - 1);
      } else if (event.key === 'Tab') {
        close(false);
      }
    });

    menu.addEventListener('click', () => close(false));

    document.addEventListener('pointerdown', (event) => {
      if (!open) return;
      if (menu.contains(event.target) || button.contains(event.target)) return;
      close(false);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && open) close(true);
    });
  }

  function initMoreMenu() {
    const button = $('#rail-more-button');
    const region = $('.more-menu-region');
    const menu = $('#more-menu');
    if (!button || !region || !menu) return;

    const items = $$('.more-menu__item', menu);
    let open = false;

    const focusItem = (index) => {
      if (!items.length) return;
      const safe = (index + items.length) % items.length;
      items[safe].focus();
    };

    const close = (returnFocus = false) => {
      if (!open) return;
      open = false;
      menu.hidden = true;
      region.hidden = true;
      button.setAttribute('aria-expanded', 'false');
      if (returnFocus) button.focus();
    };

    const position = () => {
      const rect = button.getBoundingClientRect();
      const width = menu.offsetWidth;
      const height = menu.offsetHeight;
      let left = rect.right + 12;
      let top = rect.bottom - height;
      if (left + width > window.innerWidth - 12) left = Math.max(12, rect.left - width - 12);
      top = Math.max(12, Math.min(top, window.innerHeight - height - 12));
      menu.style.left = `${left}px`;
      menu.style.top = `${top}px`;
    };

    const openMenu = () => {
      closeMenusExcept(menu);
      open = true;
      region.hidden = false;
      menu.hidden = false;
      button.setAttribute('aria-expanded', 'true');
      position();
      requestAnimationFrame(() => {
        position();
        focusItem(0);
      });
    };

    button.addEventListener('click', () => (open ? close(true) : openMenu()));

    menu.addEventListener('keydown', (event) => {
      const index = items.indexOf(document.activeElement);
      if (event.key === 'Escape') {
        event.preventDefault();
        close(true);
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        focusItem(index + 1);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        focusItem(index - 1);
      } else if (event.key === 'Home') {
        event.preventDefault();
        focusItem(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        focusItem(items.length - 1);
      } else if (event.key === 'Tab') {
        close(false);
      }
    });

    menu.addEventListener('click', () => close(false));

    document.addEventListener('pointerdown', (event) => {
      if (!open) return;
      if (menu.contains(event.target) || button.contains(event.target)) return;
      close(false);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && open) close(true);
    });

    window.addEventListener('resize', () => {
      if (open) position();
    });
  }

  function closeMenusExcept(keep) {
    const appMenu = $('#app-menu');
    const appButton = $('#app-menu-button');
    if (appMenu && !appMenu.hidden && appMenu !== keep) {
      appMenu.hidden = true;
      appButton?.setAttribute('aria-expanded', 'false');
    }
    const moreMenu = $('#more-menu');
    const moreRegion = $('.more-menu-region');
    const railMore = $('#rail-more-button');
    if (moreMenu && !moreMenu.hidden && moreMenu !== keep) {
      moreMenu.hidden = true;
      if (moreRegion) moreRegion.hidden = true;
      railMore?.setAttribute('aria-expanded', 'false');
    }
  }

  /* Bottom sheet ----------------------------------------------------------- */
  let closeSheetImmediate = () => {};

  function initMoreSheet() {
    const sheet = $('#more-sheet');
    const sheetSurface = $('.more-sheet__surface', sheet || document);
    const moreButton = $('#more-button');
    const closeButton = $('#more-sheet-close');
    if (!sheet || !sheetSurface || !moreButton) return;

    let previousOverflow = '';
    let closeTimer = 0;
    let dragStart = null;

    const openSheet = () => {
      closeMenusExcept(null);
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      if (!sheet.open) sheet.showModal();
      requestAnimationFrame(() => sheet.classList.add('is-open'));
      moreButton.setAttribute('aria-expanded', 'true');
      window.setTimeout(() => closeButton?.focus(), 80);
    };

    const close = ({ immediate = false, returnFocus = true } = {}) => {
      if (!sheet.open) return;
      window.clearTimeout(closeTimer);
      sheet.classList.remove('is-open');
      sheet.classList.add('is-closing');
      moreButton.setAttribute('aria-expanded', 'false');

      const finish = () => {
        sheet.classList.remove('is-closing');
        sheet.style.pointerEvents = '';
        sheetSurface.style.transform = '';
        sheetSurface.style.transition = '';
        if (sheet.open) sheet.close();
        document.body.style.overflow = previousOverflow;
        if (returnFocus) moreButton.focus();
      };

      if (immediate || reducedMotion()) {
        finish();
      } else {
        closeTimer = window.setTimeout(finish, 230);
      }
    };

    closeSheetImmediate = () => close({ immediate: true, returnFocus: false });

    moreButton.addEventListener('click', openSheet);
    closeButton?.addEventListener('click', () => close());
    $('.more-sheet__scrim', sheet)?.addEventListener('pointerdown', () => close());

    sheet.addEventListener('cancel', (event) => {
      event.preventDefault();
      close();
    });

    sheet.addEventListener('close', () => {
      sheet.classList.remove('is-open', 'is-closing');
      document.body.style.overflow = previousOverflow;
      moreButton.setAttribute('aria-expanded', 'false');
    });

    $$('.more-sheet__item', sheet).forEach((link) => {
      link.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
        const hash = link.getAttribute('href');
        close({ immediate: true, returnFocus: false });
        if (hash) navigateTo(hash);
      });
    });

    sheetSurface.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse' || sheetSurface.scrollTop > 0) return;
      dragStart = { y: event.clientY, time: performance.now() };
      sheetSurface.setPointerCapture?.(event.pointerId);
    });

    sheetSurface.addEventListener('pointermove', (event) => {
      if (!dragStart) return;
      const delta = Math.max(0, event.clientY - dragStart.y);
      if (delta <= 0) return;
      sheetSurface.style.transition = 'none';
      sheetSurface.style.transform = `translateY(${delta}px)`;
    });

    const endDrag = (event) => {
      if (!dragStart) return;
      const delta = Math.max(0, event.clientY - dragStart.y);
      const quick = performance.now() - dragStart.time < 280;
      dragStart = null;
      sheetSurface.style.transition = '';
      sheetSurface.style.transform = '';
      if (delta > 96 || (quick && delta > 40)) close();
    };

    sheetSurface.addEventListener('pointerup', endDrag);
    sheetSurface.addEventListener('pointercancel', endDrag);
  }

  /* Navigation and scrollspy ------------------------------------------------ */
  let activeSection = 'home';
  let navLockUntil = 0;

  function setActiveSection(id) {
    if (!id) return;
    activeSection = id;
    const secondary = SECONDARY_SECTIONS.has(id);

    $$('.nav-bar__item[href], .nav-rail__item[href]').forEach((item) => {
      if (item.getAttribute('href') === `#${id}`) {
        item.setAttribute('aria-current', 'location');
      } else {
        item.removeAttribute('aria-current');
      }
    });

    $$('#more-button, #rail-more-button').forEach((button) => {
      button.classList.toggle('is-active', secondary);
    });

    $$('.more-sheet__item, .more-menu__item').forEach((item) => {
      if (item.getAttribute('href') === `#${id}`) {
        item.setAttribute('aria-current', 'location');
      } else {
        item.removeAttribute('aria-current');
      }
    });
  }

  function navigateTo(hash, options = {}) {
    if (!hash || hash === '#') return;
    const target = document.getElementById(hash.slice(1));
    if (!target) return;

    closeMenusExcept(null);
    if (hash !== '#home') closeSheetImmediate();

    if (window.location.hash !== hash) {
      history.pushState(null, '', hash);
    }

    const id = hash.slice(1);
    setActiveSection(id);
    navLockUntil = performance.now() + 950;

    target.scrollIntoView({
      behavior: reducedMotion() ? 'auto' : 'smooth',
      block: 'start'
    });

    if (options.focus !== false) {
      const heading = target.querySelector('h1, h2') || target;
      heading.setAttribute('tabindex', '-1');
      heading.focus({ preventScroll: true });
    }
  }

  function initNavigation() {
    $('.skip-link')?.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      const main = $('#main');
      if (!main) return;
      history.replaceState(null, '', '#main');
      main.focus({ preventScroll: true });
      main.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
    });

    document.addEventListener('click', (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute('href');
      if (!hash || hash === '#') return;
      if (!document.getElementById(hash.slice(1))) return;
      event.preventDefault();
      const inSheet = link.closest('.more-sheet');
      if (inSheet) closeSheetImmediate();
      navigateTo(hash);
    });

    $$('#back-to-top').forEach((button) => {
      button.addEventListener('click', () => {
        history.pushState(null, '', '#home');
        window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' });
        setActiveSection('home');
        navLockUntil = performance.now() + 950;
        const title = $('#home-title');
        title?.setAttribute('tabindex', '-1');
        title?.focus({ preventScroll: true });
      });
    });

    const sections = $$('main .section[data-section]');
    if (!('IntersectionObserver' in window) || !sections.length) {
      setActiveSection('home');
      return;
    }

    const visible = new Map();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visible.set(entry.target.dataset.section, entry.intersectionRatio);
          else visible.delete(entry.target.dataset.section);
        });
        if (performance.now() < navLockUntil) return;
        const best = [...visible.entries()].sort((a, b) => b[1] - a[1])[0];
        if (best) setActiveSection(best[0]);
      },
      {
        rootMargin: '-38% 0px -52% 0px',
        threshold: [0, 0.1, 0.25, 0.5, 0.75, 1]
      }
    );
    sections.forEach((section) => observer.observe(section));

    const footer = $('.site-footer');
    if (footer) {
      const footerObserver = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting && performance.now() >= navLockUntil) setActiveSection('support');
        },
        { threshold: 0.1 }
      );
      footerObserver.observe(footer);
    }

    setActiveSection('home');
  }

  /* Reveal ----------------------------------------------------------------- */
  function initReveal() {
    document.documentElement.classList.add('js');
    const items = $$('[data-reveal]');
    if (!items.length) return;

    if (reducedMotion() || !('IntersectionObserver' in window)) {
      items.forEach((item) => item.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.06 }
    );

    const fold = window.innerHeight * 0.92;
    items.forEach((item) => {
      // Content already in the first viewport appears immediately. Animating
      // it in would hide LCP text and force an extra paint on slow phones.
      if (item.getBoundingClientRect().top < fold) {
        item.classList.add('is-visible', 'is-instant');
        return;
      }
      observer.observe(item);
    });
  }

  /* Stat counters ---------------------------------------------------------- */
  function initStatCounters() {
    const strip = $('.stat-strip');
    if (!strip) return;
    const values = $$('[data-count]', strip);
    if (!values.length) return;
    if (reducedMotion() || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        values.forEach((value, index) => {
          const target = Number(value.dataset.count);
          if (!Number.isFinite(target)) return;
          const suffix = value.dataset.suffix || '';
          window.setTimeout(() => {
            animateNumber(value, target, 850, (number) => `${formatNumber(number)}${suffix}`);
          }, index * 70);
        });
      },
      { threshold: 0.35 }
    );
    observer.observe(strip);
  }

  /* Haptics ---------------------------------------------------------------- */
  function initHaptics() {
    $('#nav-bar')?.addEventListener('click', (event) => {
      if (event.target.closest('.nav-bar__item')) haptic(6);
    });
    document.addEventListener('click', (event) => {
      if (event.target.closest('.tab, .wallet-picker__item')) haptic(6);
    });
  }

  /* Work carousels --------------------------------------------------------- */
  function initWorkCarousels() {
    $$('.work-grid').forEach((grid) => {
      const progress = grid.parentElement?.querySelector('.work-group__progress span');
      if (!progress) return;

      let frame = 0;
      const update = () => {
        frame = 0;
        const max = grid.scrollWidth - grid.clientWidth;
        const ratio = max > 0 ? Math.min(1, Math.max(0, grid.scrollLeft / max)) : 1;
        progress.style.transform = `scaleX(${ratio})`;
      };
      const schedule = () => {
        if (!frame) frame = requestAnimationFrame(update);
      };

      grid.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', schedule);
      if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(grid);
      if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(
          ([entry]) => {
            if (!entry.isIntersecting) return;
            update();
            observer.disconnect();
          },
          { threshold: 0.1 }
        );
        observer.observe(grid);
      }
      if (document.fonts?.ready) document.fonts.ready.then(schedule).catch(() => {});
      update();
    });
  }

  /* Tabs ------------------------------------------------------------------- */
  function initTabs() {
    const list = $('.tabs');
    const indicator = $('#tab-indicator');
    if (!list || !indicator) return;
    const tabs = $$('.tab', list);
    const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls'))).filter(Boolean);

    const updateIndicator = () => {
      const active = tabs.find((tab) => tab.getAttribute('aria-selected') === 'true');
      if (!active) return;
      indicator.style.width = `${active.offsetWidth}px`;
      indicator.style.transform = `translateX(${active.offsetLeft - 5}px)`;
    };

    const activate = (tab, moveFocus = false) => {
      const from = tabs.findIndex((item) => item.getAttribute('aria-selected') === 'true');
      const to = tabs.indexOf(tab);
      const panelId = tab.getAttribute('aria-controls');
      const nextPanel = document.getElementById(panelId);
      if (nextPanel && from >= 0 && from !== to) {
        nextPanel.style.setProperty('--panel-shift', `${to > from ? 12 : -12}px`);
      }
      tabs.forEach((item) => {
        const selected = item === tab;
        item.setAttribute('aria-selected', String(selected));
        item.tabIndex = selected ? 0 : -1;
        item.classList.toggle('is-active', selected);
      });
      panels.forEach((panel) => {
        const selected = panel.id === panelId;
        panel.hidden = !selected;
        panel.classList.toggle('is-active', selected);
      });
      updateIndicator();
      if (moveFocus) tab.focus();
    };

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => activate(tab));
    });

    const swipeArea = panels[0]?.parentElement;
    if (swipeArea) {
      let start = null;
      const finishSwipe = (event) => {
        if (!start) return;
        const dx = event.clientX - start.x;
        const dy = event.clientY - start.y;
        start = null;
        if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
        const active = tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true');
        if (active < 0) return;
        const next = active + (dx < 0 ? 1 : -1);
        if (next < 0 || next >= tabs.length) return;
        activate(tabs[next]);
        haptic(6);
      };

      swipeArea.addEventListener('pointerdown', (event) => {
        if (event.pointerType === 'mouse') return;
        start = { x: event.clientX, y: event.clientY };
      });
      swipeArea.addEventListener('pointerup', finishSwipe);
      swipeArea.addEventListener('pointercancel', () => {
        start = null;
      });
      swipeArea.addEventListener('pointerleave', () => {
        start = null;
      });
    }

    list.addEventListener('keydown', (event) => {
      const index = tabs.indexOf(document.activeElement);
      if (index < 0) return;
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        activate(tabs[(index + 1) % tabs.length], true);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        activate(tabs[(index - 1 + tabs.length) % tabs.length], true);
      } else if (event.key === 'Home') {
        event.preventDefault();
        activate(tabs[0], true);
      } else if (event.key === 'End') {
        event.preventDefault();
        activate(tabs[tabs.length - 1], true);
      }
    });

    const sync = () => requestAnimationFrame(updateIndicator);
    if ('ResizeObserver' in window) new ResizeObserver(sync).observe(list);
    else window.addEventListener('resize', sync);
    if (document.fonts?.ready) document.fonts.ready.then(sync).catch(() => {});
    sync();
  }

  /* The cat only tracks a pointer within the hero. No idle animation loop. */
  function initHeroCat() {
    const hero = $('[data-hero]');
    const cat = $('.hero-cat');
    const face = $('.hero-cat__face');
    const status = $('#cat-status');
    if (!hero || !cat || !face || !status) return;
    cat.hidden = false;

    let frame = 0;
    let resetTimer = 0;
    const rest = () => {
      cancelAnimationFrame(frame);
      face.style.removeProperty('--look-x');
      face.style.removeProperty('--look-y');
    };

    hero.addEventListener('pointermove', ({ clientX, clientY, pointerType }) => {
      if (pointerType === 'touch' || reducedMotion()) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const bounds = cat.getBoundingClientRect();
        const dx = clientX - bounds.left - bounds.width / 2;
        const dy = clientY - bounds.top - bounds.height * 0.65;
        const distance = Math.max(80, Math.hypot(dx, dy));
        face.style.setProperty('--look-x', `${(dx / distance * 6).toFixed(2)}px`);
        face.style.setProperty('--look-y', `${(dy / distance * 4).toFixed(2)}px`);
      });
    });
    hero.addEventListener('pointerleave', rest);
    hero.addEventListener('pointercancel', rest);
    reduceMotionQuery.addEventListener('change', rest);

    cat.addEventListener('click', () => {
      window.clearTimeout(resetTimer);
      cat.classList.add('is-purring');
      status.textContent = 'Кот мурчит';
      haptic(8);
      resetTimer = window.setTimeout(() => {
        cat.classList.remove('is-purring');
        status.textContent = '';
      }, 1500);
    });
  }

  /* Avatar boop ------------------------------------------------------------ */
  function initAvatarBoop() {
    const wrap = $('.hero-avatar-wrap');
    const sticker = $('[data-avatar-tap]');
    const avatar = $('.hero-avatar');
    const status = $('#avatar-status');
    if (!wrap || !sticker || !avatar) return;

    const phrases = ['meow.', 'nya~', 'mrrp.', 'purr.'];
    let phraseIndex = 0;
    let busy = false;
    let statusTimer = 0;

    const spawnHearts = () => {
      if (reducedMotion()) return;
      for (let index = 0; index < 5; index += 1) {
        const heart = document.createElement('span');
        heart.className = 'm3-icon boop-heart';
        heart.setAttribute('aria-hidden', 'true');
        heart.textContent = 'favorite';
        heart.style.setProperty('--dx', `${(Math.random() * 46 - 23).toFixed(1)}px`);
        heart.style.setProperty('--rot', `${(Math.random() * 30 - 15).toFixed(1)}deg`);
        heart.style.animationDelay = `${index * 34}ms`;
        wrap.append(heart);
        heart.addEventListener('animationend', () => heart.remove(), { once: true });
      }
    };

    const boop = () => {
      if (busy) return;
      busy = true;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      sticker.textContent = phrases[phraseIndex];
      sticker.setAttribute('aria-label', `${phrases[phraseIndex]} Погладить Vanilla`);
      avatar.classList.add('is-booped');
      sticker.classList.add('is-booped');
      spawnHearts();

      if (status) {
        status.textContent = `Vanilla мурчит: ${phrases[phraseIndex]}`;
        window.clearTimeout(statusTimer);
        statusTimer = window.setTimeout(() => {
          status.textContent = '';
        }, 2200);
      }

      haptic(8);

      window.setTimeout(() => {
        avatar.classList.remove('is-booped');
        sticker.classList.remove('is-booped');
        busy = false;
      }, reducedMotion() ? 0 : 480);
    };

    sticker.addEventListener('click', boop);
    avatar.addEventListener('click', boop);
  }

  /* Clock and Yuna --------------------------------------------------------- */
  let clockTimer = 0;
  const clockTimeFormatter = new Intl.DateTimeFormat('ru-RU', {
    timeZone: MOSCOW_TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
  const clockDateFormatter = new Intl.DateTimeFormat('ru-RU', {
    timeZone: MOSCOW_TIME_ZONE,
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  });

  function renderClock() {
    const time = $('#moscow-clock');
    const seconds = $('#moscow-seconds');
    const date = $('#moscow-date');
    if (!time || !seconds || !date) return;

    const now = new Date();
    const parts = clockTimeFormatter.formatToParts(now);
    const part = (type) => parts.find((entry) => entry.type === type)?.value || '00';
    const hour = part('hour');
    const minute = part('minute');
    const second = part('second');
    time.textContent = `${hour}:${minute}`;
    seconds.textContent = `:${second}`;
    date.textContent = clockDateFormatter.format(now);

    $('#clock-hour')?.setAttribute('transform', `rotate(${(hour % 12) * 30 + minute / 2})`);
    $('#clock-minute')?.setAttribute('transform', `rotate(${minute * 6 + second / 10})`);
    $('#clock-second')?.setAttribute('transform', `rotate(${second * 6})`);
  }

  function startClock() {
    renderClock();
    window.clearInterval(clockTimer);
    clockTimer = window.setInterval(renderClock, 1000);
  }

  function stopClock() {
    window.clearInterval(clockTimer);
  }

  let yunaDays = 0;
  let yunaAnimated = false;
  let yunaObserver = null;

  function renderYuna() {
    const value = $('#yuna-days');
    const label = $('#yuna-label');
    if (!value || !label) return;
    const start = Date.parse('2025-06-01T00:00:00+03:00');
    const days = Math.max(0, Math.floor((Date.now() - start) / 86400000));
    yunaDays = days;
    label.textContent = pluralDays(days);

    if (yunaAnimated || reducedMotion() || !('IntersectionObserver' in window)) {
      value.textContent = formatNumber(days);
      yunaAnimated = true;
      return;
    }

    value.textContent = formatNumber(0);
    if (yunaObserver) return;

    const card = $('.yuna-card');
    if (!card) {
      value.textContent = formatNumber(days);
      yunaAnimated = true;
      return;
    }

    yunaObserver = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        yunaObserver?.disconnect();
        yunaObserver = null;
        yunaAnimated = true;
        animateNumber(value, yunaDays, 1100);
      },
      { threshold: 0.2 }
    );
    yunaObserver.observe(card);
  }

  /* Stats.fm --------------------------------------------------------------- */
  let trackTimer = 0;
  let trackVisible = true;

  function renderTrack(track, cached = false) {
    const card = $('.now-card');
    const trackNode = $('#now-track');
    const artistNode = $('#now-artist');
    const sourceNode = $('#now-source');
    const cover = $('#now-cover');
    const fallback = $('#now-cover-fallback');
    const link = $('#now-link');
    const status = $('#status-track');
    if (!trackNode || !artistNode || !sourceNode || !cover || !fallback || !link) return;

    if (!track) {
      trackNode.textContent = 'Нет данных';
      artistNode.textContent = 'stats.fm';
      sourceNode.textContent = 'Профиль пока недоступен';
      cover.hidden = true;
      fallback.hidden = false;
      card?.classList.remove('has-track');
      if (status) status.textContent = 'Нет данных';
      link.href = STATS_FM_PROFILE;
      link.querySelector('span')?.replaceChildren(document.createTextNode('Профиль stats.fm'));
      return;
    }

    trackNode.textContent = track.title;
    artistNode.textContent = track.artist;
    sourceNode.textContent = cached
      ? 'stats.fm · из кэша'
      : `stats.fm${track.fetchedAt ? ` · ${relativeTime(track.fetchedAt)}` : ''}`;
    if (status) status.textContent = `${track.artist} · ${track.title}`;
    card?.classList.add('has-track');

    if (track.image) {
      cover.src = track.image;
      cover.hidden = false;
      fallback.hidden = true;
      cover.onerror = () => {
        cover.hidden = true;
        fallback.hidden = false;
      };
    } else {
      cover.hidden = true;
      fallback.hidden = false;
    }

    const isTrackLink = typeof track.url === 'string' && track.url.includes('/track/');
    link.href = track.url || STATS_FM_PROFILE;
    const label = link.querySelector('span');
    if (label) label.textContent = isTrackLink ? 'Трек в Spotify' : 'Профиль stats.fm';
    link.setAttribute('aria-label', isTrackLink ? 'Открыть трек в Spotify' : 'Открыть профиль stats.fm');
  }

  function readTrackCache() {
    const cached = readStore(RECENT_TRACK_CACHE_KEY);
    if (!cached || typeof cached !== 'object' || !cached.title || !cached.artist) return null;
    return cached;
  }

  async function fetchRecentTrack() {
    try {
      const response = await fetch(STATS_FM_RECENT_URL, {
        cache: 'no-store',
        signal: AbortSignal.timeout(10000)
      });
      if (!response.ok) throw new Error(`stats.fm ${response.status}`);
      const data = await response.json();
      const item = data?.items?.[0];
      const title = item?.track?.name;
      const artist = item?.track?.artists?.map((entry) => entry.name).filter(Boolean).join(', ');
      if (!title || !artist) throw new Error('stats.fm: no track');
      const spotifyId = item.track.externalIds?.spotify?.find((id) => /^[a-zA-Z0-9]{22}$/.test(id));
      const track = {
        title,
        artist,
        image: item.track.albums?.[0]?.image || '',
        url: spotifyId ? `https://open.spotify.com/track/${spotifyId}` : STATS_FM_PROFILE,
        fetchedAt: new Date().toISOString()
      };
      renderTrack(track, false);
      store(RECENT_TRACK_CACHE_KEY, track);
    } catch {
      const cached = readTrackCache();
      if (cached) renderTrack(cached, true);
      else renderTrack(null, false);
    }
  }

  function initStatsFm() {
    const cached = readTrackCache();
    if (cached) renderTrack(cached, true);
    fetchRecentTrack();
    window.clearInterval(trackTimer);
    trackTimer = window.setInterval(() => {
      if (trackVisible && !document.hidden) fetchRecentTrack();
    }, STATS_FM_POLL_MS);
  }

  /* GitHub ----------------------------------------------------------------- */
  let githubTimer = 0;

  function addLanguageBytes(map, name, color, bytes) {
    if (!name || !Number.isFinite(bytes) || bytes <= 0) return;
    const current = map.get(name) || { name, color: color || '#8b949e', bytes: 0 };
    current.bytes += bytes;
    map.set(name, current);
  }

  function summarizeLanguages(map) {
    const all = [...map.values()].sort((a, b) => b.bytes - a.bytes);
    const total = all.reduce((sum, language) => sum + language.bytes, 0);
    if (!total) return [];
    const entries = all.slice(0, 6).map((language) => ({
      name: language.name,
      color: language.color,
      bytes: language.bytes,
      percent: Math.round((language.bytes / total) * 1000) / 10
    }));
    const restBytes = all.slice(6).reduce((sum, language) => sum + language.bytes, 0);
    if (restBytes > 0) {
      entries.push({
        name: 'Другие',
        color: '#8b949e',
        bytes: restBytes,
        percent: Math.round((restBytes / total) * 1000) / 10
      });
    }
    const rounded = entries.reduce((sum, language) => sum + language.percent, 0);
    const delta = Math.round((100 - rounded) * 10) / 10;
    if (delta !== 0) entries[entries.length - 1].percent = Math.round((entries[entries.length - 1].percent + delta) * 10) / 10;
    return entries;
  }

  function scopeLabel(data) {
    const scope = data?.scope === 'all' ? 'все мои репозитории' : 'публичные репозитории';
    const timestamp = data?.generatedAt || data?.fetchedAt;
    if (!timestamp) return scope;
    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) return scope;
    return `${scope} · ${new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short' }).format(date)}`;
  }

  function renderGithub(data, cached = false) {
    const repos = $('#gh-repos');
    const followers = $('#gh-followers');
    const stars = $('#gh-stars');
    const bar = $('#language-bar');
    const legend = $('#lang-legend');
    const scope = $('#gh-scope');
    if (!repos || !followers || !stars || !bar || !legend) return;

    if (!data) {
      repos.textContent = '—';
      followers.textContent = '—';
      stars.textContent = '—';
      bar.textContent = '';
      legend.textContent = '';
      const unavailable = document.createElement('li');
      unavailable.textContent = 'GitHub временно недоступен';
      legend.append(unavailable);
      if (scope) scope.textContent = 'нет данных';
      return;
    }

    const animateStats = !reducedMotion() && isInViewport(repos);
    const setStat = (node, value) => {
      if (animateStats) animateNumber(node, value, 800);
      else node.textContent = formatNumber(value);
    };
    setStat(repos, data.repos);
    setStat(followers, data.followers);
    setStat(stars, data.stars);

    const languages = data.languages?.length
      ? data.languages
      : [{ name: 'Нет данных', color: '#8b949e', percent: 100 }];

    bar.textContent = '';
    legend.textContent = '';
    const segments = [];
    for (const language of languages) {
      const segment = document.createElement('span');
      segment.className = 'language-bar__seg';
      segment.style.width = `${Number(language.percent) || 0}%`;
      segment.style.backgroundColor = language.color || '#8b949e';
      bar.append(segment);
      segments.push(segment);

      const item = document.createElement('li');
      const dot = document.createElement('span');
      dot.className = 'language-dot';
      dot.style.backgroundColor = language.color || '#8b949e';
      const label = document.createElement('span');
      label.textContent = `${language.name} ${language.percent}%`;
      item.append(dot, label);
      legend.append(item);
    }

    const growBar = () => {
      requestAnimationFrame(() => {
        segments.forEach((segment, index) => {
          segment.style.transitionDelay = `${index * 35}ms`;
          segment.classList.add('is-grown');
        });
      });
    };

    if (isInViewport(bar) || !('IntersectionObserver' in window)) {
      growBar();
    } else {
      const barObserver = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          barObserver.disconnect();
          growBar();
        },
        { threshold: 0.2 }
      );
      barObserver.observe(bar);
    }

    if (scope) scope.textContent = `${scopeLabel(data)}${cached ? ' · из кэша' : ''}`;
    const card = $('.github-card');
    if (card) card.dataset.source = cached ? 'cache' : (data.scope === 'all' ? 'all' : 'public');
  }

  async function loadGithubAggregate() {
    try {
      const response = await fetch('data/github.json', {
        cache: 'no-store',
        signal: AbortSignal.timeout(6000)
      });
      if (!response.ok) return null;
      const data = await response.json();
      if (!data || !Array.isArray(data.languages) || !data.languages.length) return null;
      return data;
    } catch {
      return null;
    }
  }

  async function fetchGithubPublic() {
    const [userResponse, reposResponse] = await Promise.all([
      fetch(GITHUB_USER_URL, { cache: 'no-store', signal: AbortSignal.timeout(8000) }),
      fetch(GITHUB_REPOS_URL, { cache: 'no-store', signal: AbortSignal.timeout(8000) })
    ]);
    if (!userResponse.ok || !reposResponse.ok) throw new Error('github unavailable');
    const [user, repos] = await Promise.all([userResponse.json(), reposResponse.json()]);
    if (!Array.isArray(repos)) throw new Error('github repos');

    const map = new Map();
    const owned = repos.filter((repo) => !repo.fork && repo.languages_url).slice(0, 30);
    for (let index = 0; index < owned.length; index += 6) {
      const batch = owned.slice(index, index + 6);
      const results = await Promise.allSettled(batch.map(async (repo) => {
        const response = await fetch(repo.languages_url, {
          cache: 'no-store',
          signal: AbortSignal.timeout(8000)
        });
        if (!response.ok) throw new Error(String(response.status));
        return response.json();
      }));
      results.forEach((result, offset) => {
        const repo = batch[offset];
        if (result.status === 'fulfilled') {
          for (const [name, bytes] of Object.entries(result.value)) {
            addLanguageBytes(map, name, LANGUAGE_COLORS[name] || '#8b949e', Number(bytes));
          }
        } else if (repo.language) {
          addLanguageBytes(map, repo.language, LANGUAGE_COLORS[repo.language] || '#8b949e', 1);
        }
      });
    }

    return {
      scope: 'public',
      repos: Number(user.public_repos) || 0,
      followers: Number(user.followers) || 0,
      stars: repos.reduce((sum, repo) => sum + (Number(repo.stargazers_count) || 0), 0),
      languages: summarizeLanguages(map),
      generatedAt: new Date().toISOString()
    };
  }

  async function fetchGithub() {
    try {
      const aggregate = await loadGithubAggregate();
      if (aggregate) {
        renderGithub(aggregate, false);
        store(GITHUB_CACHE_KEY, aggregate);
        return;
      }

      const data = await fetchGithubPublic();
      renderGithub(data, false);
      store(GITHUB_CACHE_KEY, data);
    } catch {
      const cached = readStore(GITHUB_CACHE_KEY);
      if (cached && typeof cached === 'object') renderGithub(cached, true);
      else renderGithub(null, false);
    }
  }

  function initGithub() {
    const cached = readStore(GITHUB_CACHE_KEY);
    if (cached) renderGithub(cached, true);
    fetchGithub();
    window.clearInterval(githubTimer);
    githubTimer = window.setInterval(() => {
      if (!document.hidden) fetchGithub();
    }, GITHUB_POLL_MS);
  }

  /* Quotes ----------------------------------------------------------------- */
  let quoteIndex = 0;
  let quoteTimer = 0;
  let quoteInView = true;
  let quotePaused = false;

  function renderQuote(index, animate = true) {
    const text = $('#quote-text');
    const source = $('#quote-source');
    if (!text || !source) return;
    const quote = QUOTES[index % QUOTES.length];
    if (!animate || reducedMotion()) {
      text.textContent = quote.text;
      source.textContent = quote.source;
      return;
    }
    text.classList.add('is-changing');
    window.setTimeout(() => {
      text.textContent = quote.text;
      source.textContent = quote.source;
      text.classList.remove('is-changing');
    }, 220);
  }

  function startQuoteTimer() {
    window.clearInterval(quoteTimer);
    if (reducedMotion()) return;
    quoteTimer = window.setInterval(() => {
      if (quotePaused || !quoteInView || document.hidden) return;
      quoteIndex = (quoteIndex + 1) % QUOTES.length;
      renderQuote(quoteIndex, true);
    }, QUOTE_ROTATION_MS);
  }

  function initQuotes() {
    const card = $('#quote-card');
    if (!card) return;
    renderQuote(0, false);
    startQuoteTimer();

    card.addEventListener('focusin', () => {
      quotePaused = true;
    });
    card.addEventListener('focusout', () => {
      quotePaused = false;
    });
    card.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') quotePaused = true;
    });
    card.addEventListener('pointerleave', (event) => {
      if (event.pointerType === 'mouse') quotePaused = false;
    });

    let swipeStart = null;
    card.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse') return;
      swipeStart = { x: event.clientX, y: event.clientY };
    });
    card.addEventListener('pointerup', (event) => {
      if (!swipeStart) return;
      const dx = event.clientX - swipeStart.x;
      const dy = event.clientY - swipeStart.y;
      swipeStart = null;
      if (Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      quoteIndex = (quoteIndex + (dx < 0 ? 1 : -1) + QUOTES.length) % QUOTES.length;
      renderQuote(quoteIndex, true);
      startQuoteTimer();
      haptic(6);
    });
    card.addEventListener('pointercancel', () => {
      swipeStart = null;
    });
    card.addEventListener('pointerleave', () => {
      swipeStart = null;
    });

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        ([entry]) => {
          quoteInView = entry.isIntersecting;
        },
        { threshold: 0.2 }
      );
      observer.observe(card);
    }
  }

  /* Compact wallet picker --------------------------------------------------- */
  function initWallets() {
    const picker = $('.wallet-picker');
    const address = $('#wallet-address');
    const category = $('#wallet-category');
    const tag = $('#wallet-tag');
    const copy = $('#wallet-copy');
    const status = $('#wallet-status');
    if (!picker || !address || !category || !tag || !copy) return;

    const buttons = $$('.wallet-picker__item', picker);

    const select = (button) => {
      buttons.forEach((item) => {
        const active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });

      const { address: value, category: nextCategory, tag: nextTag, name } = button.dataset;
      if (!value || !name) return;

      address.textContent = value;
      category.textContent = nextCategory || 'USDT';
      tag.textContent = nextTag || '';
      copy.dataset.copy = value;
      copy.setAttribute('aria-label', `Скопировать адрес ${name}`);

      const copyIcon = copy.querySelector('[data-copy-icon]');
      if (copyIcon) {
        window.clearTimeout(copyIcon._restoreTimer);
        copyIcon.textContent = 'content_copy';
        copyIcon.style.color = '';
      }

      if (status) status.textContent = `Выбран кошелёк ${name}`;
    };

    buttons.forEach((button) => {
      button.addEventListener('click', () => select(button));
    });

    let pressTimer = 0;
    let pressX = 0;
    let pressY = 0;
    let pressFired = false;

    const clearPress = () => {
      window.clearTimeout(pressTimer);
      pressTimer = 0;
    };

    const copyAddress = async () => {
      const value = address.textContent?.trim();
      if (!value) return;
      pressFired = true;
      copyReturnFocus = null;
      const ok = await copyText(value);
      flashCopyIcon(copy, ok);
      showSnackbar(ok ? 'Скопировано' : 'Не удалось скопировать');
      if (ok) haptic(12);
    };

    address.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse' || event.button !== 0) return;
      clearPress();
      pressFired = false;
      pressX = event.clientX;
      pressY = event.clientY;
      pressTimer = window.setTimeout(copyAddress, 520);
    });

    address.addEventListener('pointermove', (event) => {
      if (!pressTimer) return;
      if (Math.hypot(event.clientX - pressX, event.clientY - pressY) > 10) clearPress();
    });

    ['pointerup', 'pointercancel', 'pointerleave'].forEach((type) => {
      address.addEventListener(type, clearPress);
    });

    address.addEventListener('contextmenu', (event) => {
      if (pressFired) event.preventDefault();
    });
  }

  /* Snackbar and copy ------------------------------------------------------- */
  let snackbarTimer = 0;
  let snackbarFocus = false;
  let lastSnackbarMessage = '';
  let copyReturnFocus = null;

  function hideSnackbar() {
    const snackbar = $('#snackbar');
    if (!snackbar) return;
    window.clearTimeout(snackbarTimer);
    snackbar.hidden = true;
    snackbarFocus = false;
  }

  function scheduleSnackbarHide() {
    window.clearTimeout(snackbarTimer);
    if (snackbarFocus) return;
    snackbarTimer = window.setTimeout(hideSnackbar, 4200);
  }

  function showSnackbar(message) {
    const snackbar = $('#snackbar');
    const text = $('#snackbar-text');
    if (!snackbar || !text) return;
    lastSnackbarMessage = message;
    snackbar.hidden = false;
    requestAnimationFrame(() => {
      text.textContent = message;
    });
    scheduleSnackbarHide();
  }

  function initSnackbar() {
    const snackbar = $('#snackbar');
    const action = $('#snackbar-action');
    if (!snackbar || !action) return;
    action.addEventListener('click', () => {
      hideSnackbar();
      if (copyReturnFocus) copyReturnFocus.focus();
    });
    snackbar.addEventListener('focusin', () => {
      snackbarFocus = true;
      window.clearTimeout(snackbarTimer);
    });
    snackbar.addEventListener('focusout', () => {
      snackbarFocus = false;
      scheduleSnackbarHide();
    });
    snackbar.addEventListener('pointerenter', () => {
      window.clearTimeout(snackbarTimer);
    });
    snackbar.addEventListener('pointerleave', scheduleSnackbarHide);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      try {
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.cssText = 'position:fixed;top:0;left:-9999px;opacity:0;';
        document.body.append(area);
        area.select();
        const copied = document.execCommand('copy');
        area.remove();
        return copied;
      } catch {
        return false;
      }
    }
  }

  function flashCopyIcon(button, ok) {
    const icon = button.querySelector('[data-copy-icon]');
    if (!icon) return;
    const original = icon.dataset.originalIcon || icon.textContent;
    icon.dataset.originalIcon = original;
    icon.textContent = ok ? 'check_circle' : 'error';
    icon.style.color = ok ? 'var(--md-sys-color-tertiary)' : 'var(--md-sys-color-error)';
    window.clearTimeout(icon._restoreTimer);
    icon._restoreTimer = window.setTimeout(() => {
      icon.textContent = original;
      icon.style.color = '';
    }, 1800);
  }

  function initCopyables() {
    $$('[data-copy]').forEach((button) => {
      button.addEventListener('click', async () => {
        copyReturnFocus = button;
        const value = button.getAttribute('data-copy');
        if (!value) return;
        const ok = await copyText(value);
        flashCopyIcon(button, ok);
        if (ok) haptic(12);
        showSnackbar(ok ? 'Скопировано' : 'Не удалось скопировать');
      });
    });
  }

  /* Ripple ----------------------------------------------------------------- */
  function initRipple() {
    document.addEventListener('pointerdown', (event) => {
      if (reducedMotion() || event.button !== 0) return;
      const target = event.target.closest('.m3-interactive');
      if (!target) return;
      const rect = target.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 1.7;
      const ripple = document.createElement('span');
      ripple.className = 'ripple';
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${event.clientY - rect.top - size / 2}px`;
      target.append(ripple);
      ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
    });
  }

  /* Scheduling ------------------------------------------------------------- */
  function afterLoad(callback, delay = 800) {
    const run = () => window.setTimeout(callback, delay);
    if (document.readyState === 'complete') run();
    else window.addEventListener('load', run, { once: true });
  }

  function initVisibility() {
    document.addEventListener('visibilitychange', () => {
      document.body.classList.toggle('motion-paused', document.hidden);
      if (document.hidden) {
        stopClock();
        return;
      }
      startClock();
      renderYuna();
    });
    if ('IntersectionObserver' in window) {
      const nowCard = $('.now-card');
      if (nowCard) {
        const observer = new IntersectionObserver(
          ([entry]) => {
            trackVisible = entry.isIntersecting;
          },
          { threshold: 0.1 }
        );
        observer.observe(nowCard);
      }
    }
  }

  function init() {
    initTheme();
    initTopBar();
    initAppMenu();
    initMoreMenu();
    initMoreSheet();
    initNavigation();
    initMobileNavAutoHide();
    initReveal();
    initStatCounters();
    initWorkCarousels();
    initTabs();
    initHeroCat();
    initAvatarBoop();
    initQuotes();
    initSnackbar();
    initWallets();
    initCopyables();
    initHaptics();
    initRipple();
    initVisibility();
    startClock();
    renderYuna();
    window.setInterval(renderYuna, 3600000);

    afterLoad(() => {
      initStatsFm();
      initGithub();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
