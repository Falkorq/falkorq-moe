<div align="center">

<p>
  <b>English</b> · <a href="README.ru.md">Русский</a>
</p>

<h1>falkorq.moe</h1>

**Material 3 Expressive personal site — zero frameworks, zero runtime dependencies.**

Single-page profile and portfolio for Yui Titov (Falkorq): communities, manga
translation, code, live signals, and support. Static HTML, generated M3 tokens,
and vanilla JavaScript — no framework, no hydration, no external CDN fonts.

[![Live](https://img.shields.io/badge/live-falkorq.moe-315E97?style=flat-square)](https://falkorq.moe/)
[![Design](https://img.shields.io/badge/Material_3-Expressive-5B7EC2?style=flat-square)](#material-3-expressive)
[![Stack](https://img.shields.io/badge/stack-HTML%20·%20CSS%20·%20JS-2CA5E0?style=flat-square)](#project-layout)
[![Lighthouse](https://img.shields.io/badge/Lighthouse-98--100-2ea44f?style=flat-square)](#performance)
[![Playwright](https://img.shields.io/badge/Playwright-158_passed-2ea44f?style=flat-square)](#tests)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/desktop-dark.jpg" />
  <img src="docs/screenshots/desktop-light.jpg" alt="falkorq.moe — Material 3 Expressive personal site" width="820" />
</picture>

<sub>Real desktop capture · adapts to light and dark GitHub themes · <a href="https://falkorq.moe/">falkorq.moe</a></sub>

</div>

> [!NOTE]
> `falkorq.moe` ships with zero runtime dependencies and no frontend bundler:
> `index.html` loads one concatenated stylesheet (`css/site.css`) and one
> deferred vanilla script (`js/main.js`). Local assets and fonts are self-hosted.

## Contents

- [What's on the page](#whats-on-the-page)
- [Material 3 Expressive](#material-3-expressive)
- [Mobile dynamics](#mobile-dynamics)
- [Performance](#performance)
- [Quick start](#quick-start)
- [Tests](#tests)
- [GitHub language stats](#github-language-stats)
- [Project layout](#project-layout)
- [Docs](#docs)

## What's on the page

| Section | What it shows |
|---|---|
| **Hero** | Banner-inspired profile: 9-sided squiggle avatar, `"meow."`, `yui / falkorq.`, quick facts, primary CTAs, and 4 quick links |
| **About** | Bio, arched portrait, 3 highlight cards, and live counters |
| **Yuna** | Shared days counter, photo, and note (accented with custom `love` role) |
| **Work** | Five curated projects across two groups plus artwork showcase |
| **Signals** | Live `stats.fm` listening, Moscow clock, statuses, real GitHub language bytes, and rotating quote |
| **Setup** | Three interactive tabs: workstation, phones, and dev stack |
| **Contact** | Telegram, socials, email, and anime profiles |
| **Support** | Compact network picker: six crypto addresses in one card + two direct invoices |

## Material 3 Expressive

- **Color:** Generated M3 roles via Material Color Utilities (`expressive`
  scheme, ColorSpec 2025, seed `#315E97`, standard contrast). Light theme builds
  on ice-blue and mint; dark theme shifts to deep navy. A custom `love` role
  (seed `#C25E83`) is reserved exclusively for the Yuna block and heart accents.
- **Typography:** All 15 M3 type roles with emphasized variants — self-hosted
  `Roboto Flex` (full Cyrillic support) for UI/editorial copy and `JetBrains Mono`
  for wallet addresses.
- **Shape:** Full `4/8/12/16/20/28/32/48/full` corner scale, 9-sided Cookie
  squiggle avatar from Material Shape Library, Arch portrait frame, and
  Flower/Sunny/Clover motifs with spring-morphing press states.
- **Motion:** Expressive spatial & effects springs implemented with CSS
  `linear()` and `cubic-bezier` fallbacks — strictly `transform` and `opacity`.
- **Components & a11y:** Top app bar, floating nav bar, rail, bottom sheet,
  menus, chips, cards, tabs, snackbar, dialog, ripple, state layers; `3px` focus
  rings, `≥48px` touch targets, `safe-area`, keyboard navigation, `aria-current`,
  and `prefers-reduced-motion`.
- **Theme:** Light by default, persisted in `localStorage`, switched with a View
  Transition circular reveal (graceful fallback where unsupported).

## Mobile dynamics

On mobile viewports, the bottom bar hides on downward scroll and returns on
upward scroll; project decks, setup tabs, and quotes support touch swiping with
live progress; wallet addresses copy on long-press; the hero breathes subtly and
responds to avatar/meow taps; counters animate on intersection; subtle haptics
confirm navigation, tab changes, network picks, and copies. Details in
[docs/MOBILE-DYNAMICS-2026-11-30.md](docs/MOBILE-DYNAMICS-2026-11-30.md).

## Performance

Measured locally with Lighthouse 13.6 (mobile preset, Brotli via
`npm run serve:gzip`):

| Metric | Result |
|---|---|
| Performance | **98–100** |
| Accessibility | **100** |
| Best Practices | **100** |
| SEO | **100** |
| LCP | **0.8–1.0 s** |
| TBT | **70–160 ms** |
| CLS | **0** |
| Transfer size | **~257–327 KiB** (Brotli) |

Achieved via a single CSS sheet + single deferred JS file, font/portrait
preloads, lazy below-the-fold images, `content-visibility: auto`, subset
Material Symbols Rounded icons, and zero third-party runtime dependencies.

## Quick start

```bash
python -m http.server 8765
# Open http://localhost:8765/
```

Rebuild the concatenated production stylesheet after editing files in `css/`:

```bash
npm run build:css
```

Serve locally with Brotli/gzip compression for performance checks:

```bash
npm run serve:gzip
# Open http://127.0.0.1:8767/
```

> [!TIP]
> When deploying updated assets, bump the `?v=...` cache-busting query string on
> `css/site.css` and `js/main.js` in `index.html`.

## Tests

```bash
npm install
npx playwright install chromium webkit firefox
npm test
npm run validate:html
```

Playwright runs **158 E2E & accessibility checks** (`@axe-core/playwright`)
across `mobile` (Pixel 7), `desktop` (1280×800), `compat-webkit`, and
`compat-firefox` with offline mocks for `stats.fm`, GitHub, and
`data/github.json`.

## GitHub language stats

The Signals card reads `data/github.json` (real byte totals across repositories)
and falls back to the public GitHub API when absent. To include private-repo
byte totals without exposing repository names or code:

1. Create a fine-grained token with `Metadata: Read-only` and
   `Contents: Read-only`.
2. Add it to repository Actions secrets as `GH_LANGUAGES_TOKEN`.
3. Run the daily workflow [`.github/workflows/github-languages.yml`](.github/workflows/github-languages.yml)
   (or refresh locally via `npm run data:github`).

Only language names, byte counts, percentages, and colors are written to
`data/github.json`.

## Project layout

```text
index.html                     # Markup, Open Graph, JSON-LD, preloads, theme bootstrap
css/
  fonts.css · tokens.css       # @font-face + generated M3 Expressive tokens
  base.css · components.css    # Reset, layout, M3 component primitives
  sections.css · site.css      # Page sections + concatenated production sheet
js/main.js                     # Theme, nav, gestures, scrollspy, signals, haptics
assets/                        # WebP/JPG media, OG card, self-hosted fonts & icons
data/github.json               # Aggregated GitHub language byte counts
scripts/                       # Token generator, CSS bundler, GitHub fetcher, screenshots
tests/                         # Playwright + axe suite (mobile, desktop, WebKit, Firefox)
docs/                          # Design notes, verification reports & screenshots
```

## Docs

- [Material 3 Expressive design notes](docs/EXPRESSIVE-2026-11-27.md)
- [Mobile dynamics & gestures](docs/MOBILE-DYNAMICS-2026-11-30.md)
- [Development & icon subsetting](docs/DEVELOPMENT.md)
- [Verification report (mobile dynamics)](docs/VERIFICATION-2026-11-30.md)
- [Baseline verification report](docs/VERIFICATION.md)

---

Also see [nyaaa.moe](https://nyaaa.moe/) — catgirl quizzes, translator, and the
La Soleil night cafe.
