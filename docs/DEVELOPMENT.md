# Разработка falkorq.moe

## Общее

Сайт: одна русскоязычная страница на Material 3 Expressive. HTML5, CSS и vanilla JavaScript, данные о треке приходят из stats.fm API.

Сборки нет. Runtime-зависимостей нет. `package.json` содержит только dev tooling: Playwright, `html-validate`, `@fontsource-variable/roboto-flex`, `material-symbols` и `@axe-core/playwright`. Эти пакеты нужны для тестов и для исходников шрифтов, сайт их не загружает.

## Быстрый старт

Из корня репозитория:

```sh
python -m http.server 8765
```

Открой [http://localhost:8765/](http://localhost:8765/). `npm run serve` запускает тот же сервер с привязкой к `127.0.0.1`.

Тесты:

```sh
npm install
npx playwright install chromium webkit firefox
npm test
```

Playwright запускает `python -m http.server 8765 --bind 127.0.0.1` через `webServer` в `playwright.config.js`. Если сервер уже работает на порту 8765, Playwright переиспользует его. Для тестов и `html-validate` нужен Node >= 24.8, версия зафиксирована в `engines` в `package.json`.

Проверка разметки:

```sh
npm run validate:html
```

## Структура

| Путь | Роль |
| --- | --- |
| `index.html` | Семантическая разметка, метаданные, Open Graph, JSON-LD, preload |
| `css/fonts.css` | `@font-face` для Roboto Flex и Material Symbols Rounded |
| `css/tokens.css` | Токены M3: цвет, типографика, форма, elevation, state, motion, spacing |
| `css/base.css` | Reset, базовая типографика, контейнер, focus ring, skip link, reduced motion |
| `css/components.css` | Шапка, меню, bottom navigation, rail, bottom sheet, кнопки, чипы, карточки, snackbar, ripple |
| `css/sections.css` | Hero, About, Work, Yuna, Signals, Setup, Networks, Support и подвал (footer) |
| `js/main.js` | Вся логика страницы |
| `assets/fonts/` | Локальные WOFF2 |
| `assets/*.jpg`, `assets/*.webp` | Исходные изображения и WebP-варианты |
| `assets/share-1200x630.jpg` | Обложка для Open Graph и Twitter |
| `tests/` | Playwright-тесты |
| `playwright.config.js` | Проекты mobile, desktop и compat для WebKit/Firefox, запуск сервера |
| `package.json` | Скрипты и dev-зависимости; Node >= 24.8 |

Порядок подключения CSS задан в `index.html`:

1. `css/fonts.css`
2. `css/tokens.css`
3. `css/base.css`
4. `css/components.css`
5. `css/sections.css`

Токены должны загружаться до компонентов и секций. `js/main.js` подключён с `defer` в конце `body`.

Файлы `style.css`, `personal.css`, `fonts.css` и `script.js` в корне остались от прошлого дизайна. `index.html` их не подключает, правки в них не влияют на сайт.

## Токены

`css/tokens.css` задаёт официальные роли и шкалы Material 3. Компоненты используют `var(--md-sys-*)`, произвольные hex-значения в компонентах не допускаются.

Палитра построена от seed `#315E97`. Светлая тема объявлена в `:root, :root[data-theme="light"]`, тёмная в `:root[data-theme="dark"]`.

| Группа | Примеры токенов |
| --- | --- |
| Цвет | `--md-sys-color-primary`, `on-primary`, `primary-container`, `surface`, `surface-container-*`, `outline`, `outline-variant`, `error`, `inverse-surface` |
| Типографика | `--md-sys-typescale-display-large-*`, `headline-medium-*`, `title-medium-*`, `body-large-*`, `label-large-*` |
| Форма | `--md-sys-shape-corner-extra-small` 4 px, `small` 8 px, `medium` 12 px, `large` 16 px, `extra-large` 28 px, `full` 9999 px |
| Elevation | `--md-sys-elevation-level0` до `level5` |
| State | hover 8%, focus 10%, pressed 10%, dragged 16% |
| Motion | `--md-sys-motion-easing-standard`, `emphasized-*`, длительности от 50 до 1000 ms |
| Spacing | `--md-sys-spacing-1` 4 px до `--md-sys-spacing-12` 48 px |
| Layout | `--md-sys-layout-max-width` 1100 px, отступы compact 16 px, medium 24 px, expanded 32 px |

Типографическая шкала использует Roboto Flex для display, headline и title-large, а также для body и label. Заголовок hero получает variable weight 700 как выразительный акцент. Остальные размеры и трекинг берутся из токенов.

Светлая тема включена по умолчанию. Инлайн-скрипт в `<head>` читает ключ `falkorq-theme` из `localStorage` и ставит `data-theme` до первой отрисовки. Кнопка в шапке переключает тему, обновляет `meta[name="theme-color"]` и иконку `dark_mode` / `light_mode`. Скрипт в `js/main.js` повторяет это поведение после загрузки.

Правила визуальной системы:

- тональные поверхности, без декоративных теней;
- без градиентов, `backdrop-filter` и произвольных полупрозрачных слоёв;
- elevation только из токенов;
- активный пункт навигации получает индикатор, иконку FILL 1 и `aria-current="location"`;
- touch-target не меньше 48×48 px.

## Шрифты

`css/fonts.css` подключает локальные файлы из `assets/fonts/`:

- **Roboto Flex**: variable, `font-weight: 100 1000`, два subset-файла с `unicode-range`, `font-display: swap`. Кириллица и латиница лежат отдельно, кириллический файл предзагружается в `index.html`.
- **Material Symbols Rounded**: variable, `font-weight: 100 700`, `font-display: block`. Иконки имеют размер 24 px, заливка переключается через `font-variation-settings: "FILL" 0` или `1`.

Google Fonts не используются. Все шрифты отдаются с домена сайта. Декоративные иконки получают `aria-hidden="true"`, текстовые кнопки-иконки получают `aria-label`.

## Пересборка иконок

В репозитории лежит subset Material Symbols Rounded размером около 46 KB. Сейчас он содержит 36 лигатур. Полный variable-шрифт весит 5.4 MB и находится в `node_modules/material-symbols/material-symbols-rounded.woff2`.

Subset содержит только используемые лигатуры. Если добавить новую иконку в HTML или в JS и не пересобрать шрифт, браузер покажет имя иконки текстом или пустой глиф.

Порядок:

1. Добавь иконку в разметку:

```html
<span class="m3-icon" aria-hidden="true">new_icon</span>
```

Если иконка появляется только после действия пользователя, добавь её имя в константы `js/main.js`. Сейчас так работают `light_mode` и `check_circle`.

Строка `$icons += 'light_mode', 'check_circle'` должна содержать все runtime-иконки. Когда добавляешь новую иконку, которую JS подставляет в `textContent`, допиши её имя в этот список. Иначе сборка не увидит иконку и удалит её из subset.

2. Поставь инструменты:

```sh
npm install
python -m pip install fonttools brotli
```

3. Собери список имён и пересобери subset из полного шрифта. В Material Symbols имя лигатуры совпадает с именем глифа, поэтому один список подходит для `--text` и `--glyphs`. Команда запускается из корня репозитория в PowerShell:

```powershell
$html = Get-Content index.html -Raw
$icons = [regex]::Matches($html, '<span[^>]*class="[^"]*\bm3-icon\b[^"]*"[^>]*>\s*([a-z0-9_]+)\s*</span>') |
  ForEach-Object { $_.Groups[1].Value } |
  Sort-Object -Unique
$icons += 'light_mode', 'check_circle'
$icons = $icons | Sort-Object -Unique
$text = $icons -join ' '
$glyphs = $icons -join ','

python -c "import sys; from fontTools.subset import main; text=sys.argv[1]; glyphs=sys.argv[2]; sys.argv=['pyftsubset','node_modules/material-symbols/material-symbols-rounded.woff2','--text='+text,'--glyphs='+glyphs,'--no-layout-closure','--layout-features=*','--flavor=woff2','--output-file=assets/fonts/material-symbols-rounded.woff2']; main()" $text $glyphs
```

`--no-layout-closure` обязателен. Без него fontTools добавляет все иконки, которые собираются из тех же букв, и subset раздувается до нескольких мегабайт.

4. Проверь размер и тесты:

```powershell
Get-Item assets/fonts/material-symbols-rounded.woff2 | Select-Object Length
npm test -- tests/performance.spec.js
```

Бюджет: файл меньше 250 000 байт. Тест `icon font payload stays small` падает при превышении.

5. Открой сайт, проверь новую иконку в светлой и тёмной теме, затем прогони `npm test`. Тест `critical assets are preloaded` проверяет preload шрифта, а `self-hosted font files are referenced` проверяет, что браузер видит оба семейства.

## Компоненты

- **Top app bar.** Sticky, высота 64 px, фон `surface`. На скролле получает класс `is-scrolled` и фон `surface-container`. Внутри бренд, переключатель темы и кнопка меню.
- **App menu.** Выпадающее меню с GitHub, почтой и Telegram. `role="menu"`, `aria-expanded`, закрытие по Escape, клику вне меню и Tab, возврат фокуса, навигация стрелками, Home и End.
- **Bottom navigation.** Показывается до 600 px. Высота 80 px плюс `safe-area-inset-bottom`. Пять пунктов: Главная, Обо мне, Работы, Сигналы, Ещё. Активный индикатор 64×32 px, цвет `primary-container`, иконка FILL 1.
- **Navigation rail.** Показывается от 600 px. Ширина 80 px, те же пять пунктов. Контент получает отступ слева 80 px. От 600 px «Ещё» открывает popover-меню.
- **Bottom sheet.** Нативный `<dialog>` с `showModal()`, `aria-modal="true"` и `aria-labelledby`. Верхние углы 28 px, drag handle, scrim, четыре пункта: Yuna, Сетап, Сети, Поддержка. Закрывается по scrim, Escape и свайпу вниз. Блокирует скролл body и возвращает фокус на кнопку «Ещё». Активная вторичная секция получает `aria-current` и фон `primary-container`.
- **Footer.** `surface-container-low`, верхний разделитель `outline-variant`, отступы 32/24 px. Внутри бренд, цитата, ссылки GitHub и email с target 48 px и текстовая кнопка «Наверх» с ripple. На 840+ раскладывается в три колонки.
- **Карточки.** Filled на `surface-container` и outlined на `surface` с `outline-variant`. Радиусы 20 или 28 px, без теней.
- **Кнопки.** Filled и tonal варианты. Базовая `.button` даёт text-стиль, outlined-варианта нет. Высота 48 px, полный радиус.
- **Чипы.** Высота 32 px, полный радиус, Label Large. Показывают роли проектов и ключевые факты.
- **Списки контактов и инвойсов.** Строки 56 px, ведущая иконка 40 px, заголовок Title Small, подпись Body Small, state layer и ripple.
- **Кошельки.** Карточки с категорией Title Medium, адресом Body Medium и кнопкой копирования с иконкой 24 px.
- **Snackbar.** `inverse-surface`, радиус 8 px, живёт 4 секунды, ставит таймер на паузу при фокусе и возвращает фокус после закрытия. Показывает «Скопировано» или «Не удалось скопировать».
- **Ripple.** Создаётся на `pointerdown` внутри интерактивных элементов, использует `currentColor` и удаляется после анимации. При `prefers-reduced-motion: reduce` отключается.

## JavaScript

Вся логика лежит в `js/main.js`. Файл подключается с `defer`, инициализация запускается по `DOMContentLoaded`.

| Функция | Поведение |
| --- | --- |
| `initTheme`, `applyTheme` | Читает `falkorq-theme`, ставит `data-theme`, меняет `theme-color` и иконку, сохраняет выбор |
| `initTopAppBar` | Добавляет `is-scrolled` после начала прокрутки |
| `initAppMenu` | Открывает и закрывает меню, управляет фокусом и клавиатурой |
| `initNavigation` | Связывает bottom nav, rail, sheet и меню, блокирует скролл, обновляет hash и фокус заголовка |
| `initScrollspy` | `IntersectionObserver` обновляет активный пункт, учитывает низ страницы и блокировку на время программного скролла |
| `initYunaCounter` | Считает дни от `2025-06-01T00:00:00+03:00`, обновляет при возврате на вкладку |
| `initStatsFm` | Загружает последний трек, кэширует в `localStorage`, опрашивает раз в 5 минут, таймаут 10 секунд |
| `initClock` | Показывает время Москвы через `Intl.DateTimeFormat`, обновляет раз в секунду, останавливает таймер в скрытой вкладке |
| `initQuotes` | Меняет цитату раз в 9 секунд, ставит паузу при фокусе, скрытой вкладке и reduced motion |
| `initSnackbar` | Показывает и скрывает уведомление, ставит таймер на паузу при фокусе |
| `initCopyables` | Копирует `data-copy`, меняет иконку на `check_circle` на 2 секунды |
| `initRipple` | Рисует ripple на интерактивных элементах |

Навигация использует `SECONDARY_SECTIONS`: `yuna`, `setup`, `networks`, `support`. Когда активна одна из этих секций, кнопка «Ещё» получает класс `is-active`, а ссылки внутри bottom sheet и меню получают `aria-current="location"` и видимый фон `primary-container`. Кнопки «Ещё» не получают `aria-current`: они управляют списком, а не являются ссылкой на секцию.

`stats.fm` не блокирует первый рендер. При ошибке остаётся кэш, а без кэша карточка показывает «Нет данных» и ссылку на профиль.

## Адаптивность

| Диапазон | Поведение |
| --- | --- |
| `< 380 px` | Кнопки hero получают меньшие боковые отступы, оба CTA остаются в одной строке |
| `< 600 px` | Bottom navigation, одна колонка, отступы 16 px, нижний отступ body под панель |
| `600-839 px` | Navigation rail 80 px, отступы 24 px, контент сдвинут вправо на 80 px; About, Work, Networks, Signals, Yuna, Setup и Support используют две колонки, hero остаётся одной колонкой с артом до 320 px |
| `>= 840 px` | Отступы 32 px, section-specific сетки на две или три колонки, ширина контента до 1100 px; hero переходит в две колонки |
| Высота `<= 820 px` на телефоне | Hero-арт ограничен 240 px, чтобы CTA оставались над нижней панелью |
| Высота `<= 740 px` на телефоне | Hero-арт ограничен 180 px, копия и CTA сжимаются сильнее |

Правила:

- CSS mobile-first, базовые стили работают на узком экране;
- на 360 px нет горизонтального скролла;
- длинные адреса кошельков переносятся через `overflow-wrap: anywhere`;
- изображения получают `width` и `height`, `max-width: 100%`;
- bottom nav и bottom sheet учитывают `env(safe-area-inset-bottom)`;
- на medium и expanded rail и bottom nav не показываются одновременно.

## Доступность

- `lang="ru"`, один `h1`, заголовки секций `h2`, карточки `h3`.
- Семантические `header`, `nav`, `main`, `section`, `footer`.
- Skip link «Перейти к содержанию» ведёт на `#main` с `tabindex="-1"`.
- Все интерактивные элементы доступны с клавиатуры. Focus ring 2 px `primary` с отступом 2 px.
- `aria-current="location"` на активном пункте навигации, `aria-expanded` и `aria-controls` на кнопках меню и sheet. Для Yuna, Сетапа, Сетей и Поддержки `aria-current` стоит на ссылках внутри sheet и меню, а кнопка «Ещё» получает `.is-active`.
- Bottom sheet использует нативный `<dialog>`, получает `aria-modal="true"`, закрывается по Escape и возвращает фокус.
- Snackbar имеет `role="status"`, `aria-live="polite"` и `aria-atomic="true"`. Текст пишется после показа контейнера, чтобы screen reader объявил сообщение.
- Иконки декоративные и получают `aria-hidden="true"`. Кнопки без текста получают `aria-label`.
- Английские цитаты помечены `lang="en"`.
- `prefers-reduced-motion: reduce` отключает ripple, ротацию цитат и длинные переходы.
- `@axe-core/playwright` проверяет страницу в светлой и тёмной теме на mobile и desktop.

## Производительность

Бюджет и текущее состояние:

| Параметр | Цель | Текущее значение |
| --- | --- | --- |
| Lighthouse mobile | 90+ | 98-99 при gzip |
| LCP | < 2.5 s | 2.11-2.21 s |
| CLS | < 0.1 | 0 |
| INP | < 200 ms | в lab не измеряется, ориентир TBT 0 ms |
| Transfer | нет цели | около 415 KiB |
| Subset иконок | < 250 000 байт | 46 656 байт |
| CSS | нет цели | пять файлов без внешних импортов |
| JS | нет цели | один deferred-файл без библиотек |

Спецификация задаёт цели: Lighthouse mobile 90+, LCP < 2.5 s, CLS < 0.1, INP < 200 ms. Lighthouse в lab-режиме не считает INP, поэтому отзывчивость контролируется по TBT, он равен 0 ms.

Числа 98-99 и LCP 2.11-2.21 s получены на сервере с gzip. Brotli поддерживается, отдельного замера с ним нет.

Что даёт результат:

- нет canvas, blur, градиентов и тяжёлых теней;
- Roboto Flex и Material Symbols хостятся локально, кириллический Roboto Flex и иконки предзагружаются;
- hero использует WebP с JPG-fallback, `fetchpriority="high"`, `width`, `height`, `decoding="async"`;
- остальные изображения получают `loading="lazy"` и `decoding="async"`;
- stats.fm работает с таймаутом и кэшем, не задерживает первый рендер;
- три компактных аватара в Setup, Networks и Support используют WebP 160w через `srcset` и `sizes="(min-width: 840px) 80px, 56px"`, поэтому не тянут 736 px исходник;
- work-art ограничен 736 px и не апскейлит исходник;
- CSS и JS можно отдавать с длинным кэшем на проде.

Локальный `python -m http.server` не сжимает ответы и не отдаёт кэш-заголовки. С ним Lighthouse показывает 93 и LCP 2.9 s. Для проверки реальных условий запусти статический сервер со сжатием, например `npx serve@14.2.4 -l tcp://127.0.0.1:8765`, и повтори Lighthouse.

### Требование к деплою

Продовый сервер обязан сжимать текстовые ресурсы: HTML, CSS, JavaScript и JSON. Подойдёт Brotli или gzip. Без сжатия LCP растёт выше 2.5 s, а оценка производительности падает.

Проверка:

```sh
curl -I -H "Accept-Encoding: br,gzip" https://falkorq.moe/
```

В ответе должен быть `content-encoding: br` или `content-encoding: gzip`. Для шрифтов и изображений настрой `Cache-Control` с большим `max-age` и immutable.

## Тесты

Playwright запускает четыре проекта:

- `mobile`: Pixel 7;
- `desktop`: Chrome, viewport 1280×800;
- `compat-webkit`: Desktop Safari, только тесты с `@compat`;
- `compat-firefox`: Desktop Firefox, только тесты с `@compat`.

Проекты `mobile` и `desktop` исключают `@compat`-тесты через `grepInvert`, поэтому полный прогон не дублирует каждый тест четыре раза. Перед первым запуском поставь все три браузера: `npx playwright install chromium webkit firefox`. В CI включены `forbidOnly` и два ретрая. Полный прогон идёт в один воркер, чтобы Python `http.server` не терял CSS под параллельной нагрузкой. Текущий полный прогон: 236 тестов (113 mobile, 113 desktop, 5 WebKit, 5 Firefox).

| Файл | Что проверяет |
| --- | --- |
| `smoke.spec.js` | Статический сервер отдаёт сайт |
| `shell.spec.js` | Восемь секций, landmarks, пять пунктов навигации, порядок nav до main, отсутствие старых декоративных слоёв, отсутствие горизонтального скролла на 360 px |
| `theme.spec.js` | Светлая тема по умолчанию, сохранение тёмной, меню шапки, фон при скролле |
| `navigation.spec.js` | Bottom nav и rail, bottom sheet, фокус, scroll lock, swipe, Escape, hash и заголовок, tab-order, видимое состояние More |
| `hero.spec.js` | Композиция hero на телефоне, коротких экранах, medium и десктопе; CTA над нижней панелью; hash и фокус |
| `breakpoints.spec.js` | Двухколоночные сетки секций на 768 px, кошельки 2/3 колонки, ограничение work-art |
| `footer.spec.js` | Фон, отступы, 48 px targets и отсутствие overflow в подвале |
| `about.spec.js`, `work.spec.js`, `yuna.spec.js`, `signals.spec.js`, `setup.spec.js`, `networks.spec.js`, `support.spec.js` | Контент и поведение каждой секции |
| `accessibility.spec.js` | Axe в двух темах и на двух viewport, open-state axe для sheet и More, skip link, имена, dialog, snackbar, клавиатура |
| `performance.spec.js` | Запрет старых эффектов, preload, WebP, avatar `srcset`, lazy-loading, размер subset, cache-busting |
| `seo.spec.js` | Title, description, canonical, Open Graph, Twitter, JSON-LD, theme-color, размер share-картинки |
| `tokens.spec.js` | Роли light и dark, доступность Roboto Flex |
| `compat.spec.js` | `@compat`: загрузка, один h1, тема, mobile sheet, desktop rail/menu, footer, 640×800 как прокси 200% zoom |

Команды:

```sh
npm test
npm run test:mobile
npm run test:desktop
npx playwright test tests/navigation.spec.js
npm run validate:html
```

`npm test` поднимает сервер сам. `npm run validate:html` проверяет `index.html` через `html-validate`.

## Деплой

Сайт состоит из статических файлов. Выложи `index.html`, `css/`, `js/`, `assets/`, `favicon.png` и `apple-touch-icon.png`. Каталоги `node_modules/`, `tests/`, `test-results/` и `playwright-report/` на прод не нужны.

Серверу не нужны Node.js, база данных, переменные окружения и серверный код. Настрой сжатие из раздела выше и длинный кэш для `assets/`.

### Cache-busting

Пять CSS-файлов и `js/main.js` подключаются с версией `?v=20261028-8`. При каждом деплое меняй версию в `index.html` и в тесте `CSS and JS are cache-busted with a deploy version`, чтобы браузеры получили новые стили и скрипт, пока `assets/` отдаётся с `immutable`-кэшем. HTML и версионированные CSS/JS должны отдаваться с коротким кэшем или `no-cache`.

После деплоя проверь:

- `https://falkorq.moe/` открывается без ошибок в консоли;
- переключатель темы сохраняет выбор после перезагрузки;
- на телефоне работает нижняя навигация и bottom sheet;
- на десктопе работает rail и меню «Ещё»;
- кошельки копируются, snackbar появляется;
- stats.fm отдаёт трек или кэш;
- `og:image` открывается по адресу `https://falkorq.moe/assets/share-1200x630.jpg`.

## Материалы для будущих изменений

- Спецификация редизайна: [docs/superpowers/specs/2026-10-27-falkorq-m3-redesign-design.md](superpowers/specs/2026-10-27-falkorq-m3-redesign-design.md).
- План реализации: [docs/superpowers/plans/2026-10-27-falkorq-m3-redesign.md](superpowers/plans/2026-10-27-falkorq-m3-redesign.md).

Спецификация фиксирует информационную архитектуру, визуальную систему, компоненты и критерии приёмки. План разбивает работу на задачи с тестами и коммитами. Для новой задачи сначала обнови спецификацию, затем план, и только после этого меняй код.
