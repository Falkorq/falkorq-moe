# falkorq.moe: редизайн в Material Design 3 Expressive

Дата: 2026-10-27
Статус: дизайн утверждён, спецификация на ревью
Владелец: Yui / Falkorq

## 1. Задача

Переработать falkorq.moe в Material Design 3 с expressive-акцентами. Сайт должен строго следовать официальным токенам Google, работать на телефоне в первую очередь и сохранить весь текущий контент.

Успех:

- все 8 разделов, ссылки, кошельки, stats.fm, Yuna, сетап и арты остаются;
- 95% трафика приходит с телефона, поэтому компактная вёрстка, крупные touch-targets и быстрый первый экран;
- Lighthouse mobile 90+, LCP < 2.5 s, CLS < 0.1, INP < 200 ms;
- на ширине 360 px нет горизонтального скролла;
- светлая и тёмная темы работают, выбор сохраняется;
- клавиатура, screen reader и `prefers-reduced-motion` работают;
- все тексты на русском и соответствуют правилам stop-slop.

Вне рамок:

- backend, CMS, база данных;
- новые арты;
- новые проекты, которых нет на сайте или в GitHub-профиле;
- платёжная интеграция.

## 2. Информационная архитектура

Одна страница, 8 секций.

| ID | Секция | Навигация |
| --- | --- | --- |
| `home` | Главная | Bottom nav / rail |
| `about` | Обо мне | Bottom nav / rail |
| `work` | Работы | Bottom nav / rail |
| `signals` | Сигналы | Bottom nav / rail |
| `yuna` | Yuna | More |
| `setup` | Сетап | More |
| `networks` | Сети | More |
| `support` | Поддержка | More |

Компоненты навигации:

- **Compact (< 600 px):** bottom navigation на 5 пунктов: Главная, Обо мне, Работы, Сигналы, Ещё. Пятый пункт открывает modal bottom sheet с Yuna, Сетапом, Сетями и Поддержкой.
- **Medium и Expanded (>= 600 px):** navigation rail на 80 px с теми же 5 пунктами. «Ещё» открывает M3 menu с четырьмя оставшимися разделами.
- **Top app bar:** бренд `falkorq`, переключатель темы, overflow-меню. Overflow-меню содержит GitHub, email и ссылку на профиль Telegram. Часы и трек в top app bar не возвращаются.
- **Footer:** бренд, цитата, ссылки GitHub и email, текстовая кнопка «Наверх».

Скролл: плавный переход к секции, `scroll-padding-top` равен высоте top app bar. Активный пункт навигации обновляется через `IntersectionObserver`. История браузера получает `#id` без перезагрузки.

## 3. Контент

### 3.1. Правила текста

Пишем по stop-slop:

- активный залог, конкретные действия и числа;
- без филлеров, «стоит отметить», «в современном мире», «по-настоящему»;
- без конструкций «не X, а Y» и «это не X. Это Y»;
- без длинных тире;
- без трёхчастных списков ради ритма;
- без пафосных однострочников;
- sentence case в заголовках и кнопках;
- факты важнее эпитетов.

### 3.2. Главная

- Надзаголовок: «Москва · 17 лет · с 2019».
- Заголовок: `FALKORQ`.
- Подпись: «Yui Titov».
- Текст: «Строю сообщества, перевожу мангу и делаю личные инструменты. Работаю с Python, JavaScript и DeepSeek API.»
- Чипы: «Москва», «5 сообществ», «Перевод манги», «DeepSeek API».
- Кнопки: «Смотреть работы», «Поддержать».
- Подпись арта: «Vanilla · NEKOPARA».

Hero использует A1: арт-карточка сверху, карточка с текстом наезжает на неё на 32 px. На десктопе карточки стоят рядом, текст слева, арт справа.

### 3.3. Обо мне

- Заголовок: «Обо мне».
- Подзаголовок: «Сообщества, перевод манги и личные инструменты».
- Вводный текст: «Меня зовут Yui. Семь лет я запускаю и веду Telegram-сообщества, перевожу и верстаю мангу, делаю небольшие приложения и ботов.»
- Карточка «Сообщества»: «Веду пять Telegram-каналов: контент-план, ежедневные релизы, модерация и развитие.»
- Карточка «Перевод и типографика»: «Перевожу, чищу и верстаю мангу для трёх команд. Слежу за сроками и качеством релизов.»
- Карточка «Инструменты и автоматизация»: «Пишу личные приложения и ботов на Python и JavaScript, подключаю DeepSeek API, автоматизирую рутину.»
- Чипы: «17 лет», «Москва», «RU / EN».
- Подпись портрета: «Vanilla · NEKOPARA».

### 3.4. Работы

- Заголовок: «Работы».
- Подзаголовок: «Проекты, которые я веду или в которых участвую».
- Группа «Управление»:
  - AstreaMedia: «Медиасеть: контент, ассеты, публикации.» Чип: «Менеджер».
  - Seimei: «Telegram-сеть: планирование и ежедневные публикации.» Чип: «Менеджер».
- Группа «Перевод и типографика»:
  - Titans of Loneliness: «Перевод, чистка, вёрстка и релизы.» Чип: «Сооснователь».
  - DiwineWaifus: «Перевод, чистка, вёрстка и релизы.» Чип: «Сооснователь».
  - LilithTeam: «Вёрстка и типографика манги.» Чип: «Участник».
- Арт-вставка: «Vanilla · NEKOPARA».

### 3.5. Yuna

- Заголовок: «Yuna».
- Подзаголовок: «Вместе с 1 июня 2025».
- Счётчик: число дней, подпись «дней вместе».
- Текст: «Рядом каждый день. Поддерживаем друг друга и придумываем новое.»
- Подпись: «Yui & Yuna · Falkor».

### 3.6. Сигналы

- Заголовок: «Сигналы».
- Подзаголовок: «Что играет, что смотрю и что читаю».
- Карточка stats.fm: обложка, трек, артист, время обновления, кнопка «Открыть трек».
- Статусы: «Смотрю» (Serial Experiments Lain), «Читаю» (перевод манги), «Слушаю» (последний трек stats.fm).
- Часы: «Москва 14:32:05», обновление раз в секунду.
- Цитата: оригинал на английском, источник рядом. Ротация раз в 9 секунд, пауза при `prefers-reduced-motion`, при фокусе и при скрытой вкладке.
- Ошибка stats.fm: «Нет данных. Открыть профиль stats.fm.» Кнопка ведёт на профиль.

### 3.7. Сетап

- Заголовок: «Сетап».
- Подзаголовок: «Рабочая станция, телефоны и инструменты».
- Workstation:
  - CPU: Intel Xeon E5-2680 v4, 14 ядер.
  - RAM: 32 GB DDR4, quad channel.
  - GPU: Palit GeForce GTX 1060 6 GB.
- Телефоны:
  - Xiaomi 13: 12 GB / 512 GB, Xiaomi.eu HyperOS 3.
  - Samsung Galaxy A06: 6 GB / 128 GB.
  - iPhone 8: 64 GB, jailbroken.
- «Код и инструменты»: Python, JavaScript, React, Node.js, C++, Rust, SQLite, Cloudflare, Telegram bots, After Effects, Photoshop.
- «AI»: DeepSeek API.

### 3.8. Сети

- Заголовок: «Сети».
- Подзаголовок: «Где меня найти».
- Telegram: @falkorq, maybefalkor, @kuraihane, anonaskbot, PLFLK.
- Соцсети: Discord `nyuriri`, VK `dasterov`, TikTok `@endomiq`, Spotify, Instagram `@falkorq`.
- Контакты: email `qq@nyaaa.moe`, GitHub `https://github.com/Falkorq`.
- Аниме и манга: Anixart, Shikimori, MangaLib, MyAnimeList.
- Discord и email получают кнопку копирования. Snackbar: «Скопировано».
- Старый Discord `f.lkr` не используется.

### 3.9. Поддержка

- Заголовок: «Поддержка».
- Подзаголовок: «Кошельки и Telegram-инвойсы. TON предпочтительнее.»
- Кошельки: TON, USDT TRC20, USDT TON. Адреса не меняются.
- Инвойсы: Telegram Send, xRocket.
- Colophon: «Falkorq / Yui Titov · Москва» и ссылка на Telegram.

### 3.10. Источники контента

Текущий сайт: тексты, проекты, сетап, ссылки, кошельки.
GitHub-профиль `F:\projects\Falkorq-profile`: позиционирование personal tools / automation, стек, DeepSeek API, Discord `nyuriri`, email `qq@nyaaa.moe`, ссылка на GitHub.

## 4. Визуальная система

### 4.1. Цвет

Схему генерирует Material Theme Builder из seed `#315E97`. CSS использует роли M3, не произвольные hex-значения в компонентах.

Светлая тема:

| Роль | Значение |
| --- | --- |
| primary | `#315E97` |
| on-primary | `#FFFFFF` |
| primary-container | `#D5E3FF` |
| on-primary-container | `#001D36` |
| secondary | `#535F70` |
| secondary-container | `#D7E3F7` |
| on-secondary-container | `#101C2B` |
| tertiary | `#6B5778` |
| tertiary-container | `#F2DAFF` |
| on-tertiary-container | `#251431` |
| background / surface | `#F8F9FF` |
| on-background / on-surface | `#191C20` |
| surface-variant | `#DFE2EB` |
| on-surface-variant | `#43474E` |
| surface-container-lowest | `#FFFFFF` |
| surface-container-low | `#F2F3FA` |
| surface-container | `#E8EDF6` |
| surface-container-high | `#E1E6F0` |
| surface-container-highest | `#DBE0EA` |
| outline | `#73777F` |
| outline-variant | `#C3C7CF` |
| error | `#BA1A1A` |
| error-container | `#FFDAD6` |
| inverse-surface | `#2E3135` |
| inverse-on-surface | `#EFF0F7` |
| inverse-primary | `#A5C8FF` |

Тёмная тема:

| Роль | Значение |
| --- | --- |
| primary | `#A5C8FF` |
| on-primary | `#00325B` |
| primary-container | `#1B467D` |
| on-primary-container | `#D5E3FF` |
| secondary | `#BFC6DC` |
| secondary-container | `#3F4759` |
| on-secondary-container | `#DBE2F9` |
| tertiary | `#D8BDE3` |
| tertiary-container | `#523F5D` |
| on-tertiary-container | `#F2DAFF` |
| background / surface | `#111318` |
| on-background / on-surface | `#E2E2E9` |
| surface-variant | `#43474E` |
| on-surface-variant | `#C3C6CF` |
| surface-container-lowest | `#0C0E13` |
| surface-container-low | `#191C20` |
| surface-container | `#1D2024` |
| surface-container-high | `#272A2F` |
| surface-container-highest | `#32353A` |
| outline | `#8D9199` |
| outline-variant | `#43474E` |
| error | `#FFB4AB` |
| error-container | `#93000A` |
| inverse-surface | `#E2E2E9` |
| inverse-on-surface | `#2E3135` |
| inverse-primary | `#315E97` |

Правила:

- светлая тема по умолчанию, тёмная включается кнопкой и сохраняется в `localStorage`;
- `meta[name="theme-color"]` меняется вместе с темой;
- градиенты, `backdrop-filter`, декоративные тени и произвольные полупрозрачные поверхности не используем;
- цвет не несёт смысл в одиночку, активный пункт навигации получает индикатор, иконку FILL 1 и `aria-current`; для Yuna, Сетапа, Сетей и Поддержки кнопка «Ещё» получает класс `is-active`, а ссылки внутри sheet и меню — `aria-current="location"`.

### 4.2. Типографика

Шрифт: self-hosted Roboto Flex, variable, кириллица и латиница. Fallback: Roboto, system-ui, sans-serif. `font-display: swap`.

Используемые роли M3:

| Роль | Размер / интерлиньяж | Вес |
| --- | --- | --- |
| display-large | 57 / 64 | 400 baseline, 500 emphasized |
| headline-large | 32 / 40 | 400 baseline, 500 emphasized |
| headline-medium | 28 / 36 | 400 baseline, 500 emphasized |
| headline-small | 24 / 32 | 400 baseline, 500 emphasized |
| title-large | 22 / 28 | 400 baseline, 500 emphasized |
| title-medium | 16 / 24 | 500 baseline, 600 emphasized |
| title-small | 14 / 20 | 500 baseline, 600 emphasized |
| body-large | 16 / 24 | 400 |
| body-medium | 14 / 20 | 400 |
| body-small | 12 / 16 | 400 |
| label-large | 14 / 20 | 500 |
| label-medium | 12 / 16 | 500 |
| label-small | 11 / 16 | 500 |

Правила:

- заголовок hero использует Display Large Emphasized;
- заголовки секций используют Headline Medium;
- название проектов и карточек использует Title Medium;
- основной текст использует Body Large;
- подписи и чипы используют Label Large или Label Medium;
- трекинг берём из официальных токенов, не задаём вручную;
- для hero-вордмарка разрешён variable weight 700 как editorial treatment из гайда M3 по variable fonts;
- sentence case, без ALL CAPS;
- минимальный размер текста 12 px, основной 16 px.

### 4.3. Формы

Официальная шкала M3:

| Токен | Значение |
| --- | --- |
| none | 0 |
| extra-small | 4 px |
| small | 8 px |
| medium | 12 px |
| large | 16 px |
| large-increased | 20 px |
| extra-large | 28 px |
| extra-large-increased | 32 px |
| full | 9999 px |

Применение:

- hero-карточки: 32 px;
- крупные карточки: 28 px;
- обычные карточки: 20 px;
- list items: 16 px;
- поля и мелкие контейнеры: 12 px;
- кнопки, чипы, индикаторы навигации: full.

Арки, blob-формы и произвольные радиусы не используем.

### 4.4. Elevation и состояния

- Тональные поверхности вместо декоративных теней.
- Если нужна elevation, используем официальные уровни M3, без кастомных `box-shadow`.
- State layer: hover 8%, focus 10%, pressed 10%.
- Ripple на кнопках, чипах, карточках-ссылках, пунктах навигации.
- Focus ring: 2 px `primary`, offset 2 px.
- Touch-target не меньше 48 px.

### 4.5. Motion

- Easing: `cubic-bezier(0.2, 0, 0, 1)` для стандарта, `cubic-bezier(0.05, 0.7, 0.1, 1)` для decelerate.
- Длительности: 150 ms для микросостояний, 300 ms для bottom sheet и nav indicator, 400 ms для крупных переходов.
- Expressive spring для индикатора навигации и bottom sheet.
- `prefers-reduced-motion: reduce` отключает ripple, rotation цитат и крупные переходы.
- Никакого scroll-jacking и параллакса.

### 4.6. Иконки

Material Symbols Rounded, variable. FILL 0 в покое, FILL 1 в активном состоянии. Размеры 20, 24, 28 px. Иконки декоративные получают `aria-hidden="true"`.

## 5. Компоненты

### 5.1. Top app bar

Высота 64 px. Surface, без blur. Бренд слева, icon buttons справа. Кнопки 48×48. Меню открывается как M3 menu с elevation 2. На скролле бар остаётся на месте, фон меняется на `surface-container`.

### 5.2. Bottom navigation

Высота 80 px плюс safe area. 5 пунктов. Активный индикатор 64×32, `primary-container`. Иконка 24 px, label 12 px. `aria-current="location"` на активном пункте. Пятый пункт открывает bottom sheet.

### 5.3. Navigation rail

Ширина 80 px. 5 пунктов. Активный индикатор 56×32. Label 12 px. Rail стоит слева, контент получает отступ 80 px. Rail и bottom nav не показываются одновременно.

### 5.4. Modal bottom sheet

- верхние углы 28 px;
- drag handle 32×4;
- scrim `rgba(0,0,0,0.32)`;
- 4 list items с иконкой, заголовком и подписью;
- заголовок «Ещё», подпись «Разделы, которые не поместились в нижнюю панель»;
- закрытие по scrim, ESC и свайпу вниз;
- focus trap, возврат фокуса на кнопку «Ещё»;
- `role="dialog"`, `aria-modal="true"`, `aria-labelledby`.

### 5.5. Карточки

- filled: `surface-container`, без outline;
- outlined: `surface`, outline `outline-variant`;
- радиус 28 или 20 px;
- padding 20 px на мобильном, 24 px на десктопе;
- без теней;
- кликабельная карточка получает state layer и ripple;
- арт-карточка: 32 px, изображение с `object-fit: cover`, подпись Label Medium.

### 5.6. Кнопки

- filled: `primary`, `on-primary`;
- tonal: `secondary-container`, `on-secondary-container`;
- outlined: прозрачный фон, outline `outline`, текст `primary`;
- text: текст `primary`, без фона;
- высота 40 px, hero CTA 48 px;
- полный радиус;
- иконка 18 px;
- disabled: 38% opacity, без ripple.

### 5.7. Чипы

Высота 32 px, полный радиус, Label Large. Assist-чипы для статусов, filter-чипы для ролей. Роли проектов оформляются чипами, не самодельными badges.

### 5.8. Списки

List item высотой 56 или 72 px, радиус 16 px, padding 16 px. Ведущая иконка или аватар 40 px, заголовок Title Medium, подпись Body Small, трейлинг chevron. Кликабельный item получает state layer.

### 5.9. Snackbar

Inverse surface, текст Body Medium, действие Label Large, радиус 8 px, min-height 48 px. Показ 4 секунды. Для копирования: «Скопировано». Для ошибки: «Не удалось скопировать».

### 5.10. Theme toggle

Icon button 48×48, иконка `light_mode` / `dark_mode`, `aria-label="Переключить тему"`, `aria-pressed`. Переключение без перезагрузки.

### 5.11. Карточки данных

- now playing: обложка 64×64, радиус 12 px, заголовок Title Medium, артист Body Medium;
- Yuna counter: `tertiary-container`, число Display Medium, подпись Label Large;
- wallet tile: `surface-container`, заголовок Label Large, адрес Body Small, кнопка копирования;
- quote card: `surface-container`, текст Body Large, источник Label Medium.

## 6. Поведение и данные

- **Тема:** inline-скрипт в `<head>` читает `localStorage` и ставит `data-theme` до первой отрисовки. По умолчанию light.
- **Навигация:** `IntersectionObserver` обновляет активный пункт. Клик по пункту закрывает bottom sheet, скроллит к секции и ставит фокус на заголовок секции.
- **Bottom sheet:** открывается по «Ещё», блокирует скролл body, закрывается по ESC, scrim и свайпу. Фокус возвращается на кнопку.
- **stats.fm:** `fetch` раз в 5 минут, таймаут 10 секунд, кэш в `localStorage`, fallback без трека.
- **Часы:** `Intl.DateTimeFormat` с `Europe/Moscow`, обновление раз в секунду, остановка при скрытой вкладке.
- **Yuna:** дни от `2025-06-01T00:00:00+03:00`, обновление при загрузке и возврате на вкладку.
- **Цитаты:** массив, смена раз в 9 секунд, пауза при reduced motion, фокусе и скрытой вкладке.
- **Копирование:** `navigator.clipboard` с fallback через textarea, snackbar с результатом.
- **Ссылки:** внешние ссылки получают `target="_blank"` и `rel="noopener noreferrer"`.
- **Ошибки:** нет глобальных alert. Ошибка stats.fm показывается в карточке, ошибка копирования в snackbar.

## 7. Адаптивность

Breakpoints M3:

| Класс | Ширина | Сетка |
| --- | --- | --- |
| compact | < 600 px | 1 колонка, bottom nav |
| medium | 600–839 px | 2 колонки для контентных секций; hero остаётся одной колонкой с ограниченным артом; rail |
| expanded | 840–1199 px | section-specific сетки на 2–3 колонки, rail |
| large | >= 1200 px | section-specific сетки, rail, max-width 1100 px |

Правила:

- mobile-first CSS;
- отступы 16 px на compact, 24 px на medium, 32 px на expanded;
- gap 12 или 16 px;
- hero на compact: одна колонка, арт сверху, текстовая карточка с наездом -32 px;
- hero на medium (600–839 px): одна колонка с ограниченным артом, чтобы вордмарк и CTA оставались читаемыми;
- hero на expanded и large (840+ px): две колонки, текст слева, арт справа;
- на коротких телефонах арт hero ограничен: 240 px при высоте экрана до 820 px и 180 px при высоте до 740 px, CTA остаются над bottom nav;
- About, Work, Networks, Signals, Yuna, Setup и Support переходят на две колонки с 600 px там, где контент это выдерживает;
- кошельки Support: 2 колонки на medium, 3 на expanded и large;
- все изображения получают `width` и `height`, `max-width: 100%`;
- длинные адреса кошельков и ссылки не ломают layout, используем `overflow-wrap: anywhere`;
- safe-area для bottom nav и bottom sheet;
- нет горизонтального скролла на 360 px.

## 8. Производительность

- Убрать canvas, preloader, blur и тяжёлые тени.
- Self-host Roboto Flex variable и Material Symbols Rounded. Subset иконок до используемого набора.
- Preload Roboto Flex и hero-изображение.
- Hero: `<picture>` с WebP и JPEG fallback, `fetchpriority="high"`, `decoding="async"`.
- Остальные изображения: `loading="lazy"`, `decoding="async"`, размеры.
- JS: один deferred-файл, без библиотек.
- CSS: один критический файл токенов и компонентов, без внешних CSS-импортов.
- stats.fm: кэш, таймаут, без блокировки первого рендера.
- Цели: Lighthouse mobile 90+, LCP < 2.5 s, CLS < 0.1, INP < 200 ms.

## 9. Доступность

- `lang="ru"`.
- Семантические `header`, `nav`, `main`, `section`, `footer`.
- Один `h1` на странице, заголовки секций `h2`, карточки `h3`.
- Skip link «Перейти к содержанию».
- Кнопки и ссылки вместо `div` с `role="button"`.
- `aria-current="location"` для активной секции.
- Bottom sheet и меню: ARIA, focus trap, ESC, возврат фокуса.
- `aria-expanded` для кнопок, открывающих меню и sheet.
- `aria-live="polite"` для snackbar.
- Контраст AA, включая текст на `primary-container` и `tertiary-container`.
- Touch-target 48×48.
- `prefers-reduced-motion`.
- Проверка клавиатурой: Tab, Shift+Tab, Enter, Space, Escape.
- Изображения с осмысленным `alt`; декоративные с `alt=""`.

## 10. SEO и метаданные

- `<title>Yui Titov / Falkorq</title>`.
- Description: «Yui Titov. Сообщества, перевод манги и личные инструменты. Москва.»
- Open Graph и Twitter Card, изображение 1200×630 обновить под новый дизайн.
- `link rel="canonical"` на `https://falkorq.moe/`.
- `theme-color` для light и dark.
- Favicon остаётся.
- JSON-LD `Person` с именем, ссылками на Telegram, GitHub, stats.fm.
- `og:locale` = `ru_RU`.

## 11. Файлы

- `index.html`: новая семантическая разметка.
- `css/tokens.css`: M3-токены, light/dark.
- `css/fonts.css`: self-hosted Roboto Flex и Material Symbols.
- `css/base.css`: reset, типографика, layout, утилиты.
- `css/components.css`: top app bar, nav, sheet, cards, buttons, chips, lists, snackbar.
- `css/sections.css`: hero, about, work, yuna, signals, setup, networks, support, footer.
- `js/main.js`: тема, навигация, sheet, ripple, копирование, stats.fm, часы, Yuna, цитаты.
- `assets/`: существующие изображения, новые WebP-варианты, шрифты.
- `README.md` и `docs/DEVELOPMENT.md`: обновить под новую архитектуру.

Старые `style.css`, `personal.css` и `script.js` заменяются новыми файлами. Старые шрифты и неиспользуемые ассеты не удаляем без отдельного согласования.

## 12. Проверка

- 375×667, 360×740, 390×760, 390×844, 768×1024, 1280×800.
- Chrome, Safari и Firefox: Chrome в mobile/desktop, WebKit и Firefox в `@compat`-проектах.
- 200% zoom: прокси-viewport 640×800.
- Светлая и тёмная темы.
- Клавиатура: skip link, меню, bottom sheet, фокус, порядок nav до main.
- Lighthouse mobile.
- HTML validation.
- Консоль без ошибок.
- Все ссылки и кошельки совпадают с текущим сайтом.
- Discord `nyuriri`, email `qq@nyaaa.moe`, GitHub доступны.
- stats.fm: успешный ответ, кэш, ошибка.
- Копирование: успех и отказ.
- Проверка `prefers-reduced-motion`.
- Проверка 200% zoom.

## 13. Открытые вопросы

- URL GitHub подтвердить: `https://github.com/Falkorq`.
- Проверить актуальность Telegram-ссылок, TikTok и Instagram.
- Проверить, что адреса кошельков не изменились.
- Владелец сайта вычитывает русские тексты перед релизом.
