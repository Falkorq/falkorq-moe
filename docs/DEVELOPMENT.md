# Разработка falkorq.moe (Material Design 3)

## Архитектура Google Material Design 3 (MD3)

Сайт реализован строго по спецификациям [Google Material 3](https://m3.material.io/):

1. **Цветовая система (Tonal Palettes & Dynamic Color)**:
   - Цветовые роли объявлены через CSS переменные стандарта M3 (`--md-sys-color-primary`, `secondary`, `tertiary`, `surface`, `surface-container-low/lowest/high/highest`, `outline`, `outline-variant` и др.).
   - Полноценная поддержка двух режимов: **Dark Theme** (по умолчанию для атмосферы Falkorq) и **Light Theme**. Переключение мгновенно обновляет атрибут `data-theme` на элементе `<html>` и мета-тег `theme-color`.

2. **Типографическая шкала (Google M3 Type Scale)**:
   - Иерархия: Display (Large/Medium/Small), Headline (Large/Medium/Small), Title (Large/Medium/Small), Body (Large/Medium/Small) и Label (Large/Medium/Small).
   - Основной шрифт — **Roboto** (Google Font) с бесшовным локальным фоллбэком на IBM Plex Sans.
   - Иконки — официальные **Material Symbols Rounded** (`material-symbols-rounded`).

3. **Форма и скругления (Shape Tokens)**:
   - Extra-small (4px), Small (8px: чипы, снэкбар), Medium (12px: карточки списков), Large (16px: стандартные карточки, FAB), Extra-large (28px: арт-карточки), Full (9999px: кнопки, пилюли навигации).

4. **Уровни возвышения (Elevation & Shadows)**:
   - Уровни с 0 по 5 с математически точными параметрами тени и тонального наложения контейнеров.

5. **Интерактивные состояния и Ripple**:
   - Полноценная реализация M3 Ink Ripple через событие `pointerdown`.
   - Прозрачности слоев состояний: Hover (8%), Focus (12%), Pressed (12%).

6. **Компоненты интерфейса**:
   - **M3 Top App Bar**: умный фиксированный бар со сменой фона и уровня возвышения при скролле.
   - **M3 Bottom Navigation Bar**: адаптивный мобильный бар высотой 80dp с активным индикатором-пилюлей.
   - **M3 Cards**: Elevated, Filled, Outlined карточки.
   - **M3 Buttons**: Filled, Elevated, Tonal, Outlined, Text, Icon Buttons.
   - **M3 Chips**: Assist и Filter чипы.
   - **M3 Floating Action Button (FAB)**: кнопка быстрого возврата наверх.
   - **M3 Floating Snackbar**: плавающее уведомление о копировании с кнопкой действия.

## Запуск

Из корня репозитория запусти `python -m http.server 8765` и открой http://localhost:8765/.
Сборка и установка пакетов не требуются.

## Проверка изменений

- Проверь работу переключателя темы (Тёмная / Светлая) в шапке сайта.
- Проверь плавность эффекта Ink Ripple при нажатии на карточки, чипы и кнопки.
- Убедись, что на десктопе отображаются вкладки в шапке, а на экранах `< 840px` плавно включается нижний M3 Navigation Bar.
- Проверь загрузку трека из stats.fm и его отображение в карточке и в шапке.
- Проверь копирование адресов кошельков и появление M3 Snackbar.
- Убедись в консоли браузера в отсутствии ошибок (`Console logs: []`).
