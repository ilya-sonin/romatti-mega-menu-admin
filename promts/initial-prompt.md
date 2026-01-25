# Romatti Mega Menu - Admin Panel Initial Prompt

## Описание проекта

Админ-панель для управления мега-меню сайта Romatti. Представляет собой SPA (Single Page Application) на чистом JavaScript (ES6 modules) для редактирования структурированных данных меню, которые хранятся в JSON формате и будут интегрированы в Bitrix CMS.

## Архитектура проекта

### Общая структура

```
romatti-mega-menu-admin/
├── index.html              # Главная страница приложения
├── package.json            # Конфигурация npm (только для dev-сервера)
├── styles/                 # CSS модули (модульная архитектура)
│   ├── main.css           # Точка входа, импортирует все модули
│   ├── variables.css      # CSS переменные (цвета, размеры, тени)
│   ├── base.css           # Базовые стили, кнопки, анимации
│   ├── header.css         # Стили шапки приложения
│   ├── sidebar.css        # Стили бокового меню навигации
│   ├── forms.css          # Стили форм и полей ввода
│   ├── modal.css          # Модальные окна и табы
│   ├── notification.css   # Уведомления (toast)
│   └── categories.css     # Карточки категорий
├── js/                    # JavaScript модули (ES6)
│   ├── main.js           # Точка входа, инициализация приложения
│   ├── config.js         # Конфигурация (пути, настройки API)
│   ├── data-manager.js   # Управление данными (CRUD операции)
│   ├── validator.js      # Валидация данных по схеме
│   ├── ui-controller.js  # Управление UI (модалки, уведомления)
│   ├── category-editor.js # Редактор категорий меню
│   ├── promo-editor.js   # Редактор промо-блока
│   └── footer-editor.js  # Редактор футера
└── promts/
    └── initial-prompt.md  # Этот файл
```

---

## Структура данных меню

### Корневой объект

```json
{
  "categories": [...],  // Массив категорий меню (1-10 элементов)
  "promo": {...},       // Общий промо-блок
  "footer": {...}       // Футер меню
}
```

---

## Категории меню (categories)

Категория представляет собой элемент мега-меню с иконкой, заголовком и контентом.

### Базовые поля категории

| Поле | Тип | Обязательное | Описание |
|------|-----|--------------|----------|
| `id` | string | ✅ | Уникальный идентификатор (только латиница, дефисы, подчеркивания) |
| `icon` | string | ✅ | Путь к иконке (должен начинаться с `assets/`) |
| `title` | string | ✅ | Заголовок с HTML (может содержать `<br>`) |
| `titlePlain` | string | ✅ | Текстовая версия заголовка без HTML |
| `url` | string | ❌ | Ссылка на страницу категории (делает заголовок кликабельным) |

### Контент категории (два формата)

Категория может иметь контент в двух форматах (взаимоисключающие):

#### Формат 1: Простые ссылки (links)

Массив простых ссылок:

```json
"links": [
  { "text": "Название ссылки", "url": "/path" }
]
```

**Когда использовать**: Простой список ссылок без группировки.

#### Формат 2: Блоки контента (contentBlocks)

Массив структурированных блоков контента:

```json
"contentBlocks": [
  {
    "type": "main",           // Тип блока
    "title": "Заголовок",     // Заголовок блока
    "items": [...],           // Элементы блока
    "allLink": {...}          // Опционально: ссылка "Все..."
  }
]
```

**Когда использовать**: Когда нужна группировка и разные типы отображения элементов.

---

### Типы блоков контента (contentBlocks)

#### 1. Type: "main" - Основные ссылки

Обычный список ссылок.

**Структура элемента**:
```json
{
  "text": "Название",
  "url": "/path"
}
```

**Пример блока**:
```json
{
  "type": "main",
  "title": "Основные по типу",
  "items": [
    { "text": "Подвесные светильники", "url": "#" },
    { "text": "Люстры", "url": "#" }
  ]
}
```

---

#### 2. Type: "special" - Специальные разделы

Аналогично "main", но семантически отделен.

**Структура**: та же, что у "main"

**Пример**:
```json
{
  "type": "special",
  "title": "Специальные разделы",
  "items": [
    { "text": "Освещение для HoReCa", "url": "#" },
    { "text": "Комплектующие", "url": "#" }
  ]
}
```

---

#### 3. Type: "collections" - Коллекции

Элементы с названием и стилем коллекции.

**Структура элемента**:
```json
{
  "name": "AURA",           // Название коллекции
  "style": "Modern",        // Стиль коллекции
  "url": "/collection/aura"
}
```

**Дополнительно**: Может содержать поле `allLink` для ссылки "Все коллекции".

**Пример блока**:
```json
{
  "type": "collections",
  "title": "Коллекции освещения",
  "items": [
    { "name": "AURA", "style": "Modern", "url": "#" },
    { "name": "LINEA", "style": "Minimal", "url": "#" }
  ],
  "allLink": {
    "text": "Все коллекции освещения",
    "url": "/collections"
  }
}
```

---

#### 4. Type: "styles" - Стили

Элементы со встроенными разделителями для inline-отображения.

**Структура элемента**:
```json
{
  "text": "Современный",
  "url": "/style/modern",
  "separator": "·"          // Опционально: разделитель (обычно "·")
}
```

**Дополнительно**: Может содержать поле `allLink`.

**Пример блока**:
```json
{
  "type": "styles",
  "title": "По стилям",
  "items": [
    { "text": "Современный", "url": "#", "separator": "·" },
    { "text": "Лофт", "url": "#", "separator": "·" },
    { "text": "Скандинавский", "url": "#" }
  ]
}
```

---

### Специфичная промо-зона (rightPromo)

Опциональный блок, который отображается справа от контента категории. Если не указан, используется общая `promo`.

**Структура**:
```json
{
  "image": "assets/promo-image.svg",    // Опционально
  "blobDecoration": "assets/blob.svg",  // Опционально
  "title": "Заголовок",
  "subtitle": "Подзаголовок",           // Опционально
  "features": [
    "Преимущество 1",
    "Преимущество 2"
  ],
  "button": {
    "text": "Текст кнопки",
    "url": "/action"
  },
  "microtext": "Мелкий текст"           // Опционально
}
```

**Пример с изображением**:
```json
{
  "image": "assets/promo-custom.svg",
  "blobDecoration": "assets/blob-decoration.svg",
  "title": "Индивидуальное изготовление освещения",
  "subtitle": "Производим светильники по вашему дизайн-проекту",
  "features": [
    "Собственное производство Romatti",
    "Работа с дизайн-проектами",
    "HoReCa и частные интерьеры"
  ],
  "button": {
    "text": "Прислать проект",
    "url": "#"
  },
  "microtext": "PDF / · ответ 1 рабочий день"
}
```

**Пример без изображения (только текст)**:
```json
{
  "title": "Индивидуальное изготовление",
  "subtitle": "Производим по вашему проекту",
  "features": [
    "Собственное производство"
  ],
  "button": {
    "text": "Прислать проект",
    "url": "#"
  }
}
```

---

## Общий промо-блок (promo)

Используется для категорий без `rightPromo`.

**Структура**:
```json
{
  "image": "assets/promo-image.svg",
  "blobDecoration": "assets/blob-decoration.svg",
  "title": "Заголовок",
  "features": ["Преимущество 1", "Преимущество 2"],
  "button": {
    "text": "Текст кнопки",
    "url": "/action"
  }
}
```

---

## Футер меню (footer)

**Структура**:
```json
{
  "left": [
    { "text": "Ссылка 1", "url": "#" }
  ],
  "right": [
    { "text": "Ссылка 2", "url": "#" }
  ]
}
```

---

## JavaScript модули

### 1. main.js - Точка входа

**Назначение**: Инициализация приложения, координация модулей.

**Ключевые методы**:
- `init()` - инициализация приложения
- `setupEventListeners()` - подключение обработчиков
- `loadInitialData()` - загрузка данных из JSON
- `initializeEditors()` - создание редакторов
- `switchTab(tabName)` - переключение вкладок
- `save()` - сохранение данных

**Зависимости**: DataManager, UIController, CategoryEditor, PromoEditor, FooterEditor

---

### 2. data-manager.js - Управление данными

**Назначение**: Централизованное управление данными меню, CRUD операции.

**Структура данных**:
```javascript
{
  categories: [],
  promo: {...},
  footer: {...}
}
```

**Ключевые методы**:
- `loadData()` - загрузка из JSON файла
- `getData()` / `setData()` - геттер/сеттер
- `getCategories()` / `setCategories()` - работа с категориями
- `addCategory(category)` - добавление категории
- `updateCategory(index, category)` - обновление
- `deleteCategory(index)` - удаление
- `moveCategory(fromIndex, toIndex)` - изменение порядка
- `getPromo()` / `setPromo()` - работа с промо
- `getFooter()` / `setFooter()` - работа с футером
- `validate()` - валидация данных
- `saveData()` - сохранение (для интеграции с API)

**Интеграция с Bitrix**:
Метод `saveData()` готов для интеграции - нужно заменить заглушку на реальный API вызов.

---

### 3. validator.js - Валидация

**Назначение**: Проверка корректности структуры данных.

**Метод**: `validate(data)` - возвращает `{ valid: boolean, errors: [] }`

**Проверки**:
- Наличие обязательных полей
- Типы данных
- Паттерны (ID категорий, пути к файлам)
- Уникальность ID категорий
- Минимальное/максимальное количество элементов
- Взаимоисключающие поля (links vs contentBlocks)
- Структура вложенных объектов (contentBlocks, rightPromo)

---

### 4. ui-controller.js - Управление UI

**Назначение**: Утилиты для работы с интерфейсом.

**Методы**:
- `showNotification(message, type)` - показ уведомлений
- `showModal(modalId)` - открыть модальное окно
- `hideModal(modalId)` - закрыть модальное окно
- `createElement(tag, className, content)` - создание элементов
- `createSVG(pathData, size)` - создание SVG иконок

---

### 5. category-editor.js - Редактор категорий

**Назначение**: Полное управление категориями меню.

**Ключевые возможности**:
- Отображение списка категорий (карточки)
- Drag-and-drop для изменения порядка
- Модальное окно редактирования с 3 вкладками:
  1. **Основное** - ID, иконка, заголовки, URL
  2. **Контент** - переключение links/contentBlocks
  3. **Промо-зона** - опциональная rightPromo

**Ключевые методы**:
- `render()` - отрисовка списка категорий
- `createCategoryCard(category, index)` - создание карточки
- `openAddModal()` - открыть модалку добавления
- `editCategory(index)` - редактирование категории
- `deleteCategory(index)` - удаление с подтверждением
- `handleSubmit(e)` - сохранение категории
- `switchModalTab(tabName)` - переключение вкладок модалки
- `switchContentFormat(format)` - переключение links/contentBlocks

**Работа с contentBlocks**:
- `addContentBlock(blockData)` - добавление блока
- `addBlockItem(blockEl, type, itemData)` - добавление элемента в блок
- `collectContentBlocks()` - сбор данных из формы
- `collectBlockItem(type, itemEl)` - сбор данных элемента

**Работа с rightPromo**:
- `addRightPromoFeature(value)` - добавление преимущества
- `collectRightPromo()` - сбор данных промо-зоны

**Drag-and-drop**:
- `handleDragStart()` - начало перетаскивания
- `handleDragOver()` - наведение
- `handleDrop()` - отпускание
- `handleDragEnd()` - завершение

---

### 6. promo-editor.js - Редактор промо-блока

**Назначение**: Редактирование общего промо-блока.

**Особенности**:
- Автосохранение (debounce 500ms)
- Динамическое добавление/удаление преимуществ

**Методы**:
- `render()` - отрисовка формы
- `addFeatureField(value)` - добавление поля преимущества
- `savePromo()` - сохранение с автодебаунсом

---

### 7. footer-editor.js - Редактор футера

**Назначение**: Редактирование ссылок футера (левая/правая части).

**Особенности**:
- Автосохранение (debounce 500ms)
- Отдельное управление левой и правой частями

**Методы**:
- `render()` - отрисовка формы
- `renderFooterLinks(side, links)` - отрисовка ссылок
- `addFooterLink(side, text, url, index)` - добавление ссылки
- `saveFooter()` - сохранение с автодебаунсом

---

## CSS архитектура

### Модульный подход

Каждый модуль отвечает за свою часть интерфейса. Импорт в `main.css`:

```css
@import url('./variables.css');
@import url('./base.css');
@import url('./header.css');
@import url('./sidebar.css');
@import url('./forms.css');
@import url('./modal.css');
@import url('./notification.css');
@import url('./categories.css');
```

### Префикс классов

Специфичные классы не используют префикс, так как админка изолирована.

### CSS переменные (variables.css)

```css
--color-primary: #ffdd2d;         /* Желтый акцент */
--color-black: #1d1d1e;           /* Основной черный */
--color-white: #ffffff;
--color-bg-light: #f5f5f5;        /* Светло-серый фон */
--border-radius: 8px;
--shadow-md: 0 4px 6px rgba(0, 0, 0, 0.07);
--transition: all 0.2s ease;
--header-height: 70px;
--sidebar-width: 240px;
```

### Анимации

- `fadeIn` - плавное появление вкладок
- `slideUp` - появление модального окна снизу
- Transitions на hover для всех интерактивных элементов

---

## UI компоненты

### Шапка (header)

- Заголовок приложения
- Кнопка "Сохранить" (интеграция с API)

### Боковое меню (sidebar)

Навигация по разделам:
- Категории
- Промо-блок
- Футер

Активная вкладка подсвечивается желтым акцентом.

### Карточки категорий

Отображают:
- Иконку категории
- Заголовок и ID
- Количество контента (блоков/ссылок)
- Badge "Промо-зона" если есть rightPromo
- Drag handle для изменения порядка
- Кнопки редактирования и удаления

### Модальное окно категории

**Структура**:
- 3 вкладки (Основное, Контент, Промо-зона)
- Динамические формы в зависимости от выбранного формата
- Валидация на submit

**Контент - links**:
- Список полей "текст + URL"
- Кнопка добавления ссылки
- Кнопка удаления каждой ссылки

**Контент - contentBlocks**:
- Список блоков контента
- Каждый блок:
  - Выбор типа (main/special/collections/styles)
  - Заголовок блока
  - Список элементов (формат зависит от типа)
  - Опциональная ссылка "Все..." (для collections/styles)

**Промо-зона**:
- Чекбокс включения
- Скрываемая форма с полями rightPromo

### Уведомления (notifications)

Типы:
- `success` - зеленый акцент
- `error` - красный акцент
- `warning` - желтый акцент

Появляются справа сверху, автоматически исчезают через 3 секунды.

---

## Валидация данных

### Обязательные поля категории

- `id` (паттерн: `^[a-z_-]+$`)
- `icon` (паттерн: `^assets/.*\.(svg|png|jpg)$`)
- `title`
- `titlePlain`
- `links` ИЛИ `contentBlocks` (минимум 1 элемент)

### Обязательные поля contentBlock

- `type` (enum: main, special, collections, styles)
- `title`
- `items` (минимум 1)

### Обязательные поля rightPromo

- `title`
- `features` (минимум 1)
- `button.text`
- `button.url`

### Опциональные поля rightPromo

- `image` (паттерн: `^assets/.*\.(svg|png|jpg|webp)$`)
- `blobDecoration` (паттерн: `^assets/.*\.svg$`)
- `subtitle`
- `microtext`

### Дополнительные проверки

- Уникальность ID категорий
- Максимум 10 категорий
- Максимум 10 преимуществ в промо

---

## Интеграция с Bitrix

### Текущее состояние

По умолчанию данные загружаются из статического JSON файла:
```
../romatti-mega-menu - v2/data/menu-data.json
```

Сохранение - заглушка с `console.log`.

### Шаги интеграции

#### 1. Создать API endpoint

Файл `/local/api/menu.php`:

```php
<?php
require_once($_SERVER['DOCUMENT_ROOT'] . '/bitrix/modules/main/include/prolog_before.php');

global $USER;
if (!$USER->IsAdmin()) {
    http_response_code(403);
    die(json_encode(['success' => false, 'error' => 'Access denied']));
}

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    // Загрузка данных из БД
    $data = getMenuFromDatabase();
    echo json_encode(['success' => true, 'data' => $data]);
} elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Сохранение данных в БД
    $input = file_get_contents('php://input');
    $data = json_decode($input, true);
    
    saveMenuToDatabase($data);
    
    echo json_encode(['success' => true]);
}
```

#### 2. Обновить config.js

```javascript
export const CONFIG = {
  dataSource: '/local/api/menu.php',  // Вместо JSON файла
  api: {
    endpoint: '/local/api/menu.php',
    enabled: true                      // Включить API
  }
};
```

#### 3. Обновить data-manager.js

Метод `saveData()`:

```javascript
async saveData() {
  if (!CONFIG.api.enabled) {
    console.log('API отключен');
    return { success: true };
  }

  const response = await fetch(CONFIG.api.endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(this.data)
  });

  if (!response.ok) {
    throw new Error('Ошибка сохранения');
  }

  const result = await response.json();
  if (!result.success) {
    throw new Error(result.error || 'Неизвестная ошибка');
  }

  return result;
}
```

---

## Особенности реализации

### 1. ES6 модули

Используется нативный `import/export`:
```javascript
import { DataManager } from './data-manager.js';
```

Требует `type="module"` в HTML:
```html
<script type="module" src="js/main.js"></script>
```

### 2. Автосохранение

Промо и футер сохраняются автоматически через 500ms после изменения (debounce).

### 3. Drag-and-drop

Использует нативные HTML5 API:
- `draggable="true"`
- События: `dragstart`, `dragover`, `drop`, `dragend`

### 4. Модальные окна

Управляются через классы:
- `.modal.active` - показать
- Закрытие: клик на фон, кнопка X, ESC

### 5. Динамические формы

В зависимости от типа блока (collections, styles, main, special) генерируются разные поля.

---

## Требования к окружению

### Development

```bash
npm run dev
```

Использует `npx serve` для локального сервера (требуется для ES6 modules).

### Production

Любой веб-сервер (Apache, Nginx). Файлы статичные, не требуют сборки.

---

## Расширение функционала

### Добавление нового типа блока

1. Добавить тип в validator.js
2. Добавить option в select типа блока (category-editor.js)
3. Реализовать `addBlockItem()` для нового типа
4. Реализовать `collectBlockItem()` для нового типа

### Добавление нового раздела

1. Создать editor модуль (аналогично promo-editor.js)
2. Добавить вкладку в sidebar (index.html)
3. Добавить tab-content в main (index.html)
4. Инициализировать editor в main.js
5. Обновить data-manager.js (геттеры/сеттеры)
6. Обновить validator.js

---

## Стиль кода

### JavaScript

- ES6+ синтаксис
- Классы для модулей
- Async/await для асинхронных операций
- Константы в UPPER_CASE
- camelCase для переменных и методов

### CSS

- БЭМ подход не используется (нет необходимости)
- CSS переменные для всех цветов и размеров
- Модульная структура (1 файл = 1 компонент)
- Mobile-first не требуется (админка для десктопа)

### HTML

- Семантические теги
- data-атрибуты для JS-хуков
- Никаких inline-стилей
- SVG иконки inline для контроля цвета

---

## Безопасность

### Frontend

- XSS защита: использование `textContent` вместо `innerHTML` для пользовательских данных
- Валидация перед отправкой

### Backend (для интеграции)

- Проверка прав доступа (только админы)
- Валидация JSON на сервере
- SQL-инъекции: использование подготовленных запросов
- CSRF токены
- Резервное копирование перед сохранением

---

## Тестирование

### Ручное тестирование

1. Добавление категории с links
2. Добавление категории с contentBlocks (все типы)
3. Редактирование существующей категории
4. Удаление категории
5. Изменение порядка категорий (drag-and-drop)
6. Добавление rightPromo
7. Редактирование общего промо
8. Редактирование футера
9. Валидация (пустые поля, неверный ID, дубликаты ID)
10. Сохранение и перезагрузка страницы

---

## Производительность

- Нет тяжелых библиотек (vanilla JS)
- Lazy rendering - только видимые элементы
- Debounce для автосохранения (снижение нагрузки)
- Минимум DOM манипуляций
- CSS transitions вместо JS анимаций

---

## Известные ограничения

1. Нет предпросмотра меню в реальном времени
2. Нет истории изменений (undo/redo)
3. Нет загрузки изображений через интерфейс
4. Drag-and-drop работает только в рамках одного списка
5. Модальное окно не адаптивно для мобильных (не требуется)

---

## Roadmap

### v1.1
- [ ] Предпросмотр меню
- [ ] История изменений
- [ ] Экспорт/импорт JSON через интерфейс

### v2.0
- [ ] Полная интеграция с Bitrix
- [ ] Загрузка изображений
- [ ] Мультиязычность
- [ ] Права доступа по ролям

---

## Контакты и поддержка

При возникновении вопросов обращайтесь к этому документу. Все основные концепции и паттерны описаны выше.
