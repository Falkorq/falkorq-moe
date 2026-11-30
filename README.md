# falkorq.moe

![falkorq.moe: профиль на Material 3 Expressive](docs/screenshots/desktop-light.jpg)

Личный сайт Yui Titov (Falkorq) на Material 3 Expressive: сообщества,
перевод манги, код, сигналы и поддержка. Одна русскоязычная страница,
статический HTML, CSS и vanilla JavaScript. Без фреймворка, гидратации и
runtime-зависимостей.

## Что на странице

| Секция | Содержимое |
| --- | --- |
| Hero | Профиль в духе баннера: squiggle-аватар, «meow.», имя `yui / falkorq.`, факты, две кнопки и четыре быстрые ссылки |
| Обо мне | Био, портрет в арке, три карточки и цифры |
| Yuna | Дни вместе, фото и заметка |
| Работы | Пять проектов в двух группах + арт |
| Сигналы | stats.fm, часы Москвы, статусы, GitHub-языки и цитата |
| Сетап | Три вкладки: станция, телефоны, код |
| Связь | Telegram, соцсети, почта, аниме-профили |
| Поддержка | Компактный выбор сети: шесть адресов в одной карточке + два инвойса |

## Material 3 Expressive

- **Цвет.** Роли M3 из Material Color Utilities: схема `expressive`,
  ColorSpec 2025, seed `#315E97`, контраст standard. Светлая тема идёт от
  голубого и мятного, тёмная — от глубокого синего. Кастомная роль `love`
  (seed `#C25E83`) используется только в блоке Yuna и сердцах.
- **Типографика.** 15 ролей M3 и emphasized-варианты. Roboto Flex
  (официальный шрифт M3 с кириллицей) для всех ролей; JetBrains Mono для
  адресов кошельков.
- **Форма.** Шкала 4/8/12/16/20/28/32/48/full, squiggle-аватар из Material
  Shape Library (Cookie 9-sided), арка портрета (Arch), Flower/Sunny/Clover
  в декоре. Нажатия меняют радиус по spring.
- **Движение.** Схема expressive: spatial springs для позиции, размера,
  поворота и формы; effects springs для цвета и прозрачности. CSS
  `linear()` с cubic-bezier fallback.
- **Компоненты.** Top app bar, floating navigation bar, rail, bottom sheet,
  menus, buttons, icon buttons, chips, cards, lists, tabs, snackbar, dialog,
  ripple, state layers.
- **Доступность.** Focus ring 3 px, touch-target ≥ 48 px, safe-area,
  клавиатурная навигация, `aria-current`, `prefers-reduced-motion`.
- **Тема.** Светлая по умолчанию, тёмная сохраняется в `localStorage`.
  Переключение через View Transition circular reveal с fallback.

## Мобильная динамика

На телефоне нижняя панель уезжает при скролле вниз и возвращается при
скролле вверх; работы листаются свайпом с прогрессом; вкладки сетапа и
цитата листаются свайпом; адрес кошелька копируется долгим нажатием;
hero дышит и реагирует на тап по «meow.»; Yuna и цифры считаются при
входе в кадр; короткие haptics отмечают навигацию, вкладки, выбор сети и
копирование. Всё движение — `transform`/`opacity`, без библиотек, с
отключением при `prefers-reduced-motion`. Подробности:
[docs/MOBILE-DYNAMICS-2026-11-30.md](docs/MOBILE-DYNAMICS-2026-11-30.md).

## Файлы

| Путь | Назначение |
| --- | --- |
| `index.html` | Разметка, метаданные, Open Graph, JSON-LD, preload, inline theme bootstrap |
| `css/fonts.css` | `@font-face` для Roboto Flex, JetBrains Mono и Material Symbols |
| `css/tokens.css` | Сгенерированные M3-токены: цвет, типы, форма, state, elevation, motion |
| `css/base.css` | Reset, документ, контейнер, focus ring, skip link, print |
| `css/components.css` | App bar, nav bar, rail, меню, sheet, кнопки, чипы, tabs, snackbar, футер |
| `css/sections.css` | Hero, About, Yuna, Work, Signals, Setup, Networks, Support |
| `css/site.css` | Единый stylesheet для продакшена, собранный из пяти файлов выше |
| `js/main.js` | Тема, навигация, меню, sheet, scrollspy, reveal, свайп-карусели работ, свайпы вкладок/цитаты, long-press копирование, счётчики, haptics, авто-скрытие нижней панели, boop аватара, tabs, часы, Yuna, stats.fm, GitHub, цитаты, копирование, ripple |
| `site.webmanifest` | Имя, иконки, standalone-режим и цвета для «на домашний экран» |
| `assets/` | WebP/JPG-иллюстрации, аватары, OG-обложка и шрифты |
| `data/github.json` | Агрегат языков GitHub: только суммы байтов, проценты и цвета |
| `scripts/` | Генератор токенов, сборка CSS, GitHub-агрегат, OG-карточка, серверы, скриншоты |
| `tests/` | Playwright + axe: smoke, темы, навигация, контент, сигналы, a11y, perf, SEO, compat |
| `docs/` | Дизайн-документ, разработка и отчёт о проверке |

Сборки нет. `index.html` подключает `css/site.css` и один deferred-скрипт.

## Локальный запуск

```sh
python -m http.server 8765
```

Открой [http://localhost:8765/](http://localhost:8765/).

После правок в `css/fonts.css`, `css/tokens.css`, `css/base.css`,
`css/components.css` или `css/sections.css` пересобери единый stylesheet:

```sh
npm run build:css
```

Для проверки производительности с Brotli/gzip:

```sh
npm run serve:gzip
# http://127.0.0.1:8767/
```

## Тесты

```sh
npm install
npx playwright install chromium webkit firefox
npm test
```

Проверка HTML:

```sh
npm run validate:html
```

Playwright запускает `python -m http.server 8765` и прогоняет mobile, desktop,
WebKit и Firefox. Тесты используют моки stats.fm, GitHub и `data/github.json`,
поэтому сеть не нужна.

## GitHub: языки без 50/50

Карточка GitHub сначала читает `data/github.json` (агрегат по всем
репозиториям), а при его отсутствии — публичный GitHub API с реальными
байтами языков. Если файла нет, показывается честная подпись
«публичные репозитории».

Приватные репозитории нельзя читать из браузера без токена. Безопасный путь:

1. Создай fine-grained token с `Metadata: Read-only` и
   `Contents: Read-only` на все свои репозитории (или classic token с
   `repo` read).
2. Добавь его в GitHub → Settings → Secrets and variables → Actions как
   `GH_LANGUAGES_TOKEN`.
3. Запусти workflow **Refresh GitHub languages** вручную или дождись
   расписания.

Workflow `/.github/workflows/github-languages.yml` раз в сутки обновляет
`data/github.json`. В файл попадают только названия языков, байты, проценты,
цвета и публичные счётчики. Имена приватных репозиториев, код и файлы не
выгружаются.

Если GitHub Actions заблокированы биллингом, workflow не стартует. Тогда
обнови файл локально и закоммить `data/github.json`:

Локально:

```sh
$env:GH_LANGUAGES_TOKEN = '<токен>'
npm run data:github
```

Без токена команда соберёт только публичный агрегат.

## Производительность

Замер 27 ноября 2026: Lighthouse 13.6, mobile, local `serve:gzip`, Brotli.
Прогоны: 98, 99 и 100 по performance; остальные категории 100.

| Метрика | Значение |
| --- | --- |
| Performance | **98–100** |
| Accessibility | **100** |
| Best Practices | **100** |
| SEO | **100** |
| LCP | **0.8–1.0 s** |
| TBT | **70–160 ms** |
| CLS | **0** |
| Transfer | ~257–327 KiB (с Brotli) |

Что даёт результат:

- один CSS-файл и один deferred JS;
- preload LCP-текста/шрифтов и портрета;
- eager-portrait только в первом экране, остальные изображения lazy;
- `content-visibility: auto` для длинных секций ниже первого экрана;
- амбиент-движение на телефоне только transform/opacity, медленнее и
  отключается при `prefers-reduced-motion`;
- hero и about появляются сразу, scroll-reveal остаётся ниже;
- никаких внешних шрифтов, CSS-фреймворков и runtime-библиотек.

Числа получены локально и зависят от машины и сети. Продовый сервер должен
отдавать HTML, CSS, JS и JSON с Brotli или gzip.

## Шрифты и иконки

Шрифты лежат в `assets/fonts`. Иконки — subset Material Symbols Rounded,
только используемые лигатуры. Пересборка описана в
[docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

## Деплой

Обнови `?v=20261130-2` у `css/site.css` и `js/main.js` в `index.html` при
выкатке, чтобы сбросить кэш. CSS собирается командой `npm run build:css`.

## Документация

- [Дизайн Material 3 Expressive](docs/EXPRESSIVE-2026-11-27.md)
- [Мобильная динамика](docs/MOBILE-DYNAMICS-2026-11-30.md)
- [Разработка](docs/DEVELOPMENT.md)
- [Проверка: мобильная динамика](docs/VERIFICATION-2026-11-30.md)
- [Предыдущая проверка](docs/VERIFICATION.md)

---

[nyaaa.moe](https://nyaaa.moe/): ещё один проект с кошачьими тестами,
переводчиком и кафе La Soleil.
