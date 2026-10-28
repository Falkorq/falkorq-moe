[![falkorq.moe: личный сайт Yui Titov](assets/share-1200x630.jpg)](https://falkorq.moe/)

<p align="center">
  <a href="https://falkorq.moe/"><strong>Открыть сайт</strong></a> ·
  <a href="#локальный-запуск">Запустить локально</a> ·
  <a href="docs/DEVELOPMENT.md">Документация</a>
</p>

# falkorq.moe

Личный сайт Yui Titov (Falkorq): сообщества, перевод манги, фотография, музыка и сетап. Одна русскоязычная страница на Material 3 Expressive.

## Что на сайте

| Секция | Содержимое |
| --- | --- |
| Главная | Кто такой Yui, ключевые факты и быстрые ссылки на работы и поддержку |
| Обо мне | Биография, портрет и три карточки: сообщества, перевод, инструменты |
| Работы | Пять проектов в группах «Управление» и «Перевод и типографика» |
| Yuna | Счётчик дней вместе с 1 июня 2025 года и заметка |
| Сигналы | Трек из stats.fm, часы Москвы, статусы и цитаты |
| Сетап | Рабочая станция, телефоны, код и инструменты |
| Сети | Telegram, соцсети, контакты, аниме и манга |
| Поддержка | Кошельки TON, USDT TON, TRC20, ETH, BNB, SOL и Telegram-инвойсы |

## Интерфейс

- **Material 3 Expressive.** Цвет, типографика, форма, движение и состояния собраны на токенах Google. Палитра построена от seed `#315E97`.
- **Светлая тема по умолчанию.** Тёмная включается кнопкой в шапке, выбор сохраняется в `localStorage`, `theme-color` меняется вместе с темой.
- **Четыре основных пункта и «Ещё».** На телефоне работает нижняя панель: Главная, Обо мне, Работы, Сигналы и Ещё. Кнопка «Ещё» открывает modal bottom sheet с Yuna, Сетапом, Сетями и Поддержкой. На ширине от 600 px работает боковой rail, а «Ещё» открывает меню.
- **Top app bar.** Бренд, переключатель темы и меню с GitHub, почтой и Telegram. При скролле шапка меняет фон на `surface-container`.
- **Компоненты M3.** Карточки, кнопки, чипы, списки, snackbar, ripple и focus ring. Иконки Material Symbols Rounded переключают FILL 0 и FILL 1.
- **Живые данные.** stats.fm обновляется раз в пять минут и кэшируется, часы идут по Москве, цитаты меняются раз в девять секунд, кошельки копируются в один клик.

## Файлы

| Путь | Назначение |
| --- | --- |
| `index.html` | Разметка страницы, метаданные, Open Graph, JSON-LD и preload |
| `css/tokens.css` | Токены M3: цветовые роли, типы, формы, elevation, motion, spacing |
| `css/fonts.css` | Self-hosted Roboto Flex и Material Symbols Rounded |
| `css/base.css` | Reset, базовая типографика, контейнер, focus ring, skip link |
| `css/components.css` | Шапка, меню, навигация, bottom sheet, кнопки, чипы, карточки, snackbar, ripple |
| `css/sections.css` | Сетки и оформление восьми секций и подвала |
| `js/main.js` | Тема, навигация, sheet, stats.fm, часы, Yuna, цитаты, копирование, snackbar, ripple |
| `assets/` | Изображения в JPG и WebP, обложка для соцсетей |
| `assets/fonts/` | Используемые WOFF2: Roboto Flex и subset Material Symbols; рядом лежат старые Days One, IBM Plex Sans и JetBrains Mono |
| `tests/` | Playwright-тесты: навигация, темы, доступность, SEO, производительность |
| `docs/` | Документация, спецификация и план редизайна |
| `playwright.config.js` | Проекты mobile (Pixel 7), desktop (Chrome 1280×800) и compat для WebKit/Firefox |
| `package.json` | Только dev tooling: Playwright, html-validate, шрифты и иконки |

Сборки нет. `index.html` подключает пять CSS-файлов в фиксированном порядке и один deferred-скрипт. Runtime-зависимостей нет: сайт работает как статический набор файлов.

## Локальный запуск

Из корня репозитория:

```sh
python -m http.server 8765
```

Открой [http://localhost:8765/](http://localhost:8765/). Установка пакетов и сборка не нужны. `npm run serve` запускает тот же сервер с привязкой к `127.0.0.1`.

## Разработка и тесты

Поставь dev-зависимости и браузер Playwright:

```sh
npm install
npx playwright install chromium webkit firefox
```

Запусти полный набор:

```sh
npm test
```

Playwright сам поднимает `python -m http.server 8765`, гоняет основной набор в mobile и desktop проектах, а `@compat`-тесты отдельно в WebKit и Firefox. Сервер на порту 8765 переиспользуется. Для тестов нужен Node >= 24.8.

Проверка HTML:

```sh
npm run validate:html
```

Отдельные наборы:

```sh
npm run test:mobile
npm run test:desktop
```

## Производительность

Lighthouse mobile показывает **98-99** с gzip. Brotli сайт поддерживает, но замеры с ним не проводились. LCP держится в диапазоне **2.11-2.21 s**, CLS равен **0**, TBT равен **0 ms**.

CSS и `js/main.js` подключаются с `?v=20261028-6`. При деплое обнови версию, чтобы сбросить кэш стилей и скрипта.

Локальный `python -m http.server` не сжимает ответы: с ним Lighthouse даёт 93 и LCP 2.9 s. Продовый сервер должен отдавать HTML, CSS, JS и JSON с Brotli или gzip. Проверка:

```sh
curl -I -H "Accept-Encoding: br,gzip" https://falkorq.moe/
```

Ответ содержит `content-encoding: br` или `content-encoding: gzip`.

## Документация

- [Разработка](docs/DEVELOPMENT.md): токены, шрифты, процедура пересборки иконок, компоненты, JS, адаптивность, доступность, производительность и тесты.
- [Спецификация редизайна](docs/superpowers/specs/2026-10-27-falkorq-m3-redesign-design.md).
- [План редизайна](docs/superpowers/plans/2026-10-27-falkorq-m3-redesign.md).

---

[nyaaa.moe](https://nyaaa.moe/): ещё один проект с кошачьими тестами, переводчиком и кафе La Soleil.
