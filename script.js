/* ==========================================================================
   FALKORQ.MOE - GOOGLE MATERIAL DESIGN 3 ENGINE
   Strict implementation of Google Material 3 (Material You) guidelines:
   - Dynamic Theme Engine (Light / Dark mode toggle with persistent state)
   - Genuine M3 Ink Ripple & State Layer effect
   - Top App Bar scroll elevation & responsive navigation tracking
   - Floating Action Button (FAB) controller
   - M3 Snackbar notification system
   - Real-time Moscow clock
   - stats.fm recent track live feed & local caching
   - Yuna day counter calculation
   - Quote rotation & clipboard copying
   ========================================================================== */

const SITE_CONFIG = {
  baseTitle: "falkor",
  hiddenTitle: "come back.",
  moscowTimeZone: "Europe/Moscow",
  yunaSince: "2025-06-01T00:00:00+03:00",
  statsFm: {
    username: "falkorq",
    profileUrl: "https://stats.fm/user/falkorq",
    pollMs: 300000,
  },
  currently: {
    watching: "Serial Experiments Lain",
    reading: "Independent translation work",
    listening: "Loading recent track...",
  },
  quotes: [
    { text: "No matter where you go, everyone's connected.", source: "Serial Experiments Lain" },
    { text: "The universe has a beginning, but no end.", source: "Steins;Gate" },
    { text: "Humans are so interesting.", source: "Death Note" },
    { text: "Present day. Present time.", source: "Serial Experiments Lain" },
  ],
};

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* --------------------------------------------------------------------------
   1. DYNAMIC THEME ENGINE (MATERIAL YOU)
   -------------------------------------------------------------------------- */
const THEME_STORAGE_KEY = "falkorq-m3-theme";

function getInitialTheme() {
  const saved = localStorage.getItem(THEME_STORAGE_KEY);
  if (saved === "light" || saved === "dark") return saved;
  // Default to dark theme for Falkorq space
  return "dark";
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) {
    themeMeta.setAttribute("content", theme === "dark" ? "#0f141a" : "#f8f9ff");
  }
  const themeToggleIcon = document.getElementById("theme-toggle-icon");
  if (themeToggleIcon) {
    themeToggleIcon.textContent = theme === "dark" ? "light_mode" : "dark_mode";
  }
}

function setupThemeEngine() {
  const currentTheme = getInitialTheme();
  applyTheme(currentTheme);

  const toggleBtn = document.getElementById("theme-toggle-btn");
  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const active = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(active);
      localStorage.setItem(THEME_STORAGE_KEY, active);
      showSnackbar(`Switched to ${active} mode`);
    });
  }
}

/* --------------------------------------------------------------------------
   2. GENUINE M3 INK RIPPLE EFFECT
   -------------------------------------------------------------------------- */
function createM3Ripple(event, element) {
  if (prefersReducedMotion) return;

  const rect = element.getBoundingClientRect();
  const diameter = Math.max(rect.width, rect.height);
  const radius = diameter / 2;

  const ripple = document.createElement("span");
  ripple.className = "m3-ripple-wave";

  const clientX = event.clientX || (event.touches && event.touches[0]?.clientX) || (rect.left + rect.width / 2);
  const clientY = event.clientY || (event.touches && event.touches[0]?.clientY) || (rect.top + rect.height / 2);

  ripple.style.width = ripple.style.height = `${diameter}px`;
  ripple.style.left = `${clientX - rect.left - radius}px`;
  ripple.style.top = `${clientY - rect.top - radius}px`;

  // Remove previous ripples
  const existing = element.querySelector(".m3-ripple-wave");
  if (existing) existing.remove();

  element.appendChild(ripple);

  ripple.addEventListener("animationend", () => {
    ripple.remove();
  }, { once: true });
}

function setupRippleEffects() {
  const rippleSelectors = [
    ".m3-btn",
    ".m3-icon-btn",
    ".m3-chip.m3-interactive",
    ".m3-card.m3-interactive",
    ".m3-list-item.m3-interactive",
    ".m3-nav-tab",
    ".m3-bottom-nav-item",
    ".wallet-copy-card",
    ".m3-fab",
    ".copyable"
  ];

  document.querySelectorAll(rippleSelectors.join(", ")).forEach((el) => {
    el.classList.add("m3-interactive");
    el.addEventListener("pointerdown", (e) => {
      // Don't ripple if clicking a button inside a card
      if (e.target !== el && e.target.closest("button, a") && e.target.closest("button, a") !== el) {
        return;
      }
      createM3Ripple(e, el);
    });
  });
}

/* --------------------------------------------------------------------------
   3. TOP APP BAR SCROLL ELEVATION & NAVIGATION
   -------------------------------------------------------------------------- */
function setupTopAppBar() {
  const appBar = document.getElementById("top-app-bar");
  const fab = document.getElementById("back-to-top-fab");

  const onScroll = () => {
    const scrolled = window.scrollY > 20;
    if (appBar) appBar.classList.toggle("scrolled", scrolled);
    if (fab) fab.classList.toggle("is-hidden", window.scrollY < 300);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (fab) {
    fab.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }
}

function scrollToTarget(id) {
  const target = document.getElementById(id);
  if (!target) return;
  target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
  history.replaceState(null, "", `#${id}`);
}

function setupNavigation() {
  // All elements with data-scroll
  document.querySelectorAll("[data-scroll]").forEach((trigger) => {
    const targetId = trigger.getAttribute("data-scroll");
    trigger.addEventListener("click", (e) => {
      e.preventDefault();
      scrollToTarget(targetId);
    });
  });

  // Track active section for top tabs & bottom nav
  const sections = [...document.querySelectorAll("[data-nav]")];
  const topTabs = [...document.querySelectorAll(".m3-nav-tab[data-scroll]")];
  const bottomNavItems = [...document.querySelectorAll(".m3-bottom-nav-item[data-scroll]")];

  let ticking = false;
  const updateActiveSection = () => {
    ticking = false;
    const viewportMiddle = window.innerHeight / 2.5;
    let activeNav = "hero";
    let closestDist = Number.POSITIVE_INFINITY;

    for (const section of sections) {
      const rect = section.getBoundingClientRect();
      if (rect.top <= viewportMiddle && rect.bottom >= viewportMiddle) {
        activeNav = section.getAttribute("data-nav") || activeNav;
        break;
      }
      const dist = Math.abs(rect.top - viewportMiddle);
      if (dist < closestDist) {
        closestDist = dist;
        activeNav = section.getAttribute("data-nav") || activeNav;
      }
    }

    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 20) {
      activeNav = sections[sections.length - 1]?.getAttribute("data-nav") || activeNav;
    }

    topTabs.forEach((tab) => {
      const match = tab.getAttribute("data-scroll") === activeNav;
      tab.classList.toggle("active", match);
    });

    bottomNavItems.forEach((item) => {
      const match = item.getAttribute("data-scroll") === activeNav;
      item.classList.toggle("active", match);
    });
  };

  window.addEventListener("scroll", () => {
    if (!ticking) {
      window.requestAnimationFrame(updateActiveSection);
      ticking = true;
    }
  }, { passive: true });

  updateActiveSection();
}

/* --------------------------------------------------------------------------
   4. M3 SNACKBAR NOTIFICATIONS
   -------------------------------------------------------------------------- */
let snackbarTimer;

function showSnackbar(message, actionText = "DISMISS", actionCallback = null) {
  const snackbar = document.getElementById("m3-snackbar");
  const msgEl = document.getElementById("m3-snackbar-text");
  const actionBtn = document.getElementById("m3-snackbar-action");

  if (!snackbar || !msgEl) return;

  clearTimeout(snackbarTimer);
  msgEl.textContent = message;

  if (actionBtn) {
    actionBtn.textContent = actionText;
    actionBtn.onclick = () => {
      snackbar.classList.remove("is-visible");
      if (actionCallback) actionCallback();
    };
  }

  snackbar.classList.add("is-visible");
  snackbarTimer = setTimeout(() => {
    snackbar.classList.remove("is-visible");
  }, 4000);
}

/* --------------------------------------------------------------------------
   5. CLIPBOARD COPY ENGINE
   -------------------------------------------------------------------------- */
function copyToClipboard(text, successCallback) {
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text)
      .then(() => successCallback(true))
      .catch(() => fallbackCopy(text, successCallback));
  } else {
    fallbackCopy(text, successCallback);
  }
}

function fallbackCopy(text, callback) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try {
    const ok = document.execCommand("copy");
    callback(ok);
  } catch {
    callback(false);
  }
  ta.remove();
}

function setupCopyables() {
  document.querySelectorAll("[data-copy]").forEach((el) => {
    el.addEventListener("click", () => {
      const value = el.getAttribute("data-copy");
      if (!value) return;

      copyToClipboard(value, (ok) => {
        if (ok) {
          el.classList.add("copied");
          const icon = el.querySelector(".wallet-action-icon, .card-action-icon");
          if (icon) icon.textContent = "check_circle";

          showSnackbar(`Copied: ${value.length > 28 ? value.slice(0, 14) + '...' + value.slice(-10) : value}`);

          setTimeout(() => {
            el.classList.remove("copied");
            if (icon) icon.textContent = "content_copy";
          }, 2000);
        } else {
          showSnackbar("Failed to copy to clipboard.");
        }
      });
    });
  });
}

/* --------------------------------------------------------------------------
   6. CLICKABLE CARDS (data-link)
   -------------------------------------------------------------------------- */
function setupLinkCards() {
  document.querySelectorAll(".clickable-card[data-link]").forEach((card) => {
    const url = card.getAttribute("data-link");
    const open = () => window.open(url, "_blank", "noopener,noreferrer");

    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "link");
    card.addEventListener("click", (e) => {
      // Don't open if clicked on a copy button or another link inside
      if (e.target.closest("[data-copy]") || (e.target.tagName === "A" && e.target !== card)) return;
      open();
    });

    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open();
      }
    });
  });
}

/* --------------------------------------------------------------------------
   7. STATS.FM LIVE RECENT TRACK
   -------------------------------------------------------------------------- */
const RECENT_TRACK_CACHE_KEY = "falkorq-recent-track-v1";

const npElements = {
  track: document.getElementById("now-playing-track"),
  artist: document.getElementById("now-playing-artist"),
  source: document.getElementById("now-playing-source"),
  link: document.getElementById("now-playing-link"),
  cover: document.getElementById("now-playing-cover"),
  coverFallback: document.getElementById("now-playing-cover-fallback"),
  topChip: document.getElementById("np-track-name"),
  currentListening: document.getElementById("current-listening"),
};

function formatTimeAgo(timeStr) {
  const date = new Date(timeStr);
  if (isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function updateNowPlayingUI(track, isCached = false) {
  if (npElements.track) npElements.track.textContent = track.title;
  if (npElements.artist) npElements.artist.textContent = track.artist;
  if (npElements.currentListening) npElements.currentListening.textContent = `${track.artist} · ${track.title}`;

  const timeLabel = formatTimeAgo(track.endTime);
  if (npElements.source) {
    npElements.source.textContent = `${isCached ? "Cached from stats.fm" : "stats.fm feed"}${timeLabel ? ` · ${timeLabel}` : ""}`;
  }

  if (npElements.link) npElements.link.href = track.url;
  if (npElements.topChip) {
    npElements.topChip.textContent = `${track.title}`;
    npElements.topChip.title = `Now Playing: ${track.artist} - ${track.title}`;
    npElements.topChip.setAttribute("data-link", track.url);
  }

  if (track.image && npElements.cover) {
    npElements.cover.src = track.image;
    npElements.cover.hidden = false;
    if (npElements.coverFallback) npElements.coverFallback.hidden = true;
  } else if (npElements.cover) {
    npElements.cover.hidden = true;
    if (npElements.coverFallback) npElements.coverFallback.hidden = false;
  }
}

function updateNowPlayingFallback() {
  if (npElements.track) npElements.track.textContent = "Offline / Listening";
  if (npElements.artist) npElements.artist.textContent = "Check stats.fm profile";
  if (npElements.source) npElements.source.textContent = "Live feed unavailable";
  if (npElements.link) npElements.link.href = SITE_CONFIG.statsFm.profileUrl;
  if (npElements.topChip) npElements.topChip.textContent = "recent track";
  if (npElements.currentListening) npElements.currentListening.textContent = "Listening data unavailable";
  if (npElements.cover) npElements.cover.hidden = true;
  if (npElements.coverFallback) npElements.coverFallback.hidden = false;
}

async function fetchNowPlaying() {
  try {
    const { username, profileUrl } = SITE_CONFIG.statsFm;
    const url = `https://api.stats.fm/api/v1/users/${encodeURIComponent(username)}/streams/recent`;
    const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(10000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();
    const item = data?.items?.[0];
    const title = item?.track?.name;
    const artist = item?.track?.artists?.map((a) => a.name).filter(Boolean).join(", ");
    if (!title || !artist) throw new Error("No recent track found");

    const spotifyId = item.track.externalIds?.spotify?.find((id) => /^[a-zA-Z0-9]{22}$/.test(id));
    const track = {
      title,
      artist,
      image: item.track.albums?.[0]?.image || "",
      url: spotifyId ? `https://open.spotify.com/track/${spotifyId}` : profileUrl,
      endTime: item.endTime || "",
    };

    updateNowPlayingUI(track);
    try {
      localStorage.setItem(RECENT_TRACK_CACHE_KEY, JSON.stringify(track));
    } catch {}
  } catch (err) {
    try {
      const cached = JSON.parse(localStorage.getItem(RECENT_TRACK_CACHE_KEY));
      if (cached?.title && cached?.artist) {
        updateNowPlayingUI(cached, true);
        return;
      }
    } catch {}
    updateNowPlayingFallback();
  }
}

function setupNowPlaying() {
  try {
    const cached = JSON.parse(localStorage.getItem(RECENT_TRACK_CACHE_KEY));
    if (cached) updateNowPlayingUI(cached, true);
  } catch {}

  fetchNowPlaying();
  setInterval(fetchNowPlaying, SITE_CONFIG.statsFm.pollMs);

  if (npElements.topChip) {
    npElements.topChip.addEventListener("click", () => {
      const link = npElements.topChip.getAttribute("data-link") || SITE_CONFIG.statsFm.profileUrl;
      window.open(link, "_blank", "noopener,noreferrer");
    });
  }
}

/* --------------------------------------------------------------------------
   8. REAL-TIME MOSCOW CLOCK
   -------------------------------------------------------------------------- */
function setupMoscowClock() {
  const clockEl = document.getElementById("nav-clock");
  if (!clockEl) return;

  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: SITE_CONFIG.moscowTimeZone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  const render = () => {
    clockEl.textContent = `MOW ${formatter.format(new Date())}`;
  };

  render();
  setInterval(render, 1000);
}

/* --------------------------------------------------------------------------
   9. YUNA DAY COUNTER & CURRENTLY SECTION
   -------------------------------------------------------------------------- */
function updateYunaCounter() {
  const counterEl = document.getElementById("yuna-days");
  if (!counterEl) return;

  const since = new Date(SITE_CONFIG.yunaSince);
  const diffDays = Math.max(0, Math.floor((Date.now() - since.getTime()) / (1000 * 60 * 60 * 24)));
  counterEl.textContent = String(diffDays).padStart(3, "0");
}

function populateCurrentlyHUD() {
  const watching = document.getElementById("current-watching");
  const reading = document.getElementById("current-reading");
  const listening = document.getElementById("current-listening");

  if (watching) watching.textContent = SITE_CONFIG.currently.watching;
  if (reading) reading.textContent = SITE_CONFIG.currently.reading;
  if (listening) listening.textContent = SITE_CONFIG.currently.listening;
}

/* --------------------------------------------------------------------------
   10. QUOTE ROTATION
   -------------------------------------------------------------------------- */
function setupQuotes() {
  const quoteText = document.getElementById("quote-text");
  const quoteSource = document.getElementById("quote-source");
  const footerText = document.getElementById("footer-quote-text");
  const footerSource = document.getElementById("footer-quote-source");

  const { quotes } = SITE_CONFIG;
  let index = 0;

  const apply = () => {
    const q = quotes[index];
    if (quoteText) quoteText.textContent = `"${q.text}"`;
    if (quoteSource) quoteSource.textContent = q.source;
    index = (index + 1) % quotes.length;
  };

  apply();
  setInterval(apply, 9000);

  if (footerText && footerSource) {
    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
    footerText.textContent = `"${randomQuote.text}"`;
    footerSource.textContent = randomQuote.source;
  }
}

/* --------------------------------------------------------------------------
   11. AMBIENT COSMOS BACKGROUND (CANVAS)
   -------------------------------------------------------------------------- */
function setupCosmosCanvas() {
  const canvas = document.getElementById("cosmos-bg");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let stars = [];
  let w = 0, h = 0;

  const resize = () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    const count = Math.min(100, Math.floor((w * h) / 18000));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.5 + Math.random() * 1.0,
      alpha: 0.15 + Math.random() * 0.45,
    }));
  };

  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    for (const s of stars) {
      ctx.globalAlpha = s.alpha;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  resize();
  draw();
  window.addEventListener("resize", () => {
    resize();
    draw();
  });
}

/* --------------------------------------------------------------------------
   12. PRELOADER & INTRO REMOVAL
   -------------------------------------------------------------------------- */
function setupPreloader() {
  const preloader = document.getElementById("preloader");
  const finish = () => {
    if (preloader) {
      preloader.classList.add("fade");
      setTimeout(() => {
        preloader.style.display = "none";
        document.body.classList.remove("intro");
      }, 500);
    } else {
      document.body.classList.remove("intro");
    }
  };

  if (document.readyState === "complete") {
    finish();
  } else {
    window.addEventListener("load", finish, { once: true });
    // Failsafe in case load takes too long
    setTimeout(finish, 2500);
  }
}

function updateTitleOnVisibility() {
  document.addEventListener("visibilitychange", () => {
    document.title = document.hidden ? SITE_CONFIG.hiddenTitle : SITE_CONFIG.baseTitle;
    if (document.visibilityState === "visible") {
      updateYunaCounter();
    }
  });
}

/* --------------------------------------------------------------------------
   INITIALIZATION
   -------------------------------------------------------------------------- */
function init() {
  setupPreloader();
  setupThemeEngine();
  setupCosmosCanvas();
  setupRippleEffects();
  setupTopAppBar();
  setupNavigation();
  setupCopyables();
  setupLinkCards();
  setupNowPlaying();
  setupMoscowClock();
  updateYunaCounter();
  populateCurrentlyHUD();
  setupQuotes();
  updateTitleOnVisibility();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
