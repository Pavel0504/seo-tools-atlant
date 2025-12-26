# План реализации сервиса мониторинга технических ошибок

## Этап 1: Подготовка инфраструктуры (шаги 1-5)

### 1. Настройка базы данных Supabase
- Создание таблиц для хранения результатов сканирования
- Настройка RLS политик
- Создание структуры для: сайтов, сканирований, ошибок всех типов

### 2. Настройка системы аутентификации
- Интеграция Supabase Auth (email/password)
- Создание страниц входа/регистрации
- Настройка защищенных маршрутов

### 3. Создание базовой структуры приложения
- Настройка роутинга
- Создание главного Layout с боковым меню
- Настройка навигации между модулями

### 4. Создание системы типов TypeScript
- Определение интерфейсов для всех типов ошибок
- Типы для результатов сканирования
- Типы для конфигурации

### 5. Настройка UI библиотек и компонентов
- Создание базовых компонентов (таблицы, карточки, графики)
- Настройка цветовой схемы (красный/желтый/синий для ошибок)
- Создание компонентов фильтрации и сортировки

## Этап 2: Dashboard и главная панель (шаги 6-8)

### 6. Создание Dashboard - общая статистика
- Site Health Score (0-100)
- Total Issues с разбивкой по категориям
- Виджеты с ключевыми метриками

### 7. График динамики изменений
- Визуализация изменения ошибок по времени
- Сравнение текущего и предыдущих сканирований

### 8. Топ-5 критических проблем
- Отображение самых важных проблем
- Быстрые ссылки на детали

## Этап 3: Модуль HTTP-статусов (шаги 9-10)

### 9. Подмодули 404 и 5xx ошибок
- Таблицы с URL ошибок
- Информация об источниках ссылок
- Anchor text и даты обнаружения

### 10. Подмодуль 3xx редиректов
- Список всех редиректов
- Типы редиректов (301, 302, 307, 308)
- Время отклика

## Этап 4: Модуль перенаправлений (шаги 11-12)

### 11. Redirect Chains - цепочки редиректов
- Визуализация цепочек (A → B → C → D)
- Количество шагов и время отклика
- Рекомендации по оптимизации

### 12. Redirect Loops и Temporary Redirects
- Обнаружение циклических редиректов
- Список 302 редиректов с рекомендациями

## Этап 5: Модули Title и Meta Description (шаги 13-14)

### 13. Модуль Title Issues
- 4 подвкладки: Missing, Duplicate, Long, Short
- Превью в поисковой выдаче
- Подсветка обрезаемых частей

### 14. Модуль Meta Description Issues
- 3 подвкладки: Missing, Duplicate, Long/Short
- Автогенерация описаний из контента
- Превью в SERP

## Этап 6: Модули H1 и Canonical (шаги 15-16)

### 15. Модуль H1 Issues
- Missing H1, Multiple H1, Duplicate H1
- Отображение текста всех заголовков
- Рекомендации по исправлению

### 16. Модуль Canonical URL
- Missing, Incorrect, Canonical Chains
- Проверка корректности canonical тегов
- Визуализация цепочек

## Этап 7: Модуль изображений (шаг 17)

### 17. Image Issues - все подмодули
- Missing Alt Attributes с превью
- Broken Images (404)
- Large Images с рекомендациями по оптимизации

## Этап 8: Модуль индексации (шаг 18)

### 18. Indexation Issues
- Robots.txt Blocks
- Noindex Pages
- Robots.txt Conflicts

## Этап 9: Модуль внутренних ссылок (шаг 19)

### 19. Internal Links - все подмодули
- Broken Internal Links
- Orphan Pages (страницы-сироты)
- Deep Pages с визуализацией структуры

## Этап 10: Модуль контента (шаг 20)

### 20. Content Issues
- Empty Pages

## Этап 11: XML Sitemap и структурированные данные (шаги 21-22)

### 21. Модуль XML Sitemap
- Sitemap Errors (4xx, 5xx)
- Noindex in Sitemap
- Missing Important Pages

### 22. Модуль Structured Data
- Schema Errors с описанием
- Missing Schema с рекомендациями
- Интеграция с валидатором Google

## Этап 12: Модули hreflang и технические проблемы (шаги 23-24)

### 23. Модуль hreflang Issues
- Incorrect Implementation
- Missing Return Links
- Визуализация связей между языковыми версиями

### 24. Модуль Technical Issues
- Slow Pages (>3 сек)
- HTTPS Issues и смешанный контент
- SSL Certificate мониторинг

## Этап 13: Мониторинг структуры и индексации (шаги 25-26)

### 25. Site Structure Monitoring
- Pages Count Changes
- New Duplicates
- URL Structure Changes
- Unwanted URL Parameters

### 26. Index Monitoring
- Яндекс Индекс (site:domain.ru)
- Google Индекс
- Динамика индексации с графиками

## Этап 14: Core Web Vitals и Schema.org (шаги 27-28)

### 27. Core Web Vitals
- LCP, FID, CLS подвкладки
- Dashboard с процентом Good/Needs Improvement/Poor
- Рекомендации по улучшению

### 28. Schema.org Monitoring
- Мониторинг по типам страниц
- Product, Article, FAQ, Organization, BreadcrumbList
- Примеры корректной разметки

## Этап 15: Функции системы (шаги 29-30)

### 29. Система фильтрации, сортировки и экспорта
- Фильтры на каждой вкладке
- Bulk Actions (массовые действия)
- Экспорт в CSV, Excel, PDF

### 30. Настройки и автоматическое сканирование
- Настройки сканирования (расписание, глубина)
- Пороги и критерии
- Email-уведомления
- Сравнение результатов сканирований

---

## Технологический стек

### Frontend
- **Framework**: React + TypeScript
- **Styling**: Tailwind CSS
- **Хостинг**: Netlify
- **Графики**: Recharts или Chart.js
- **Таблицы**: TanStack Table (React Table)
- **Иконки**: Lucide React
- **HTTP-запросы**: Fetch API / Axios

### Backend
- **Framework**: Node.js (Express/Fastify) или Python (FastAPI/Flask)
- **Хостинг**: Localhost (ngrok для внешнего доступа)
- **База данных**: Supabase (PostgreSQL)
- **API интеграции**:
  - Яндекс Вебмастер API
  - Google Search Console API

## Архитектура системы

```
Frontend (React + Netlify)
    ↓ HTTP запросы
Backend (Node.js/Python + ngrok localhost)
    ↓ SQL запросы
Database (Supabase PostgreSQL)

Backend также интегрируется с:
    - Яндекс Вебмастер API
    - Google Search Console API
```

## Примечания

- RLS не используется, базовая конфигурация Supabase
- Краулер реализуется на бэкенде (Node.js/Python) с использованием Puppeteer/Beautiful Soup
- Все интеграции с внешними API обрабатываются на бэкенде для безопасности (скрытие API ключей)
- Фронт взаимодействует только с собственным бэкендом
- Приоритет - полнофункциональный UI со всеми модулями
- Frontend доступен по HTTPS (Netlify), Backend по HTTPS (ngrok)

## Источник данных о ссылках

**URL файла**: `https://atlantpro24.ru/urls.json`

**Структура JSON**:
```
Root:
  - generated_at: ISO 8601 timestamp
  - site_url: string (https://atlantpro24.ru)
  - total_urls: number
  - urls: object содержит массивы:
    - products[] { id, url, name, status, in_stock, date_added, date_modified, type }
    - categories[] { id, url, name, status, date_added, date_modified, type }
    - manufacturers[] { id, url, name, type }
    - information[] { id, url, title, status, type }
    - blog[] { id, url, title, status, type }
    - system[] { url, route, type }
    - other[] (при наличии)
  - stats: { products, categories, manufacturers, information, blog, system, other }
```

**Максимум 100 ссылок per group** (ограничение в PHP скрипте)

**Использование в приложении**:
- Backend ежедневно запрашивает urls.json
- Парсит JSON и сохраняет в БД
- При анализе ссылки используются для краулинга и проверки статусов
- Организует ссылки по категориям при отображении в UI
