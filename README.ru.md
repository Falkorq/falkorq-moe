<div align="center">

<p>
  <a href="README.md">English</a> · <b>Русский</b>
</p>

<h1>falkorq.moe</h1>

**Личный сайт на Material 3 Expressive — без фреймворков и runtime-зависимостей.**

Одна русскоязычная страница Yui Titov (Falkorq): сообщества, перевод манги,
код, живые сигналы и поддержка. Статический HTML, сгенерированные токены M3 и
vanilla JavaScript — без гидратации, сборщиков и внешних CDN-шрифтов.

[![Live](https://img.shields.io/badge/live-falkorq.moe-315E97?style=flat-square)](https://falkorq.moe/)
[![Design](https://img.shields.io/badge/Material_3-Expressive-5B7EC2?style=flat-square)](#material-3-expressive)
[![Stack](https://img.shields.io/badge/stack-HTML%20·%20CSS%20·%20JS-2CA5E0?style=flat-square)](#структура-проекта)
[![Lighthouse](https://img.shields.io/badge/Lighthouse-98--100-2ea44f?style=flat-square)](#производительность)
[![Playwright](https://img.shields.io/badge/Playwright-158_passed-2ea44f?style=flat-square)](#тесты)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/desktop-dark.jpg" />
  <img src="docs/screenshots/desktop-light.jpg" alt="falkorq.moe — профиль на Material 3 Expressive" width="820" />
</picture>

<sub>Реальный десктопный снимок · автоматически подстраивается под светлую и тёмную тему GitHub · <a href="https://falkorq.moe/">falkorq.moe</a></sub>

</div>

> [!NOTE]
> В проде нет ни одного JS-фреймворка и внешнего CDN: `index.html` подключает
> один собранный stylesheet (`css/site.css`) и один deferred-скрипт
> (`js/main.js`). Шрифты и иконки хостятся локально.

## Содержание

- [Что на странице](#что-на-странице)
- [Material 3 Expressive](#material-3-expressive)
- [Мобильная динамика](#мобильная-динамика)
- [Производительность](#производительность)
- [Локальный запуск](#локальный-запуск)
- [Тесты](#тесты)
- [Языки GitHub](#языки-github)
- [Структура проекта](#структура-проекта)
- [Документация](#документация)

## Что на странице

| Секция | Содержимое |
| --- | --- |
| **Hero** | Профиль в духе баннера: squiggle-аватар, «meow.», имя `yui / falkorq.`, факты, две кнопки и четыре быстрые ссылки |
| **Обо мне** | Био, портрет в арке, три карточки и живые счётчики |
| **Yuna** | Дни вместе, фото и заметка (кастомная цветовая роль `love`) |
| **Работы** | Пять проектов в двух группах + витрина арта |
| **Сигналы** | stats.fm, часы Москвы, статусы, реальные байты языков GitHub и цитата |
| **Сетап** | Три вкладки: станция, телефоны и стек разработки |
| **Связь** | Telegram, соцсети, почта и аниме-профили |
| **Поддержка** | Компактный выбор сети: шесть адресов в одной карточке + два инвойса |

## Material 3 Expressive

- **Цвет:** роли M3 из Material Color Utilities (схема `expressive`, ColorSpec
  2025, seed `#315E97`, стандартный контраст). Светлая тема идёт от голубого и
  мятного, тёмная — от глубокого синего. Кастомная роль `love` (seed `#C25E83`)
  используется только в блоке Yuna и сердцах.
- **Типографика:** 15 ролей M3 с emphasized-вариантами. Локальный `Roboto Flex`
  (официальный шрифт M3 с кириллицей) для текста и `JetBrains Mono` для адресов
  кошельков.
- **Форма:** шкала `4/8/12/16/20/28/32/48/full`, squiggle-аватар (Cookie
  9-sided) из Material Shape Library, арка портрета (Arch), Flower/Sunny/Clover
  в декоре и spring-морфинг при нажатии.
- **Движение:** схема expressive — spatial и effects springs на CSS `linear()` с
  cubic-bezier fallback, строго через `transform` и `opacity`.
- **Компоненты и доступность:** top app bar, floating navigation bar, rail,
  bottom sheet, menus, chips, cards, tabs, snackbar, dialog, ripple, state
  layers; focus ring `3px`, touch-target `≥48px`, `safe-area`, клавиатурная
  навигация, `aria-current` и `prefers-reduced-motion`.
- **Тема:** светлая по умолчанию, сохраняется в `localStorage`, переключается
  через View Transition circular reveal с фоллбэком.

## Мобильная динамика

На телефоне нижняя панель прячется при скролле вниз и возвращается при скролле
вверх; ленты работ, вкладки сетапа и цитаты листаются свайпом с прогрессом;
адрес кошелька копируется долгим нажатием; hero мягко дышит и реагирует на тап
по «meow.»; счётчики анимируются при входе в кадр; короткие haptics отмечают
навигацию, вкладки, выбор сети и копирование. Подробности:
[docs/MOBILE-DYNAMICS-2026-11-30.md](docs/MOBILE-DYNAMICS-2026-11-30.md).

## Производительность

Замер в Lighthouse 13.6 (mobile, локальный `serve:gzip` с Brotli):

| Метрика | Значение |
| --- | --- |
| Performance | **98–100** |
| Accessibility | **100** |
| Best Practices | **100** |
| SEO | **100** |
| LCP | **0.8–1.0 s** |
| TBT | **70–160 ms** |
| CLS | **0** |
| Transfer | **~257–327 KiB** (Brotli) |

Результат дают один CSS + один deferred JS, preload шрифтов и портрета, lazy для
изображений ниже первого экрана, `content-visibility: auto`, subset-иконки
Material Symbols Rounded и отсутствие внешних библиотек.

## Локальный запуск

```bash
python -m http.server 8765
# Открой http://localhost:8765/
```

После правок в `css/fonts.css`, `css/tokens.css`, `css/base.css`,
`css/components.css` или `css/sections.css` пересобери единый stylesheet:

```bash
npm run build:css
```

Проверка с Brotli/gzip:

```bash
npm run serve:gzip
# Открой http://127.0.0.1:8767/
```

> [!TIP]
> При выкатке обновляй параметр `?v=...` у `css/site.css` и `js/main.js` в
> `index.html`, чтобы сбросить кэш.

## Тесты

```bash
npm install
npx playwright install chromium webkit firefox
npm test
npm run validate:html
```

Playwright прогоняет **158 тестов** (включая `@axe-core/playwright`) в проектах
`mobile` (Pixel 7), `desktop` (1280×800), `compat-webkit` и `compat-firefox` с
офлайн-моками `stats.fm`, GitHub и `data/github.json`.

## Языки GitHub

Карточка GitHub читает `data/github.json` (реальные байты по всем репозиториям),
а при его отсутствии откатывается к публичному GitHub API. Для учёта приватных
репозиториев без раскрытия их имён и кода:

1. Создай fine-grained token с `Metadata: Read-only` и `Contents: Read-only`.
2. Добавь его в Secrets репозитория как `GH_LANGUAGES_TOKEN`.
3. Запусти workflow [`.github/workflows/github-languages.yml`](.github/workflows/github-languages.yml)
   (или локально: `npm run data:github`).

В `data/github.json` попадают только названия языков, байты, проценты и цвета.

## Структура проекта

```text
index.html                     # Разметка, Open Graph, JSON-LD, preload, theme bootstrap
css/
  fonts.css · tokens.css       # @font-face + сгенерированные M3 Expressive токены
  base.css · components.css    # Reset, сетка и примитивы M3
  sections.css · site.css      # Секции страницы и собранный продовый CSS
js/main.js                     # Тема, навигация, свайпы, scrollspy, сигналы, haptics
assets/                        # WebP/JPG, OG-обложка, локальные шрифты и иконки
data/github.json               # Агрегат байтов языков GitHub
scripts/                       # Генератор токенов, сборка CSS, GitHub-агрегат, скрины
tests/                         # Playwright + axe (mobile, desktop, WebKit, Firefox)
docs/                          # Дизайн-документы, отчёты проверок и скриншоты
```

## Документация

- [Дизайн Material 3 Expressive](docs/EXPRESSIVE-2026-11-27.md)
- [Мобильная динамика](docs/MOBILE-DYNAMICS-2026-11-30.md)
- [Разработка и subset иконок](docs/DEVELOPMENT.md)
- [Проверка: мобильная динамика](docs/VERIFICATION-2026-11-30.md)
- [Предыдущая проверка](docs/VERIFICATION.md)

---

Ещё один проект — [nyaaa.moe](https://nyaaa.moe/): кошачьи тесты, переводчик и
ночное кафе La Soleil.
