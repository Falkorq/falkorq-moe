# Проверка falkorq.moe: мобильная динамика, 30 ноября 2026

## Среда

| Что | Значение |
| --- | --- |
| ОС | Windows, PowerShell |
| Node | 24.22.3 portable (`C:\Users\yui\.dsh\...\node.exe`) |
| Playwright | 1.55, Chromium, WebKit, Firefox |
| Сервер | `python -m http.server 8765` |
| Дата | 30.11.2026 |

## Гейты

| Команда | Результат |
| --- | --- |
| `node scripts/build-css.mjs` | `css/site.css: 110388 bytes from 5 sources` |
| `node --check js/main.js` | 0 ошибок |
| `node node_modules/html-validate/bin/html-validate.mjs index.html` | 0 ошибок |
| Playwright, все проекты | **158 passed, 0 failed** (2.7 min) |

Проекты: `mobile` (Pixel 7), `desktop` (1280×800), `compat-webkit`,
`compat-firefox`. `tests/mobile-dynamics.spec.js` проверяет авто-скрытие
нижней панели, свайп-ленты работ и boop; `tests/gestures.spec.js` —
свайпы вкладок/цитаты и long-press копирование.

## Производительность

Локальный Chromium, Pixel 7, CPU throttle 4×, без сжатия:

| Метрика | Значение |
| --- | --- |
| CLS на загрузке, счётчиках и после скролла | **0** |
| LCP | **1.23 s** |
| Длинные задачи | 1–2, в основном парсинг/инициализация |

Lighthouse в этой сессии не запускался: нужен локальный Brotli-сервер
(`node scripts/serve.mjs`) и отдельный прогон. CLS не вырос благодаря
зарезервированной ширине счётчика Yuna и анимациям только на
`transform`/`opacity`.

## Что проверено вручную

- Нижняя панель прячется при touch/wheel-скролле вниз и возвращается
  при скролле вверх, у фокуса, у низа страницы и после перехода по
  якорю; `inert` снимается.
- Свайп-ленты работ: карточки листаются, следующая выглядывает,
  прогресс доходит до 100 %, клавиатурный фокус на ленте.
- Boop: «meow.» → «nya~», пять сердец, live-region, haptic-guard,
  повторное нажатие после кулдауна.
- Yuna и цифры 5 / 30K+ / 3: count-up при входе в кадр, ширина числа
  не двигает подпись.
- Свайпы: вкладки сетапа, цитата; long-press адреса кошелька копирует.
- Haptics: нижняя панель, вкладки, выбор сети, успешное копирование;
  только coarse pointer.
- Reduced motion: нет амбиента, scroll-анимаций, сердец и скрытия
  панели; Yuna и цифры сразу финальные, haptics выключены.
- Тёмная тема, View Transition, вкладки, sheet, копирование и данные
  stats.fm/GitHub — без регрессий (существующие тесты).
- Горизонтального overflow страницы нет на 360, 390, 768, 1280.

## Ограничения

- Нет физического iPhone/Android: только Playwright + Chromium CDP.
- Haptics проверены только кодом и guard-условиями, не на реальном Android.
- `site.webmanifest` проверен как JSON и по наличию иконок, но
  установка на домашний экран на реальном телефоне не проверялась.
- Lighthouse и продовый Brotli не перепроверены.
