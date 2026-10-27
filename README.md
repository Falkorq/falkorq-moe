[![falkorq.moe — личное пространство](docs/cover.svg)](https://falkorq.moe/)

<p align="center">
  <a href="https://falkorq.moe/"><strong>Открыть сайт</strong></a> ·
  <a href="#локальный-запуск">Запустить локально</a> ·
  <a href="docs/DEVELOPMENT.md">Документация</a>
</p>

# falkorq.moe

Личное пространство Yui / Falkorq: сообщества, перевод манги, фотография, музыка и сетап. Интерфейс полностью переработан в дизайн-системе **Google Material Design 3 (Material You / MD3)** строго по официальным спецификациям Google.

## Material Design 3 (MD3) особенности

- **Динамическая дизайн-система Google Material 3**: строгая система токенов (`--md-sys-color-*`, `--md-sys-shape-*`, `--md-sys-elevation-*`, `--md-sys-typescale-*`).
- **Тёмная и Светлая темы (Material You)**: поддержка переключения тем с сохранением в `localStorage`, гармоничная тональная палитра (Primary Cyan/Blue, Secondary Slate/Periwinkle, Tertiary Lavender/Plum).
- **M3 Top App Bar**: умное возвышение (scroll elevation) до 2 уровня при скролле, живые часы Москвы, чип текущего трека и переключатель тем.
- **Адаптивная навигация**: на десктопе — M3 Navigation Tabs с активным индикатором-пилюлей; на мобильных устройствах — официальный M3 Bottom Navigation Bar высотой 80dp с иконками и пилюлями.
- **Компоненты Google M3**: карточки (Elevated, Filled, Outlined), кнопки (Filled, Tonal, Outlined, Text), чипы (Assist, Filter), FAB (Floating Action Button) и M3 Snackbar.
- **M3 Ink Ripple**: физически точный эффект расходящейся волны (Material Ripple) на всех кликабельных элементах.
- **Иконография**: официальные скруглённые иконки Google Material Symbols Rounded с переключением состояний заливки (`FILL` 0 / 1).
- **Живая телеметрия**: трек из stats.fm с локальным кэшированием, счётчик дней Yuna, ротация цитат и мгновенное копирование криптокошельков с обратной связью через M3 Snackbar.

## Без сборки

**HTML5 · CSS3 (MD3 Tokens) · Vanilla JS · stats.fm API**

Чистый статический веб-проект без npm-зависимостей и бандлеров.

| Файл | Назначение |
| --- | --- |
| `index.html` | Семантическая разметка компонентов Material Design 3 |
| `style.css` | Полная дизайн-система Google Material 3: токены, типографика, состояния, компоненты |
| `personal.css` | Специфичные сетки разделов, арт-карточки и оформление Falkorq |
| `fonts.css` | Material Symbols Rounded, Roboto и резервные шрифты |
| `script.js` | Движок тем, Material Ripple, M3 навигация, stats.fm, часы и Snackbar |
| `assets/` | Иллюстрации Vanilla и файлы локальных шрифтов |

## Локальный запуск

Из корня репозитория:

```sh
python -m http.server 8765
```

Открой [localhost:8765](http://localhost:8765/). Установка пакетов и сборка не нужны.

Подробное описание архитектуры токенов и тестирования приведено в [документации разработки](docs/DEVELOPMENT.md).

---

[nyaaa.moe](https://nyaaa.moe/) — ещё один проект: кошачьи тесты, переводчик и кафе La Soleil.
