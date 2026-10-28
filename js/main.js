const THEME_KEY = 'falkorq-theme';
/* Mirrors --md-sys-color-surface in css/tokens.css for the browser UI. */
const THEME_META_COLORS = {
  light: '#f8f9ff',
  dark: '#111318'
};

function activateMenuItemWithSpace(event) {
  if (event.key !== ' ' && event.key !== 'Spacebar') return false;

  const item = event.target instanceof Element
    ? event.target.closest('[role="menuitem"]')
    : null;
  if (!item) return false;

  event.preventDefault();
  item.click();
  return true;
}

function getStoredTheme() {
  try {
    return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function applyTheme(theme) {
  const nextTheme = theme === 'dark' ? 'dark' : 'light';
  const root = document.documentElement;
  root.dataset.theme = nextTheme;

  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) {
    themeColor.setAttribute('content', THEME_META_COLORS[nextTheme]);
  }

  const toggle = document.getElementById('theme-toggle');
  if (!toggle) return;

  const icon = toggle.querySelector('.m3-icon');
  if (icon) {
    icon.textContent = nextTheme === 'dark' ? 'light_mode' : 'dark_mode';
  }
  toggle.setAttribute('aria-pressed', String(nextTheme === 'dark'));
}

function initTheme() {
  const toggle = document.getElementById('theme-toggle');
  if (!toggle) return;

  applyTheme(getStoredTheme());

  toggle.addEventListener('click', () => {
    const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    toggle.classList.add('is-switching');
    window.setTimeout(() => toggle.classList.remove('is-switching'), 260);
    applyTheme(nextTheme);
    try {
      localStorage.setItem(THEME_KEY, nextTheme);
    } catch {
      /* Хранилище недоступно: тема живёт до перезагрузки. */
    }
  });
}

function initTopAppBar() {
  const bar = document.getElementById('top-app-bar');
  if (!bar) return;

  function updateScrollState() {
    bar.classList.toggle('is-scrolled', window.scrollY > 0);
  }

  updateScrollState();
  window.addEventListener('scroll', updateScrollState, { passive: true });
}

function initAppMenu() {
  const button = document.getElementById('app-menu-button');
  const menu = document.getElementById('app-menu');
  if (!button || !menu) return;

  const items = Array.from(menu.querySelectorAll('[role="menuitem"]'));

  function setOpen(open) {
    menu.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
  }

  function close({ returnFocus = false } = {}) {
    if (menu.hidden) return;
    setOpen(false);
    if (returnFocus) {
      button.focus();
    }
  }

  function focusItem(index) {
    if (!items.length) return;
    const nextIndex = (index + items.length) % items.length;
    items[nextIndex].focus();
  }

  button.addEventListener('click', () => {
    const willOpen = menu.hidden;
    setOpen(willOpen);
    if (willOpen) {
      focusItem(0);
    }
  });

  items.forEach((item) => {
    item.addEventListener('click', () => {
      close({ returnFocus: true });
    });
  });

  document.addEventListener('click', (event) => {
    if (menu.hidden) return;
    if (menu.contains(event.target) || button.contains(event.target)) return;
    close();
  });

  document.addEventListener('keydown', (event) => {
    if (menu.hidden) return;

    if (activateMenuItemWithSpace(event)) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      close({ returnFocus: true });
      return;
    }

    if (event.key === 'Tab') {
      close();
      button.focus();
      return;
    }

    const currentIndex = items.indexOf(document.activeElement);

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      focusItem(currentIndex < 0 ? 0 : currentIndex + 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      focusItem(currentIndex < 0 ? items.length - 1 : currentIndex - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      focusItem(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      focusItem(items.length - 1);
    }
  });
}

/* Yuna counter -------------------------------------------------------------- */

const YUNA_START = new Date('2025-06-01T00:00:00+03:00').getTime();
const DAY_MS = 86400000;

function yunaDayLabel(days) {
  const lastTwo = days % 100;
  const last = days % 10;

  if (last === 1 && lastTwo !== 11) return 'день вместе';
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return 'дня вместе';
  return 'дней вместе';
}

function updateYunaCounter() {
  const value = document.getElementById('yuna-days');
  if (!value) return;

  const elapsed = Date.now() - YUNA_START;
  const days = Math.max(0, Math.floor(elapsed / DAY_MS));
  value.textContent = String(days);

  const label = document.getElementById('yuna-label');
  if (label) {
    label.textContent = yunaDayLabel(days);
  }
}

function initYunaCounter() {
  if (!document.getElementById('yuna-days')) return;

  updateYunaCounter();
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      updateYunaCounter();
    }
  });
}

/* Signals ------------------------------------------------------------------ */

const MOSCOW_TIME_ZONE = 'Europe/Moscow';
const STATS_FM_PROFILE = 'https://stats.fm/user/falkorq';
const STATS_FM_RECENT_URL = 'https://api.stats.fm/api/v1/users/falkorq/streams/recent';
const RECENT_TRACK_CACHE_KEY = 'falkorq-recent-track-v1';
const STATS_FM_POLL_MS = 300000;
const QUOTE_ROTATION_MS = 9000;

const QUOTES = [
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

function readCachedTrack() {
  try {
    const cached = JSON.parse(localStorage.getItem(RECENT_TRACK_CACHE_KEY));
    if (cached && typeof cached.title === 'string' && typeof cached.artist === 'string') {
      return cached;
    }
  } catch {
    /* Кэш повреждён или недоступен. */
  }

  return null;
}

function formatMoscowTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  return new Intl.DateTimeFormat('ru-RU', {
    timeZone: MOSCOW_TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
}

function formatMoscowDayKey(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  return new Intl.DateTimeFormat('en-CA', {
    timeZone: MOSCOW_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(date);
}

function formatCachedTrackSource(track) {
  if (!track.fetchedAt) return 'Кэш stats.fm';

  const date = new Date(track.fetchedAt);
  const time = formatMoscowTime(date);
  if (!time) return 'Кэш stats.fm';

  if (formatMoscowDayKey(date) === formatMoscowDayKey(new Date())) {
    return `Кэш от ${time}`;
  }

  const day = new Intl.DateTimeFormat('ru-RU', {
    timeZone: MOSCOW_TIME_ZONE,
    day: '2-digit',
    month: '2-digit'
  }).format(date);
  return `Кэш от ${day}, ${time}`;
}

function formatFreshTrackSource(track) {
  const time = formatMoscowTime(track.fetchedAt);
  return time ? `Обновлено в ${time}` : 'Обновлено';
}

function setNowPlayingCover(image) {
  const cover = document.getElementById('now-playing-cover');
  const fallback = document.getElementById('now-playing-cover-fallback');
  if (!cover || !fallback) return;

  if (image) {
    cover.src = image;
    cover.hidden = false;
    fallback.hidden = true;
  } else {
    cover.hidden = true;
    fallback.hidden = false;
  }
}

function renderNowPlaying(track, { cached = false } = {}) {
  const trackElement = document.getElementById('now-playing-track');
  if (!trackElement) return;

  trackElement.textContent = track.title;

  const artist = document.getElementById('now-playing-artist');
  if (artist) {
    artist.textContent = track.artist;
  }

  const source = document.getElementById('now-playing-source');
  if (source) {
    source.textContent = cached
      ? formatCachedTrackSource(track)
      : formatFreshTrackSource(track);
  }

  const link = document.getElementById('now-playing-link');
  if (link) {
    const isSpotifyTrack = typeof track.url === 'string'
      && track.url.startsWith('https://open.spotify.com/track/');
    link.href = isSpotifyTrack ? track.url : STATS_FM_PROFILE;
    link.textContent = isSpotifyTrack ? 'Открыть трек' : 'Открыть профиль';
  }

  const listening = document.getElementById('current-listening');
  if (listening) {
    listening.textContent = `${track.artist} · ${track.title}`;
  }

  setNowPlayingCover(track.image);
}

function renderNowPlayingFallback() {
  const trackElement = document.getElementById('now-playing-track');
  if (!trackElement) return;

  trackElement.textContent = 'Нет данных';

  const artist = document.getElementById('now-playing-artist');
  if (artist) {
    artist.textContent = 'stats.fm';
  }

  const source = document.getElementById('now-playing-source');
  if (source) {
    source.textContent = 'Трек не загрузился';
  }

  const link = document.getElementById('now-playing-link');
  if (link) {
    link.href = STATS_FM_PROFILE;
    link.textContent = 'Открыть профиль';
  }

  const listening = document.getElementById('current-listening');
  if (listening) {
    listening.textContent = 'Нет данных';
  }

  setNowPlayingCover('');
}

async function fetchRecentTrack() {
  try {
    const response = await fetch(STATS_FM_RECENT_URL, {
      cache: 'no-store',
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) throw new Error(`stats.fm: ${response.status}`);

    const data = await response.json();
    const item = data?.items?.[0];
    const title = item?.track?.name;
    const artist = item?.track?.artists
      ?.map((entry) => entry.name)
      .filter(Boolean)
      .join(', ');

    if (!title || !artist) throw new Error('stats.fm: no recent track');

    const spotifyId = item.track.externalIds?.spotify?.find(
      (id) => /^[a-zA-Z0-9]{22}$/.test(id)
    );
    const track = {
      title,
      artist,
      image: item.track.albums?.[0]?.image || '',
      url: spotifyId ? `https://open.spotify.com/track/${spotifyId}` : STATS_FM_PROFILE,
      fetchedAt: new Date().toISOString()
    };

    renderNowPlaying(track);

    try {
      localStorage.setItem(RECENT_TRACK_CACHE_KEY, JSON.stringify(track));
    } catch {
      /* Кэш недоступен: трек остаётся на экране. */
    }
  } catch {
    const cached = readCachedTrack();
    if (cached) {
      renderNowPlaying(cached, { cached: true });
    } else {
      renderNowPlayingFallback();
    }
  }
}

function initStatsFm() {
  if (!document.getElementById('now-playing-track')) return;

  const cover = document.getElementById('now-playing-cover');
  const fallback = document.getElementById('now-playing-cover-fallback');
  if (cover && fallback) {
    cover.addEventListener('error', () => {
      cover.hidden = true;
      fallback.hidden = false;
    });
  }

  const cached = readCachedTrack();
  if (cached) {
    renderNowPlaying(cached, { cached: true });
  }

  const refresh = () => {
    fetchRecentTrack().catch(() => {
      /* Сбой сети не блокирует страницу. */
    });
  };

  refresh();
  setInterval(refresh, STATS_FM_POLL_MS);
}

function initClock() {
  const clock = document.getElementById('moscow-clock');
  if (!clock) return;

  const formatter = new Intl.DateTimeFormat('ru-RU', {
    timeZone: MOSCOW_TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });

  let timer = null;

  const render = () => {
    clock.textContent = `Москва ${formatter.format(new Date())}`;
  };

  const start = () => {
    if (timer !== null || document.hidden) return;
    render();
    timer = setInterval(render, 1000);
  };

  const stop = () => {
    if (timer === null) return;
    clearInterval(timer);
    timer = null;
  };

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stop();
    } else {
      start();
    }
  });

  start();
}

function initQuotes() {
  const textElement = document.getElementById('quote-text');
  const sourceElement = document.getElementById('quote-source');
  if (!textElement || !sourceElement) return;

  const card = document.getElementById('signals-quote');
  let index = 0;
  let timer = null;

  const apply = () => {
    const quote = QUOTES[index];
    textElement.textContent = quote.text;
    sourceElement.textContent = quote.source;
    index = (index + 1) % QUOTES.length;
  };

  const stop = () => {
    if (timer === null) return;
    clearInterval(timer);
    timer = null;
  };

  const start = () => {
    if (timer !== null || prefersReducedMotion() || document.hidden) return;
    if (card && card.contains(document.activeElement)) return;
    timer = setInterval(apply, QUOTE_ROTATION_MS);
  };

  apply();

  if (prefersReducedMotion()) return;

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stop();
    } else {
      start();
    }
  });

  if (card) {
    card.addEventListener('focusin', stop);
    card.addEventListener('focusout', () => {
      if (!card.contains(document.activeElement)) {
        start();
      }
    });
  }

  start();
}

/* Snackbar, copy, ripple ---------------------------------------------------- */

const SNACKBAR_VISIBLE_MS = 4000;
const COPY_ICON_RESTORE_MS = 2000;
const COPY_ICON = 'content_copy';
const COPIED_ICON = 'check_circle';
const RIPPLE_SELECTOR = [
  '.m3-interactive',
  '.icon-button',
  '.app-menu__item',
  '.nav-bar__item',
  '.nav-rail__item',
  '.more-sheet__item',
  '.more-menu__item',
  '.button',
  '.snackbar__action',
  '[data-copy]'
].join(',');

let snackbarTimer = null;
let snackbarReturnFocus = null;
const copyIconTimers = new WeakMap();

function clearSnackbarTimer() {
  if (snackbarTimer === null) return;
  window.clearTimeout(snackbarTimer);
  snackbarTimer = null;
}

function scheduleSnackbarHide() {
  clearSnackbarTimer();

  const snackbar = document.getElementById('snackbar');
  if (snackbar && snackbar.contains(document.activeElement)) return;

  snackbarTimer = window.setTimeout(() => {
    snackbarTimer = null;
    hideSnackbar();
  }, SNACKBAR_VISIBLE_MS);
}

function hideSnackbar() {
  const snackbar = document.getElementById('snackbar');
  if (!snackbar) return;

  const text = document.getElementById('snackbar-text');
  const focusInside = snackbar.contains(document.activeElement);
  const returnFocus = snackbarReturnFocus;

  clearSnackbarTimer();
  snackbar.classList.remove('is-visible');
  snackbar.hidden = true;
  if (text) {
    text.textContent = '';
  }
  snackbarReturnFocus = null;

  if (focusInside && returnFocus && returnFocus.isConnected) {
    returnFocus.focus({ preventScroll: true });
  }
}

function showSnackbar(message) {
  const snackbar = document.getElementById('snackbar');
  const text = document.getElementById('snackbar-text');
  if (!snackbar || !text) return;

  const wasHidden = snackbar.hidden;
  const activeElement = document.activeElement;
  if (wasHidden || !snackbar.contains(activeElement)) {
    snackbarReturnFocus = activeElement instanceof HTMLElement ? activeElement : null;
  }

  if (wasHidden) {
    /* Сначала показываем live-регион, затем пишем текст: так он объявляется. */
    text.textContent = '';
    snackbar.hidden = false;
    snackbar.classList.remove('is-visible');
    /* Фиксируем стартовое состояние, чтобы сработал переход. */
    void snackbar.offsetWidth;
    snackbar.classList.add('is-visible');
  }

  text.textContent = message;

  const action = document.getElementById('snackbar-action');
  if (action) {
    action.onclick = hideSnackbar;
  }

  scheduleSnackbarHide();
}

function initSnackbar() {
  const snackbar = document.getElementById('snackbar');
  if (!snackbar) return;

  snackbar.addEventListener('focusin', clearSnackbarTimer);
  snackbar.addEventListener('focusout', (event) => {
    if (snackbar.hidden) return;
    if (event.relatedTarget instanceof Node && snackbar.contains(event.relatedTarget)) return;
    scheduleSnackbarHide();
  });
}

async function copyToClipboard(text) {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* Ниже сработает запасной путь через textarea. */
  }

  const area = document.createElement('textarea');
  const activeElement = document.activeElement;
  area.value = text;
  area.setAttribute('readonly', '');
  area.setAttribute('aria-hidden', 'true');
  area.style.position = 'fixed';
  area.style.top = '-9999px';
  area.style.left = '-9999px';
  document.body.append(area);
  area.select();
  area.setSelectionRange(0, area.value.length);

  let copied = false;
  try {
    copied = typeof document.execCommand === 'function' && document.execCommand('copy');
  } catch {
    copied = false;
  }

  area.remove();
  if (activeElement instanceof HTMLElement) {
    activeElement.focus({ preventScroll: true });
  }

  return copied;
}

function initCopyables() {
  document.querySelectorAll('[data-copy]').forEach((tile) => {
    tile.addEventListener('click', async () => {
      const text = tile.getAttribute('data-copy');
      if (!text) return;

      const copied = await copyToClipboard(text);
      showSnackbar(copied ? 'Скопировано' : 'Не удалось скопировать');

      const icon = tile.querySelector('[data-copy-icon]');
      if (!icon) return;

      const previousTimer = copyIconTimers.get(tile);
      if (previousTimer !== undefined) {
        window.clearTimeout(previousTimer);
        copyIconTimers.delete(tile);
      }

      icon.textContent = copied ? COPIED_ICON : COPY_ICON;
      if (!copied) return;

      const timer = window.setTimeout(() => {
        icon.textContent = COPY_ICON;
        copyIconTimers.delete(tile);
      }, COPY_ICON_RESTORE_MS);
      copyIconTimers.set(tile, timer);
    });
  });
}

function initRipple() {
  if (prefersReducedMotion()) return;

  document.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;

    const target = event.target instanceof Element
      ? event.target.closest(RIPPLE_SELECTOR)
      : null;
    if (!target || target.hasAttribute('disabled')) return;

    const rect = target.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const originX = event.clientX - rect.left;
    const originY = event.clientY - rect.top;
    const radius = Math.hypot(
      Math.max(originX, rect.width - originX),
      Math.max(originY, rect.height - originY)
    );

    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    ripple.setAttribute('aria-hidden', 'true');
    ripple.style.width = `${radius * 2}px`;
    ripple.style.height = `${radius * 2}px`;
    ripple.style.left = `${originX - radius}px`;
    ripple.style.top = `${originY - radius}px`;

    target.append(ripple);

    const removeRipple = () => ripple.remove();
    ripple.addEventListener('animationend', removeRipple, { once: true });
    window.setTimeout(removeRipple, 600);
  });
}

/* Navigation ---------------------------------------------------------------- */

const SECONDARY_SECTIONS = new Set(['yuna', 'setup', 'networks', 'support']);
const DESKTOP_NAV_QUERY = '(min-width: 600px)';
const SCROLLSPY_MARGIN = '-40% 0px -55% 0px';
/* Keeps a programmatic scroll from flickering through sections on its way. */
const SCROLLSPY_LOCK_MS = 1200;

let navigation = null;
let scrollspyLockUntil = 0;
let scrollLockY = null;

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function lockBodyScroll() {
  if (scrollLockY !== null) return;

  scrollLockY = window.scrollY;
  document.documentElement.classList.add('is-scroll-locked');
  document.body.classList.add('is-scroll-locked');
  document.body.style.top = `-${scrollLockY}px`;
}

function unlockBodyScroll() {
  if (scrollLockY === null) return;

  const restoreY = scrollLockY;
  scrollLockY = null;
  document.documentElement.classList.remove('is-scroll-locked');
  document.body.classList.remove('is-scroll-locked');
  document.body.style.top = '';
  window.scrollTo({ top: restoreY, left: 0, behavior: 'instant' });
}

function positionMoreMenu() {
  if (!navigation) return;

  const { menu, railMoreButton } = navigation;
  const buttonRect = railMoreButton.getBoundingClientRect();
  const menuRect = menu.getBoundingClientRect();
  const gap = 8;
  const viewportInset = 8;

  let top = buttonRect.top;
  if (top + menuRect.height > window.innerHeight - viewportInset) {
    top = window.innerHeight - menuRect.height - viewportInset;
  }
  top = Math.max(viewportInset, top);

  const left = Math.min(
    buttonRect.right + gap,
    window.innerWidth - menuRect.width - viewportInset
  );

  menu.style.insetBlockStart = `${top}px`;
  menu.style.insetInlineStart = `${Math.max(viewportInset, left)}px`;
}

function openMore() {
  if (!navigation) return;

  const { menu, menuRegion, railMoreButton, sheet, moreButton, sheetClose } = navigation;

  if (window.matchMedia(DESKTOP_NAV_QUERY).matches) {
    if (!menu.hidden) return;
    if (menuRegion) menuRegion.hidden = false;
    menu.hidden = false;
    positionMoreMenu();
    railMoreButton.setAttribute('aria-expanded', 'true');
    const firstItem = menu.querySelector('[role="menuitem"]');
    if (firstItem) firstItem.focus();
    return;
  }

  if (sheet.open) return;
  if (typeof sheet.showModal === 'function') {
    sheet.showModal();
  } else {
    sheet.setAttribute('open', '');
  }
  lockBodyScroll();
  moreButton.setAttribute('aria-expanded', 'true');
  if (sheetClose) sheetClose.focus();
}

function closeMore({ returnFocus = false } = {}) {
  if (!navigation) return;

  const { menu, menuRegion, railMoreButton, sheet, moreButton } = navigation;
  const sheetWasOpen = sheet.open;
  const menuWasOpen = !menu.hidden;
  const trigger = sheetWasOpen ? moreButton : menuWasOpen ? railMoreButton : null;

  if (sheetWasOpen) {
    sheet.close();
    moreButton.setAttribute('aria-expanded', 'false');
    unlockBodyScroll();
  }

  if (menuWasOpen) {
    menu.hidden = true;
    if (menuRegion) menuRegion.hidden = true;
    railMoreButton.setAttribute('aria-expanded', 'false');
  }

  if (returnFocus && trigger) {
    trigger.focus();
  }
}

function setActiveSection(id) {
  if (!navigation) return;

  const activeHref = `#${id}`;
  const links = [
    ...navigation.barLinks,
    ...navigation.railLinks,
    ...navigation.moreLinks
  ];
  links.forEach((link) => {
    if (link.getAttribute('href') === activeHref) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  });

  const isSecondary = SECONDARY_SECTIONS.has(id);
  navigation.moreButton.classList.toggle('is-active', isSecondary);
  navigation.railMoreButton.classList.toggle('is-active', isSecondary);
}

function scrollToSection(id, { updateHistory = false } = {}) {
  const section = document.getElementById(id);
  if (!section) return;

  const heading = section.querySelector('h1, h2, h3, h4, h5, h6');
  const behavior = prefersReducedMotion() ? 'auto' : 'smooth';

  if (updateHistory) {
    history.pushState(null, '', `#${id}`);
  }

  section.classList.add('is-revealed');
  scrollspyLockUntil = performance.now() + SCROLLSPY_LOCK_MS;
  setActiveSection(id);
  section.scrollIntoView({ behavior, block: 'start' });

  if (heading) {
    heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
  }
}

function navigateToSection(id) {
  closeMore();
  scrollToSection(id, { updateHistory: true });
}

function handleSectionLinkClick(event) {
  const link = event.target.closest('a[href^="#"]');
  if (!link) return;
  if (link.classList.contains('skip-link')) return;

  const id = link.getAttribute('href').slice(1);
  if (!id || !document.getElementById(id)) return;

  event.preventDefault();
  navigateToSection(id);
}

function initScrollspy() {
  if (!('IntersectionObserver' in window)) return;

  const sections = Array.from(document.querySelectorAll('main section[data-section]'));
  if (!sections.length) return;

  const observer = new IntersectionObserver((entries) => {
    if (performance.now() < scrollspyLockUntil) return;

    if (window.scrollY <= 0) {
      setActiveSection('home');
      return;
    }

    const atBottom =
      window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
    if (atBottom) {
      setActiveSection('support');
      return;
    }

    entries.forEach((entry) => {
      if (entry.isIntersecting && entry.target.dataset.section) {
        setActiveSection(entry.target.dataset.section);
      }
    });
  }, { rootMargin: SCROLLSPY_MARGIN, threshold: 0 });

  sections.forEach((section) => observer.observe(section));
}

function initNavigation() {
  const bar = document.getElementById('nav-bar');
  const rail = document.getElementById('nav-rail');
  const moreButton = document.getElementById('more-button');
  const railMoreButton = document.getElementById('rail-more-button');
  const sheet = document.getElementById('more-sheet');
  const menu = document.getElementById('more-menu');
  const menuRegion = menu ? menu.closest('.more-menu-region') : null;
  const backToTop = document.getElementById('back-to-top');
  const sheetClose = document.getElementById('more-sheet-close');
  const sheetSurface = sheet ? sheet.querySelector('.more-sheet__surface') : null;
  const scrim = sheet ? sheet.querySelector('.more-sheet__scrim') : null;

  if (!bar || !rail || !moreButton || !railMoreButton || !sheet || !menu) return;

  navigation = {
    bar,
    rail,
    moreButton,
    railMoreButton,
    sheet,
    menu,
    menuRegion,
    sheetClose,
    barLinks: Array.from(bar.querySelectorAll('a[href^="#"]')),
    railLinks: Array.from(rail.querySelectorAll('a[href^="#"]')),
    moreLinks: [
      ...Array.from(sheet.querySelectorAll('a[href^="#"]')),
      ...Array.from(menu.querySelectorAll('[role="menuitem"]'))
    ],
    menuItems: Array.from(menu.querySelectorAll('[role="menuitem"]'))
  };

  document.addEventListener('click', handleSectionLinkClick);

  moreButton.addEventListener('click', () => {
    if (sheet.open) {
      closeMore({ returnFocus: true });
    } else {
      openMore();
    }
  });

  railMoreButton.addEventListener('click', () => {
    if (!menu.hidden) {
      closeMore({ returnFocus: true });
    } else {
      openMore();
    }
  });

  if (sheetClose) {
    sheetClose.addEventListener('click', () => closeMore({ returnFocus: true }));
  }

  sheet.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeMore({ returnFocus: true });
  });

  sheet.addEventListener('close', () => {
    if (sheet.open) return;
    moreButton.setAttribute('aria-expanded', 'false');
    unlockBodyScroll();
  });

  sheet.addEventListener('click', (event) => {
    if (event.target === sheet || event.target === scrim) {
      closeMore({ returnFocus: true });
    }
  });

  let touchStartY = null;
  let touchStartX = null;

  if (sheetSurface) {
    sheetSurface.addEventListener('touchstart', (event) => {
      if (event.touches.length !== 1) return;
      touchStartY = event.touches[0].clientY;
      touchStartX = event.touches[0].clientX;
    }, { passive: true });

    sheetSurface.addEventListener('touchend', (event) => {
      if (touchStartY === null) return;
      const touch = event.changedTouches[0];
      const deltaY = touch.clientY - touchStartY;
      const deltaX = Math.abs(touch.clientX - touchStartX);
      touchStartY = null;
      if (deltaY > 48 && deltaX < 80) {
        closeMore({ returnFocus: true });
      }
    }, { passive: true });
  }

  document.addEventListener('click', (event) => {
    if (menu.hidden) return;
    if (menu.contains(event.target) || railMoreButton.contains(event.target)) return;
    closeMore();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (!menu.hidden) {
        event.preventDefault();
        closeMore({ returnFocus: true });
        return;
      }
      if (sheet.open) {
        event.preventDefault();
        closeMore({ returnFocus: true });
        return;
      }
    }

    if (menu.hidden) return;

    if (activateMenuItemWithSpace(event)) return;

    const items = navigation.menuItems;
    if (!items.length) return;

    const currentIndex = items.indexOf(document.activeElement);

    if (event.key === 'Tab') {
      closeMore({ returnFocus: true });
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      const nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % items.length;
      items[nextIndex].focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      const nextIndex = currentIndex < 0
        ? items.length - 1
        : (currentIndex - 1 + items.length) % items.length;
      items[nextIndex].focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      items[0].focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      items[items.length - 1].focus();
    }
  });

  window.addEventListener('resize', () => {
    if (!menu.hidden) closeMore();
  });

  const desktopQuery = window.matchMedia(DESKTOP_NAV_QUERY);
  const handleBreakpointChange = () => closeMore();
  if (typeof desktopQuery.addEventListener === 'function') {
    desktopQuery.addEventListener('change', handleBreakpointChange);
  } else if (typeof desktopQuery.addListener === 'function') {
    desktopQuery.addListener(handleBreakpointChange);
  }

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      history.replaceState(null, '', '#home');
      scrollspyLockUntil = performance.now() + SCROLLSPY_LOCK_MS;
      setActiveSection('home');
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth'
      });

      const heading = document.getElementById('home-title');
      if (heading) {
        heading.setAttribute('tabindex', '-1');
        heading.focus({ preventScroll: true });
      }
    });
  }

  const initialSection = window.location.hash.slice(1);
  if (initialSection && document.getElementById(initialSection)) {
    setActiveSection(initialSection);
  }

  initScrollspy();
}

function initSectionReveal() {
  if (prefersReducedMotion() || !('IntersectionObserver' in window)) return;

  const sections = Array.from(document.querySelectorAll('main section[data-section]'))
    .filter((section) => section.dataset.section !== 'home');
  if (!sections.length) return;

  document.documentElement.classList.add('has-reveal');
  const reveal = (section) => section.classList.add('is-revealed');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      reveal(entry.target);
      observer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  sections.forEach((section) => observer.observe(section));

  const hashTarget = window.location.hash.slice(1);
  if (hashTarget) {
    const target = document.getElementById(hashTarget);
    if (target && sections.includes(target)) reveal(target);
  }

  window.setTimeout(() => sections.forEach(reveal), 4000);
}

function init() {
  initTheme();
  initTopAppBar();
  initAppMenu();
  initNavigation();
  initSectionReveal();
  initYunaCounter();
  initStatsFm();
  initClock();
  initQuotes();
  initSnackbar();
  initCopyables();
  initRipple();
}

document.addEventListener('DOMContentLoaded', init);
