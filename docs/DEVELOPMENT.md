# Разработка falkorq.moe

## Общее

Одна страница: HTML5, CSS и vanilla JavaScript. Сборки нет, runtime-
зависимостей нет. `package.json` содержит только dev tooling: Playwright,
`html-validate`, `@axe-core/playwright`, `@fontsource-variable/roboto-flex`,
`material-symbols`. Сайт их не загружает.

Node >= 24.8. В этом worktree portable Node лежит в
`.tools/node-v24.22.3-win-x64`; `.tools/` в `.gitignore`.

## Быстрый старт

```sh
python -m http.server 8765
```

Открой http://localhost:8765/. Для Brotli/gzip и замеров:

```sh
npm run serve:gzip
# http://127.0.0.1:8767/
```

После правок в `css/fonts.css`, `css/tokens.css`, `css/base.css`,
`css/components.css` или `css/sections.css`:

```sh
npm run build:css
```

`css/site.css` — единственный stylesheet, который подключает `index.html`.
Он собирается из пяти исходников и коммитится. Не правь `site.css` руками.

## Структура

| Путь | Роль |
| --- | --- |
| `index.html` | Семантика, метаданные, preload, JSON-LD, inline theme bootstrap |
| `css/fonts.css` | `@font-face` Roboto Flex, JetBrains Mono, Material Symbols |
| `css/tokens.css` | Сгенерированные M3-токены |
| `css/base.css` | Reset, документ, контейнер, focus, print |
| `css/components.css` | Общие компоненты |
| `css/sections.css` | Секции, сетки, декоративные формы, reveal |
| `css/site.css` | Сгенерированный бандл |
| `js/main.js` | Вся логика |
| `assets/` | Иллюстрации, аватары, OG, шрифты |
| `scripts/` | Генераторы и dev-серверы |
| `tests/` | Playwright + axe |
| `docs/` | Дизайн, разработка, проверка |

## Токены

`css/tokens.css` генерируется `scripts/generate_theme.py`:

```sh
python -m pip install materialyoucolor
python scripts/generate_theme.py
```

- Seed: `#315E97`, схема `expressive`, ColorSpec 2025, contrast 0.
- Кастомная роль `love`: seed `#C25E83`, SchemeTonalSpot, только для Yuna
  и сердец.
- Скрипт печатает предупреждения, если текстовая пара ниже AA. Сейчас
  предупреждение только для `primary on primary-container`; эта пара не
  используется как текст (используется `on-primary-container`).
- Motion-токены лежат в `scripts/motion-tokens.css` и вставляются в
  `tokens.css`. Источник: AndroidX Compose ExpressiveMotionTokens через
  `@kyralabs/m3e-tokens`, лицензия Apache-2.0. Скрипт
  `scripts/extract_motion_tokens.py` пересобирает partial из пакета в
  `.tools/`, если нужно.

После изменения seed или токенов:

```sh
python scripts/generate_theme.py
npm run build:css
npm test
```

## Motion

Две категории:

- **Spatial** — позиция, размер, поворот, радиус, форма. Может
  перелетать цель. Длительности 420/475/655 ms.
- **Effects** — цвет и прозрачность. Не перелетает. 149/230/326 ms.

Правила проекта:

- интерактивные состояния — transition, не keyframes;
- бесконечные анимации (аватар, декор, сердце Yuna) — только
  `transform`/`opacity`, только при `prefers-reduced-motion: no-preference`;
  на телефоне медленнее, чем на desktop;
- на телефоне нет постоянного paint/layout-а: анимируются только
  composited-свойства;
- hero и about не скрываются на входе: LCP-текст и портрет появляются
  сразу;
- `data-reveal` ниже первого экрана, scroll-driven `view()` для фигур
  заголовков и `scroll()` для декора hero — допустимые scroll-анимации;
- reduced motion: spatial → 0 ms, effects — короткий cross-fade,
  бесконечные и scroll-driven анимации выключены, ripple скрыт, sheet
  закрывается сразу;
- haptics — только `pointer: coarse`, короткий `navigator.vibrate`, не
  единственный отклик и выключен при reduced motion;
- FLIP/scroll-jacking/классический parallax не используются.

## JavaScript

`js/main.js` — IIFE, strict mode. Инициализация после DOMContentLoaded.

| Блок | Поведение |
| --- | --- |
| `initTheme` | `localStorage`, `data-theme`, `theme-color`, icon, View Transition |
| `initTopBar` | sentinel + IntersectionObserver → `is-scrolled` |
| `initMenu` | Верхнее меню и меню боковой панели. Стрелки, Home/End, Escape, закрытие по клику снаружи |
| `initMoreSheet` | Мобильное «Ещё». Диалог закрывается по крестику, фону, Escape или свайпу вниз за ручку и заголовок. Список прокручивается отдельно |
| `initNavigation` | hash, smooth scroll, focus heading, skip link |
| scrollspy | IntersectionObserver; secondary → `is-active` на «Ещё» |
| `initMobileNavAutoHide` | скролл вниз → панель уезжает; вверх/фокус/низ/якорь → возвращается; `inert` |
| `initReveal` | above-fold → `is-visible is-instant`; ниже — observer |
| `initStatCounters` | count-up 5 / 30K+ / 3 при входе полосы в кадр |
| `initWorkCarousels` | прогресс свайп-лент работ на телефоне |
| `initTabs` | ARIA tabs, Arrow/Home/End, spring indicator, свайп панелей |
| `initHeroCat` | Кот следит за курсором внутри первого экрана. По нажатию прищуривается и показывает сердце. При reduced motion меняет выражение без движения |
| `initAvatarBoop` | тап по аватару/«meow.»: squish, сердечки, фразы, haptic, live-region |
| `initHaptics` | короткий отклик на нижнюю панель, вкладки и выбор сети |
| `initQuotes` | cross-fade раз в 9 s, свайп влево/вправо, пауза на focus/hover/hidden/reduced |
| `initWallets` | компактный выбор сети TON/USDT; long-press адреса копирует; адрес, тег и `data-copy` меняются без перезагрузки |
| `initStatsFm` | recent track, cache, 5 min poll, fallback |
| `initGithub` | сначала `data/github.json`, затем публичный API с байтами языков; cache, 1 h poll, fallback |
| `fetch-github-languages.mjs` | GraphQL с `GH_LANGUAGES_TOKEN` (все репо) или публичный REST-агрегат |
| `initCopyables` | clipboard + fallback, icon cross-fade, snackbar |
| `initRipple` | pointerdown, currentColor, удаление по animationend |
| `initVisibility` | пауза CSS-анимаций, часов, опросов |
| clock | `Intl.DateTimeFormat` Europe/Moscow, 1 s, stop when hidden |
| Yuna | дни с 1 июня 2025, count-up при входе в кадр, плюрализация, обновление при visibility |

Статы и GitHub запускаются после `load` + 800 ms, чтобы не конкурировать
с LCP. Оба имеют timeout, кэш в `localStorage` и текстовый fallback.

## Сетка и адаптивность

| Диапазон | Поведение |
| --- | --- |
| `< 600 px` | Одна колонка, floating bottom nav, hero 2×2 quick links, работы — свайп-ленты, about: bio → портрет |
| `600–839 px` | Две колонки, bottom nav, hero 200 px avatar |
| `≥ 840 px` | Floating rail, hero 280–320 px avatar, about 4/8, work 7/5 + sticky art, signals 12-col bento |
| `≥ 1200 px` | Контейнер 1200 px, hero 320 px avatar |

Особенности:

- `body` получает padding снизу под nav bar и слева под rail;
- safe-area через `env(safe-area-inset-*)`;
- long wallet addresses: `overflow-wrap: anywhere`;
- hero CTA проверяется на 360×640, 375×667, 390×844;
- браузер сразу рассчитывает высоту секций для переходов по якорям.
  Фиксированный резерв в 900 px сбивал первый переход в «Работы» и «Сетап»
  на телефонах. Изображения ниже первого экрана загружаются лениво;
- в print секции и reveal принудительно видимы.

## GitHub-языки

`data/github.json` — единственный источник агрегата языков. Его обновляет
`.github/workflows/github-languages.yml` через
`scripts/fetch-github-languages.mjs`.

- Без `GH_LANGUAGES_TOKEN` скрипт собирает публичные репозитории через REST
  и ставит `scope: "public"`. Карточка подписывает это как «публичные
  репозитории».
- С `GH_LANGUAGES_TOKEN` скрипт идёт в GraphQL `viewer`, суммирует байты
  языков по всем репозиториям, включая приватные, и ставит `scope: "all"`.
- В JSON нет имён репозиториев, путей, кода или приватных файлов: только
  `name`, `color`, `bytes`, `percent` и публичные `repos`/`followers`/`stars`.
- Workflow требует secret `GH_LANGUAGES_TOKEN`; без него job падает, а не
  перезаписывает полный агрегат публичным.
- Токен: fine-grained `Metadata: Read-only` + `Contents: Read-only` на все
  репозитории или classic `repo` read. Хранить только в GitHub Secrets.
- Локально: `npm run data:github` (без токена — public, с токеном — all).
- В рантайме `js/main.js` сначала делает `fetch('data/github.json')`; при
  ошибке или отсутствии файла переходит на публичный API и сам считает
  байты через `languages_url` (до 30 репозиториев, батчами по 6).
- Языковая полоса и легенда строятся динамически: до 6 языков + «Другие».
  Цвета берутся из GitHub/Linguist-приближения; текст и контраст остаются
  на M3-ролях.

## Поддержка

Секция поддержки — один компактный блок:

- chips `TON / USDT TON / TRC20 / ETH / BNB / SOL`;
- одна карточка выбранного адреса, полный адрес, копирование;
- `aria-pressed` на chips, `aria-live` статус выбора, `data-copy`
  обновляется в `initWallets`;
- два инвойса в сетке 2×1 (на узких экранах — 1 колонка);
- TON остаётся выбранным по умолчанию и помечен «Предпочтительно».

## Доступность

- `lang="ru"`, один h1, h2 секций, h3 карточек.
- Skip link ведёт на `#main`, JS ставит фокус.
- Focus-visible: 3 px secondary, offset 2 px.
- Touch-target ≥ 48 px, включая tab, icon-button и snackbar action.
- Навигация: `aria-current="location"`, FILL 1, «Ещё» получает `is-active`.
- Sheet — native `<dialog>`, `aria-modal`, Escape, scrim, focus return.
- Tabs: `role=tablist/tab/tabpanel`, Arrow/Home/End, `aria-selected`.
- Snackbar: `role=status`, `aria-live=polite`, текст ставится после
  показа, пауза при фокусе, возврат фокуса.
- Все иконки decorative → `aria-hidden`; кнопки без текста → `aria-label`.
- Английские цитаты: `lang="en"`.
- Reduced motion, pyccкий/английский контент.
- axe: 0 violations в light/dark, mobile/desktop, sheet/menu.

## Производительность

Бюджет и текущие значения (27.11.2026, Lighthouse 13.6 mobile, local Brotli):

| Параметр | Цель | Сейчас |
| --- | --- | --- |
| Lighthouse performance | 90+ | 98–100 |
| LCP | < 2.5 s | 0.8–1.0 s |
| TBT | < 200 ms | 70–160 ms |
| CLS | < 0.1 | 0 |
| Transfer | — | ~257–327 KiB |
| Icon font | < 250 KB | 59.7 KB |
| CSS | — | 1 файл, ~99 KB source / ~13.5 KB br |
| JS | — | 1 файл, ~38.5 KB source |

Правила:

- один CSS-файл, один deferred JS;
- preload: avatar-320, portrait imagesrcset, Roboto Flex cyrillic+latin,
  Material Symbols;
- hero/about видны сразу, ниже — reveal;
- амбиент-движение — только transform/opacity, на телефоне медленнее;
- изображения: WebP с JPG fallback, `width`/`height`, lazy ниже первого
  экрана, eager только LCP-портрет;
- API после `load`, не блокируют LCP;
- не добавлять внешние шрифты, CSS-фреймворки, runtime-библиотеки;
- не добавлять `backdrop-filter`, mesh-градиенты и тяжёлые тени;
- новые анимации проверять в Performance panel на 4× CPU.

## Иконки

Полный variable-шрифт: `node_modules/material-symbols/material-symbols-rounded.woff2`.
Subset: `assets/fonts/material-symbols-rounded.woff2` (48 лигатур, ~59.7 KB).

Порядок:

1. Добавь `<span class="m3-icon" aria-hidden="true">new_icon</span>`.
2. Если иконка появляется из JS (`textContent`), добавь имя в список
   runtime-иконок при сборке: сейчас это `dark_mode`, `light_mode`,
   `check_circle`, `error`, `content_copy`.
3. Пересобери subset:

```powershell
$html = Get-Content index.html -Raw
$icons = [regex]::Matches($html, '<span[^>]*class="[^"]*\bm3-icon\b[^"]*"[^>]*>\s*([a-z0-9_]+)\s*</span>') |
  ForEach-Object { $_.Groups[1].Value }
$icons += 'dark_mode','light_mode','check_circle','error','content_copy'
$icons = $icons | Sort-Object -Unique
$text = $icons -join ' '
$glyphs = $icons -join ','
python -c "import sys; from fontTools.subset import main; text=sys.argv[1]; glyphs=sys.argv[2]; sys.argv=['pyftsubset','node_modules/material-symbols/material-symbols-rounded.woff2','--text='+text,'--glyphs='+glyphs,'--no-layout-closure','--layout-features=*','--flavor=woff2','--output-file=assets/fonts/material-symbols-rounded.woff2']; main()" $text $glyphs
```

4. Проверь размер < 250 000 байт и прогони `npm test`.
5. Если имя лигатуры отсутствует в шрифте (например, `location_on` в
   старом пакете), используй доступный эквивалент (`place`) или обнови
   `material-symbols`.

## OG-обложка

`scripts/og-card.html` — отдельная 1200×630 карточка. Скриншот:

```sh
node scripts/screenshot-og.mjs
# assets/share-2026.jpg
```

Или через Playwright: открыть `/scripts/og-card.html` с viewport
1200×630, дождаться `document.fonts.ready`, сохранить JPEG quality 90.

## Тесты

```sh
npm test
npm run validate:html
```

Проекты Playwright:

- `mobile` — Pixel 7;
- `desktop` — Chrome 1280×800;
- `compat-webkit` / `compat-firefox` — только `@compat`.

Покрытие: smoke, темы, View Transition, навигация и sheet/menu, hero,
about/yuna/work/setup/networks/support, stats.fm/GitHub success/failure/
cache, часы, цитаты, axe, focus ring, snackbar, reduced motion, preload,
lazy, CSS/JS cachebuster, SEO, OG, favicon, WebKit/Firefox.

## Деплой

1. `git pull`, проверить, что HEAD = origin/main.
2. `npm run build:css`.
3. `npm test` и `npm run validate:html`.
4. Обновить `?v=...` у `css/site.css` и `js/main.js`.
5. Задеплоить, проверить `/`, 360/390/768/1280, обе темы, sheet/menu,
   copy, stats.fm, GitHub.
6. Записать факты в `docs/VERIFICATION.md`.

## Грабли

- Забыл `npm run build:css` → правишь исходники, а сайт отдаёт старый
  `site.css`.
- `content-visibility: auto` на первом экране задерживает LCP — не
  добавляй его к hero и about.
- Скрытие LCP-текста opacity/animation увеличивает LCP на секунды —
  первый экран появляется сразу.
- Бесконечные clip-path/filter-анимации на телефоне поднимают TBT;
  transform/opacity — нет, но всё новое проверяй в Performance panel.
- `100dvh` для hero не используется: высота и так зависит от контента.
- Меню/sheet возвращают фокус на кнопку, а не на body.
- При добавлении иконки без пересборки subset браузер покажет имя
  лигатуры текстом.
- Проверять тему нужно после `fonts.ready`, иначе иконки могут быть не
  видны в момент замера.
