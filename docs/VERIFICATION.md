# Проверка falkorq.moe: 27 ноября 2026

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
| Дата | 27.11.2026 |

## Гейты

| Команда | Результат |
| --- | --- |
| `npm run build:css` | `css/site.css: 99160 bytes from 5 sources` |
| `node --check js/main.js` | 0 ошибок |
| `npm run validate:html` | 0 ошибок |
| `npm test` | **144 passed, 0 failed** (2.4 min) |

Проекты Playwright в прогоне: `mobile` (Pixel 7), `desktop` (1280×800),
`compat-webkit`, `compat-firefox`. Покрытие и состав тестов — в
`docs/DEVELOPMENT.md` и `tests/`.

## Lighthouse

Финальный прогон, mobile, local Brotli (`lighthouse-final2.json`):

| Категория | Балл |
| --- | --- |
| Performance | **99** |
| Accessibility | **100** |
| Best Practices | **100** |
| SEO | **100** |

| Метрика | Значение |
| --- | --- |
| FCP | 0.8 s |
| LCP | 0.8 s |
| TBT | 110 ms |
| CLS | 0 |
| Speed Index | 2.1 s |
| Time to Interactive | 1.9 s |
| Transfer | 260 KiB |

Предыдущий прогон с тем же кодом и сервером: Performance **100**, LCP
0.9 s, TBT 70 ms, CLS 0, 260 KiB. Разница — обычный разброс Lighthouse.
LCP-элемент: текст био в блоке «Обо мне», он виден при первом рендере.
Портрет и декор ниже/сбоку не задерживают LCP.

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
- Скриншоты: `docs/screenshots/` — mobile/desktop в light/dark, а также
  about и work на mobile (reduced motion, чтобы весь контент был виден).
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
- Copy: TON, Discord, почта; snackbar, check_circle, восстановление фокуса.
- stats.fm: успех, ошибка, кэш. GitHub: успех, 403/ошибка, языки, кэш.
- Часы Москвы, счётчик Yuna, цитата, reduced motion.
- OG-обложка 1200×630, favicon и apple-touch 512/180.

## Ограничения

- Нет физического iPhone/Android в этой сессии: проверка через
  Playwright WebKit/Chromium и Lighthouse mobile emulation.
- stats.fm и GitHub в тестах замоканы; реальные API могут отдавать
  rate-limit. В этом случае карточки показывают fallback, а не ломают
  страницу.
- Lighthouse запускался на локальном Brotli-сервере; на проде нужен
  Brotli/gzip. Без сжатия балл будет ниже.
- `content-visibility: auto` поддерживается современными браузерами;
  в старых секции просто рендерятся целиком.
- Full-page screenshot без прокрутки может показывать пустые секции:
  это reveal/content-visibility, а не пропавший контент. Прокрутка и
  тесты это подтверждают.

## Что сделать после ревью

1. Проверить на реальном телефоне (iOS Safari + Android Chrome).
2. Обновить `?v=20261127-1` при выкатке.
3. Прогнать Lighthouse на проде после включения Brotli.
4. Записать финальные прод-числа сюда.
