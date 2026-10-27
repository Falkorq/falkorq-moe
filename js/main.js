const THEME_KEY = 'falkorq-theme';
/* Mirrors --md-sys-color-surface in css/tokens.css for the browser UI. */
const THEME_META_COLORS = {
  light: '#f8f9ff',
  dark: '#111318'
};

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

function init() {
  initTheme();
  initTopAppBar();
  initAppMenu();
}

document.addEventListener('DOMContentLoaded', init);
