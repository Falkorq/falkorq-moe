<div align="center">

<p>
  <a href="README.md">English</a> · <b>Русский</b>
</p>

<h1>falkorq.moe</h1>

Личный сайт Yui Titov (Falkorq) на Material 3 Expressive: статический HTML, токены CSS и vanilla JavaScript.
Без фреймворков, гидратации и runtime-зависимостей.

[![Live](https://img.shields.io/badge/live-falkorq.moe-315E97?style=flat-square)](https://falkorq.moe/)
[![Design](https://img.shields.io/badge/Material_3-Expressive-5B7EC2?style=flat-square)](#material-3-expressive)
[![Lighthouse](https://img.shields.io/badge/Lighthouse-98--100-2ea44f?style=flat-square)](#производительность)
[![Playwright](https://img.shields.io/badge/Playwright-166_passed-2ea44f?style=flat-square)](#тесты)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/desktop-dark.jpg" />
  <img src="docs/screenshots/desktop-light.jpg" alt="falkorq.moe: профиль на Material 3 Expressive" width="820" />
</picture>

</div>

## Что на странице

| Секция | Содержимое |
| --- | --- |
| **Hero** | Аватар, стикер «meow.», кот, которого можно погладить, имя `yui / falkorq.`, факты, две кнопки и четыре быстрые ссылки |
| **Обо мне** | Био, портрет в арке, три карточки и счётчики |
| **Yuna** | Дни вместе, фото и заметка (кастомная роль `love`) |
| **Работы** | Пять проектов в двух группах + арт |
| **Сигналы** | `stats.fm`, цифровые и стрелочные часы с московским временем, статусы, статистика языков GitHub и цитата |
| **Сетап** | Три вкладки: станция, телефоны, код |
| **Связь** | Telegram, соцсети, почта, аниме-профили |
| **Поддержка** | Выбор сети: шесть адресов в одной карточке + два инвойса |

## Material 3 Expressive

- **Цвет:** роли M3 из Material Color Utilities (схема `expressive`, ColorSpec 2025, seed `#315E97`, стандартный контраст). Светлая тема строится на голубом и мятном, тёмная на глубоком синем. Роль `love` (seed `#C25E83`) используется только в блоке Yuna и сердцах.
- **Типографика:** 15 ролей M3 с emphasized-вариантами. Локальный `Roboto Flex` с кириллицей для текста и `JetBrains Mono` для адресов кошельков.
- **Форма:** шкала `4/8/12/16/20/28/32/48/full`, squiggle-аватар (Cookie 9-sided), арка портрета (Arch), Flower/Sunny/Clover и spring-морфинг при нажатии.
- **Движение:** spatial и effects springs на CSS `linear()` с cubic-bezier fallback, только `transform` и `opacity`.
- **Доступность:** focus ring `3px`, touch-target `>=48px`, `safe-area`, клавиатурная навигация, `aria-current`, `prefers-reduced-motion`.
- **Тема:** светлая по умолчанию, сохраняется в `localStorage`, переключается через View Transition circular reveal с фоллбэком.

## Мобильная динамика

На телефоне нижняя панель прячется при скролле вниз и возвращается при скролле вверх. Работы, вкладки сетапа и цитаты листаются свайпом; адрес кошелька копируется долгим нажатием; счётчики запускаются при входе в кадр; короткие haptics отмечают навигацию и копирование. Подробности: [docs/MOBILE-DYNAMICS-2026-11-30.md](docs/MOBILE-DYNAMICS-2026-11-30.md).

## Производительность

Замер в Lighthouse 13.6 (mobile, локальный `serve:gzip` с Brotli):

| Метрика | Значение |
| --- | --- |
| Performance | **98-100** |
| Accessibility | **100** |
| Best Practices | **100** |
| SEO | **100** |
| LCP | **0.8-1.0 s** |
| TBT | **70-160 ms** |
| CLS | **0** |
| Transfer | **~257-327 KiB** (Brotli) |

`index.html` подключает один собранный CSS (`css/site.css`) и один deferred-скрипт (`js/main.js`). Шрифты и subset иконок Material Symbols лежат локально.

## Локальный запуск

```bash
python -m http.server 8765
# http://localhost:8765/
```

После правок в файлах `css/` пересобери `css/site.css`:

```bash
npm run build:css
```

Запуск с Brotli/gzip:

```bash
npm run serve:gzip
# http://127.0.0.1:8767/
```

При выкатке обнови `?v=...` у `css/site.css` и `js/main.js` в `index.html`.

## Тесты

```bash
npm install
npx playwright install chromium webkit firefox
npm test
npm run validate:html
```

Playwright прогоняет 166 тестов (включая `@axe-core/playwright`) в проектах `mobile`, `desktop`, `compat-webkit` и `compat-firefox` с офлайн-моками `stats.fm`, GitHub и `data/github.json`.

## Языки GitHub

Карточка читает `data/github.json`, а при его отсутствии ходит в публичный GitHub API. Для учёта приватных репозиториев без раскрытия их имён и кода добавь read-only токен (`Metadata`, `Contents`) в секрет `GH_LANGUAGES_TOKEN` и запусти [`.github/workflows/github-languages.yml`](.github/workflows/github-languages.yml) (или `npm run data:github` локально).

## Документация

- [Дизайн Material 3 Expressive](docs/EXPRESSIVE-2026-11-27.md)
- [Мобильная динамика](docs/MOBILE-DYNAMICS-2026-11-30.md)
- [Разработка и subset иконок](docs/DEVELOPMENT.md)
- [Проверка: мобильная динамика](docs/VERIFICATION-2026-11-30.md)
- [Предыдущая проверка](docs/VERIFICATION.md)

---

Ещё один сайт: [nyaaa.moe](https://nyaaa.moe/).
