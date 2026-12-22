<div align="center">

<p>
  <b>English</b> · <a href="README.ru.md">Русский</a>
</p>

<h1>falkorq.moe</h1>

Personal site of Yui Titov (Falkorq) built on Material 3 Expressive with static HTML, CSS tokens, and vanilla JavaScript.
No frontend frameworks, hydration, or runtime dependencies.

[![Live](https://img.shields.io/badge/live-falkorq.moe-315E97?style=flat-square)](https://falkorq.moe/)
[![Design](https://img.shields.io/badge/Material_3-Expressive-5B7EC2?style=flat-square)](#material-3-expressive)
[![Lighthouse](https://img.shields.io/badge/Lighthouse-98--100-2ea44f?style=flat-square)](#performance)
[![Playwright](https://img.shields.io/badge/Playwright-166_passed-2ea44f?style=flat-square)](#tests)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/desktop-dark.jpg" />
  <img src="docs/screenshots/desktop-light.jpg" alt="falkorq.moe desktop preview" width="820" />
</picture>

</div>

## Sections

| Section | Content |
|---|---|
| **Hero** | Avatar, `meow.` sticker, interactive cat, `yui / falkorq.`, quick facts, two buttons and four quick links |
| **About** | Bio, arched portrait, three cards, counters |
| **Yuna** | Days together counter, photo, note (custom `love` role) |
| **Work** | Five projects in two groups plus art |
| **Signals** | `stats.fm`, digital and analog Moscow clocks, status, GitHub language stats and a quote |
| **Setup** | Three tabs: workstation, phones, dev stack |
| **Contact** | Telegram, socials, email, anime profiles |
| **Support** | Network picker with six crypto addresses in one card plus two invoices |

## Material 3 Expressive

- **Color:** M3 roles generated via Material Color Utilities (`expressive` scheme, ColorSpec 2025, seed `#315E97`, standard contrast). Light theme uses ice-blue and mint; dark theme uses deep navy. Custom `love` role (seed `#C25E83`) is used only in the Yuna block and hearts.
- **Typography:** 15 M3 type roles with emphasized variants. Self-hosted `Roboto Flex` (Cyrillic + Latin) for UI text and `JetBrains Mono` for wallet addresses.
- **Shape:** `4/8/12/16/20/28/32/48/full` corner scale, Cookie 9-sided squiggle avatar, Arch portrait frame, Flower/Sunny/Clover accents, spring radius morph on press.
- **Motion:** spatial and effects springs via CSS `linear()` with cubic-bezier fallback, strictly `transform` and `opacity`.
- **Accessibility:** `3px` focus rings, `>=48px` touch targets, `safe-area`, keyboard nav, `aria-current`, `prefers-reduced-motion`.
- **Theme:** light default, stored in `localStorage`, switched with View Transition circular reveal and fallback.

## Mobile dynamics

On mobile, the bottom navigation bar hides on downward scroll and returns on upward scroll. Project decks, setup tabs, and quotes support touch swiping; wallet addresses copy on long-press; counters animate on scroll into view; short haptics confirm taps and copies. Details: [docs/MOBILE-DYNAMICS-2026-11-30.md](docs/MOBILE-DYNAMICS-2026-11-30.md).

## Performance

Lighthouse 13.6, mobile preset, local Brotli server (`npm run serve:gzip`):

| Metric | Value |
|---|---|
| Performance | **98-100** |
| Accessibility | **100** |
| Best Practices | **100** |
| SEO | **100** |
| LCP | **0.8-1.0 s** |
| TBT | **70-160 ms** |
| CLS | **0** |
| Transfer | **~257-327 KiB** (Brotli) |

`index.html` loads one concatenated CSS sheet (`css/site.css`) and one deferred script (`js/main.js`). Fonts and Material Symbols subsets are hosted locally.

## Local preview

```bash
python -m http.server 8765
# http://localhost:8765/
```

Rebuild `css/site.css` after editing source files in `css/`:

```bash
npm run build:css
```

Serve with Brotli/gzip compression:

```bash
npm run serve:gzip
# http://127.0.0.1:8767/
```

When deploying updated assets, bump the `?v=...` query string in `index.html`.

## Tests

```bash
npm install
npx playwright install chromium webkit firefox
npm test
npm run validate:html
```

Playwright runs 166 tests (including `@axe-core/playwright`) across `mobile`, `desktop`, `compat-webkit`, and `compat-firefox` with offline mocks for `stats.fm`, GitHub, and `data/github.json`.

## GitHub language stats

The GitHub card reads `data/github.json` and falls back to the public GitHub API if missing. To include private-repo byte counts without exposing repository names or code, add a read-only fine-grained token (`Metadata`, `Contents`) as `GH_LANGUAGES_TOKEN` in Actions secrets and run [`.github/workflows/github-languages.yml`](.github/workflows/github-languages.yml) (or `npm run data:github` locally).

## Docs

- [Material 3 Expressive design notes](docs/EXPRESSIVE-2026-11-27.md)
- [Mobile dynamics](docs/MOBILE-DYNAMICS-2026-11-30.md)
- [Development and icon subsetting](docs/DEVELOPMENT.md)
- [Verification (mobile dynamics)](docs/VERIFICATION-2026-11-30.md)
- [Baseline verification](docs/VERIFICATION.md)

---

Also see [nyaaa.moe](https://nyaaa.moe/).
