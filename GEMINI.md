# GEMINI.md — Регламент разработки `crownvetch`

## 1. Назначение и архитектура проекта

`crownvetch` — клиентское SPA-приложение на стеке **React + TypeScript + Vite**, объединяющее четыре маршрутных контура в одном репозитории:
1. **`/`** — минималистичная тизер-заглушка (`ComingSoonPage`) в darkroom/VHS-стиле с анимированными SVG песочными часами и глитчующим обратным отсчётом до дня рождения (все неизвестные пути `*` также перенаправляются на `/`).
2. **`/header`** — превью сборной 16:9 анимированной шапки блога (`HeaderPreviewPage` → `BlogAnimatedHeader`) с глитчующими аналоговыми часами, вихрем замазанных полароидов и 2D Bone-Mesh ригами PNG-спрайтов Предка Вязеля (тело, плащ с волной ткани и отдельная шляпа) и Лин Вэя.
3. **`/tz/*`** — кастомная страница технического задания (доступна по прямым ссылкам; `/tz` перенаправляет на `/tz/character`; основные разделы `/tz/character` и `/tz/owner`, а также отдельная страница блога `/tz/blog/*` с подразделами `overview`, `readiness`, `characters`, `palette`, `header`, `interface`, `acts`).
4. **`/game`** — интерактивная визуальная новелла и текстовый квест (на этапе разработки ТЗ работает как заглушка, позже подключается полноценный движок).

## 2. Хранилище данных (JSON Data Store)

Вместо внешней БД проект использует структурированные JSON-файлы в `src/data/`, доступ к которым осуществляется строго через типизированный слой `src/services/projectDataStore.ts` и интерфейсы `src/types/project.ts`:
- `src/data/tzHero.json` — конфигурация досье «О персонаже», галереи артов и верхней маршрутной навигации.
- `src/data/tzOwner.json` — данные раздела «О владельце», плейлисты и таблицы «Круг общения».
- `src/data/tzBlog.json` — конфигурация кнопки возврата и перечня разделов отдельной страницы «ТЗ блога».
- `src/data/tzBlogOverview.json` — данные раздела «ТЗ блога → Дорожная карта» (дата дня рождения, аннотация, навигатор по ролям и художественная памятка по работе с референсами).
- `src/data/tzBlogReadiness.json` — данные раздела «ТЗ блога → Таблица готовности» (разделы готовности, работы, теги, статусы, исполнители и крайние сроки; используется также общей сводкой `BlogGlobalSummary` в десктопной шапке и в «Дорожной карте»).
- `src/data/tzBlogCharacters.json` — данные раздела «ТЗ блога → Персонажи» (внутреннее меню из четырёх героев, вкладки «Спрайты» и «Дизайн и референсы»).
- `src/data/tzBlogPalette.json` — данные раздела «ТЗ блога → Палитра» (примечание с подписью, палитра образов Вязеля и Предка Вязеля, «Палитра оформления ТЗ» и референсные палетки с копируемыми HEX-оттенками).
- `src/data/tzBlogHeader.json` — данные раздела «ТЗ блога → Шапка» (текстовое описание сборной шапки со ссылками на персонажей и конфигурация композиционного скетча).
- `src/data/tzBlogInterface.json` — данные раздела «ТЗ блога → Интерфейс и код» (сводные технические требования и памятка для кодера).
- `src/data/tzBlogActs.json` — конфигурация раздела «ТЗ блога → Акты», внутреннего меню всех четырёх актов (`#act-1`..`#act-4`), общей заметки по сценарию и сценарной схемы-цепочки сцен с отметками времени на часах.

## 3. Стандарты кода и документации

- **Single Responsibility Principle (SRP):** Не раздувай `ComingSoonPage.tsx`, `HeaderPreviewPage.tsx`, `TzPage.tsx`, `BlogPage.tsx` и `GamePlaceholderPage.tsx`. Каждая самостоятельная секция ТЗ, карточка персонажа, подкомпонент (например, `ComingSoonHourglass`, `ComingSoonCountdown`, `BlogAnimatedHeader`, `HeaderGlitchClock`, `HeaderPolaroidVortex`, `HeaderCharacterRig`, `HeaderBoneMeshCanvas`, `BlogSidebarNav`, `BlogBreadcrumbs`, `BlogTzMap`, `BlogSearchModal`, `BlogSectionHeader`, `BlogReadinessSection`, `BlogReadinessFilters`, `BlogInterfaceSection`, `BlogImageLightbox`, `BlogActSceneCard`, `BlogActActionBridge`, `BlogCompactLink`, `BlogReadinessTagFilter`) или чистая утилита (`src/utils/assetUrl.ts`, `clipboard.ts`, `pluralizeRu.ts`, `dateCountdown.ts`, `birthdayCountdown.ts`, `hourglassPhysics.ts`, `windingFilmGeometry.ts`, `boneMeshGeometry.ts`, `boneMeshKinematics.ts`, `boneMeshRenderer.ts`, `blogActHash.ts`, `blogActClipboard.ts`, `blogCharacterHash.ts`, `blogSearchIndex.ts`, `blogReadinessAssignees.ts`) выносится в отдельный атомарный модуль.
- **Комментарии строго на русском языке:**
  - В начале каждого файла обязателен модульный docstring/JSDoc с описанием назначения модуля.
  - Каждая функция, компонент, хук и интерфейс снабжаются JSDoc на русском языке.
  - Сложная логика ветвлений или парсинга поясняется inline-комментариями.
- **Git-процесс:**
  - Прямые коммиты в `main` запрещены; работа ведётся в ветках `feat/...`, `fix/...`, `refactor/...`.
  - Коммиты оформляются атомарно на английском языке в формате Conventional Commits (`feat(tz): ...`, `fix(game): ...`).

## 4. Визуальный аудит UI (`scripts/ui_audit.py`)

После сборки (`npm run build`) и запуска `npm run preview` визуальный аудит проверяет `/`, `/header`, `/tz/character`, `/tz/owner`, `/tz/blog/overview`, `/tz/blog/readiness`, `/tz/blog/interface`, `/tz/blog/acts` и `/game` на десктопе (`1440x900`) и мобильном экране (`390x844`):
- отсутствие горизонтального скролла (`hasHorizontalOverflow: false`);
- отсутствие ошибок в консоли браузера и необработанных исключений;
- сохранение скриншотов и отчётов `ci-summary.md` / `ui-report.json` в папку `ci-artifacts/` (и ветку `ci-reports/latest/` в CI).
