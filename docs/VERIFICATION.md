# Проверка falkorq.moe

## 22 декабря 2026

В Chromium проверены обе темы и реакции кота на мышь, касание и клавиатуру.
При уменьшении движения кот перестаёт следить за курсором и моргать,
а на циферблате скрывается секундная стрелка. На ширинах 360 и 390 px
после первого перехода в «Работы» видна карточка Astrea Hub целиком.
В предпросмотре ссылки 1200×630 и рядом с возрастом указан март.

В Chromium, WebKit и Firefox на 393×814 панель «Ещё» выезжает снизу
без отскока. При открытии диалог и страница сохраняют позицию прокрутки.
Проверены быстрое закрытие, свайп за ручку и выбор раздела в альбомной
ориентации. В мобильном Chromium системная подсветка прозрачна во всех
кнопках и ссылках, включая вложенные иконки, в обеих темах.

Все 166 тестов Playwright прошли, включая проверки axe в обеих темах,
навигацию, WebKit и Firefox. HTML и синтаксис JavaScript проверены.
В локальном Chromium на 390×844 с замедлением CPU в 4 раза измерены
LCP 0,95 с и CLS 0 при загрузке. Проверки телефонов проводились в эмуляторе.

## 28 ноября 2026

> Актуальная проверка после мобильной динамики:
> [VERIFICATION-2026-11-30.md](VERIFICATION-2026-11-30.md).

Ветка `expressive-2026-11`, worktree
`F:\projects\sites\falkorq.moe-expressive`. Оригинальный репозиторий не
менялся до мержа.

## Среда

| Что | Значение |
| --- | --- |
| ОС | Windows, PowerShell |
| Node | 24.22.3 portable (`.tools/node-v24.22.3-win-x64`) |
| Playwright | 1.55, Chromium 156, WebKit 27.2, Firefox 157 |
| Lighthouse | 13.6, Chrome 156 headless |
| Сервер | `scripts/serve.mjs`, Brotli/gzip, `http://127.0.0.1:8767/` |
| Дата | 28.11.2026 |

## Гейты

| Команда | Результат |
| --- | --- |
| `npm run build:css` | `css/site.css: 101262 bytes from 5 sources` |
| `node --check js/main.js` | 0 ошибок |
| `npm run validate:html` | 0 ошибок |
| `npm test` | **146 passed, 0 failed** (2.5 min) |

Проекты Playwright в прогоне: `mobile` (Pixel 7), `desktop` (1280×800),
`compat-webkit`, `compat-firefox`. Покрытие и состав тестов — в
`docs/DEVELOPMENT.md` и `tests/`.

## Lighthouse

Финальный прогон, mobile, local Brotli (`lighthouse-final3.json`):

| Категория | Балл |
| --- | --- |
| Performance | **98** |
| Accessibility | **100** |
| Best Practices | **100** |
| SEO | **100** |

| Метрика | Значение |
| --- | --- |
| FCP | 0.8 s |
| LCP | 0.8 s |
| TBT | 160 ms |
| CLS | 0 |
| Speed Index | 2.1 s |
| Time to Interactive | 1.9 s |
| Transfer | 257 KiB |

Предыдущие прогоны с близким кодом: Performance **100** (LCP 0.9 s,
TBT 70 ms) и **99** (LCP 0.8 s, TBT 110 ms), 257–260 KiB. Разница —
обычный разброс Lighthouse.
LCP-элемент: текст био в блоке «Обо мне», он виден при первом рендере.
Портрет и декор ниже/сбоку не задерживают LCP. GitHub-агрегат
загружается после `load` и не участвует в LCP.

## Доступность

- `axe-core` через `@axe-core/playwright`: **0 violations** в шести
  сценариях: mobile/desktop × light/dark + mobile More sheet + desktop
  More menu.
- Проверены skip link, имена интерактивных элементов, native dialog,
  focus ring 3 px, FILL 1, `aria-current`, клавиатура меню и вкладок,
  snackbar `role=status` и возврат фокуса.
- Reduced motion: hero/about видимы, бесконечные анимации выключены,
  sheet закрывается без задержки.

## Адаптивность

- Нет горизонтального overflow на 360, 390, 768, 1280.
- Hero CTA выше нижней панели на 360×640, 375×667, 390×844.
- Скриншоты: `docs/screenshots/` — mobile/desktop в light/dark, about,
  work, support и signals (reduced motion, чтобы весь контент был виден).
- WebKit и Firefox проходят compat-набор: загрузка, темы, sheet, rail,
  меню, clip-path, вкладки.

## Что проверено вручную

- Переключение темы (View Transition и reduced-motion fallback),
  `theme-color`, `localStorage`.
- Bottom nav, rail, app menu, More sheet, More menu; Escape, scrim,
  возврат фокуса, drag-to-dismiss.
- Переходы по якорям: hash, smooth scroll, фокус заголовка, scrollspy,
  secondary-секции → «Ещё».
- Вкладки сетапа: клик, ArrowLeft/Right, Home/End, spring-индикатор.
- Компактная поддержка: выбор TON/USDT TON/TRC20/ETH/BNB/SOL, смена
  полного адреса и `data-copy`, `aria-pressed`, live-статус, копирование,
  два инвойса, высота блока < 560 px на 390.
- Copy: TON, Discord, почта; snackbar, check_circle, восстановление фокуса.
- stats.fm: успех, ошибка, кэш. GitHub: агрегат `data/github.json`,
  публичный fallback с байтами языков, 403/ошибка, кэш, подпись scope.
- Часы Москвы, счётчик Yuna, цитата, reduced motion.
- OG-обложка 1200×630, favicon и apple-touch 512/180.

## Ограничения

- Нет физического iPhone/Android в этой сессии: проверка через
  Playwright WebKit/Chromium и Lighthouse mobile emulation.
- stats.fm и GitHub в тестах замоканы; реальные API могут отдавать
  rate-limit. В этом случае карточки показывают fallback, а не ломают
  страницу.
- Приватные репозитории нельзя прочитать из браузера без токена.
  `GH_LANGUAGES_TOKEN` добавлен в GitHub Secrets, а `data/github.json`
  обновлён авторизованным GraphQL-запросом: Python 45.8 %, TypeScript
  37.2 %, JavaScript 7.1 %, CSS 5.5 %, HTML 3 %, Shell 1.2 %, другие
  0.2 %. В файле только языки, байты, проценты, цвета и публичные
  счётчики; имён и кода приватных репо там нет.
- Первый запуск workflow **Refresh GitHub languages** не стартовал:
  GitHub вернул ошибку биллинга Actions («recent account payments have
  failed or spending limit needs to be increased»). Данные собраны тем же
  read-only токеном вручную. После решения вопроса с биллингом workflow
  можно запустить повторно — он перезапишет файл тем же безопасным
  агрегатом.
- Lighthouse запускался на локальном Brotli-сервере; на проде нужен
  Brotli/gzip. Без сжатия балл будет ниже.
- `content-visibility: auto` поддерживается современными браузерами;
  в старых секции просто рендерятся целиком.
- Full-page screenshot без прокрутки может показывать пустые секции:
  это reveal/content-visibility, а не пропавший контент. Прокрутка и
  тесты это подтверждают.

## Что сделать после ревью

1. Добавить `GH_LANGUAGES_TOKEN` и запустить workflow, затем проверить
   `scope: "all"` и TypeScript-долю в карточке.
2. Проверить на реальном телефоне (iOS Safari + Android Chrome).
3. Обновить `?v=20261127-1` при выкатке.
4. Прогнать Lighthouse на проде после включения Brotli.
5. Записать финальные прод-числа сюда.
