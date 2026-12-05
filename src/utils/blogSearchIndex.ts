/**
 * Клиентский поисковый индекс по всем материалам «ТЗ блога» (/tz/blog/*).
 * Агрегирует в единый список разделы, памятку, персонажей и их спрайты, палитры,
 * шапку, требования к интерфейсу и коду, все сцены актов (включая время на часах)
 * и задачи таблицы готовности (включая имена исполнителей) для мгновенного поиска Ctrl+K.
 */
import {
  getTzBlogActsDataset,
  getTzBlogCharactersDataset,
  getTzBlogHeaderDataset,
  getTzBlogInterfaceDataset,
  getTzBlogOverviewDataset,
  getTzBlogPaletteDataset,
  getTzBlogReadinessDataset,
} from '../services/projectDataStore';
import type { BlogActScene } from '../types/project';
import { BLOG_WORK_TAG_LABELS } from './blogReadinessLabels';

/** Категория результата быстрого поиска по ТЗ */
export type BlogSearchCategory =
  | 'Раздел'
  | 'Памятка'
  | 'Персонаж'
  | 'Сцена'
  | 'Интерфейс'
  | 'Задача';

/** Единая запись поискового индекса ТЗ */
export interface BlogSearchItem {
  /** Уникальный идентификатор записи */
  id: string;
  /** Смысловая категория для подписи в списке результатов */
  category: BlogSearchCategory;
  /** Основной заголовок результата */
  title: string;
  /** Краткое пояснение или контекст (раздел, исполнитель, время на часах) */
  subtitle: string;
  /** Целевой маршрут (с якорем при наличии) */
  to: string;
  /** Нормализованная строка для полнотекстового поиска */
  searchText: string;
  /** Флаг включения в стартовый список быстрых переходов при пустом запросе */
  featured?: boolean;
}

/**
 * Нормализует строку для нечувствительного к регистру и букве «ё» поиска.
 * @param value Исходная строка.
 * @returns Строка в нижнем регистре с заменой «ё» на «е».
 */
function normalizeText(value: string): string {
  return value.toLowerCase().replace(/ё/g, 'е').trim();
}

/**
 * Извлекает все сцены из сценарной схемы акта (включая параллельные ветки).
 * @param flow Узлы сценарной цепочки акта.
 * @returns Плоский массив сцен акта.
 */
function extractScenesFromFlow(
  flow: ReturnType<typeof getTzBlogActsDataset>['acts'][number]['flow'],
): BlogActScene[] {
  if (!flow) {
    return [];
  }
  const scenes: BlogActScene[] = [];
  for (const node of flow) {
    if (node.kind === 'scene') {
      scenes.push(node.scene);
    } else if (node.kind === 'branch') {
      for (const col of node.columns) {
        if (col.scene) {
          scenes.push(col.scene);
        }
        // Добавляем последовательные сцены внутри колонки ветки (например, Сцена 9.3 после 9.2)
        if (col.followUpSteps) {
          for (const step of col.followUpSteps) {
            scenes.push(step.scene);
          }
        }
      }
    }
  }
  return scenes;
}

/**
 * Собирает полный поисковый индекс по всем JSON-источникам ТЗ блога.
 * @returns Упорядоченный массив индексированных записей для модального окна поиска.
 */
export function buildBlogSearchIndex(): BlogSearchItem[] {
  const items: BlogSearchItem[] = [];
  const overviewData = getTzBlogOverviewDataset();
  const readinessData = getTzBlogReadinessDataset();
  const charactersData = getTzBlogCharactersDataset();
  const paletteData = getTzBlogPaletteDataset();
  const headerData = getTzBlogHeaderDataset();
  const actsData = getTzBlogActsDataset();
  const interfaceData = getTzBlogInterfaceDataset();

  // 1. Основные разделы ТЗ (быстрые переходы при открытии)
  items.push(
    {
      id: 'sec-overview',
      category: 'Раздел',
      title: 'Дорожная карта',
      subtitle: 'Аннотация, быстрый старт по ролям и полная карта разделов',
      to: '/tz/blog/overview#annotation',
      searchText: normalizeText(
        `Дорожная карта обзор карта ТЗ аннотация старт навигация ${overviewData.annotationBody}`,
      ),
      featured: true,
    },
    {
      id: 'sec-guide',
      category: 'Памятка',
      title: 'Памятка художнику (спрайты, фоны, катсцены)',
      subtitle: 'Форматы 16:9, пропорции спрайтов, PNG-оверлеи и референсы фонов',
      to: '/tz/blog/overview#guide',
      searchText: normalizeText(
        `Памятка художнику по работе спрайты фоны катсцены референсы лайн ${overviewData.workGuide.lead}`,
      ),
      featured: true,
    },
    {
      id: 'sec-readiness',
      category: 'Раздел',
      title: 'Таблица готовности',
      subtitle: 'Все задачи, исполнители, статусы, теги и крайние сроки',
      to: '/tz/blog/readiness',
      searchText: normalizeText(
        'Таблица готовности задачи исполнители дедлайны сроки прогресс статусы',
      ),
      featured: true,
    },
    {
      id: 'sec-palette',
      category: 'Раздел',
      title: 'Палитра (HEX-коды)',
      subtitle: `${paletteData.groups.length} палеток: образы Вязеля и Предка, оформление ТЗ и референсы`,
      to: '/tz/blog/palette',
      searchText: normalizeText(
        `Палитра цвета hex оттенки ${paletteData.editorialNote.text} ${paletteData.groups
          .map((g) => `${g.title} ${g.colors.join(' ')}`)
          .join(' ')}`,
      ),
      featured: true,
    },
    {
      id: 'sec-header',
      category: 'Раздел',
      title: 'Шапка блога и композиционный скетч',
      subtitle: 'Сборная шапка: Предок слева, Вязель справа, водоворот фотокарточек',
      to: '/tz/blog/header',
      searchText: normalizeText(
        `Шапка блога скетч композиция полароид ${headerData.descriptionSegments
          .map((s) => s.text)
          .join(' ')}`,
      ),
      featured: true,
    },
  );

  // 2. Подразделы памятки художнику
  for (const section of overviewData.workGuide.sections) {
    items.push({
      id: `guide-${section.id}`,
      category: 'Памятка',
      title: `Памятка: ${section.label}`,
      subtitle: section.heading,
      to: '/tz/blog/overview#guide',
      searchText: normalizeText(
        `${section.label} ${section.heading} ${section.points.join(' ')} ${section.note ?? ''}`,
      ),
    });
  }

  // 3. Интерфейс и код (Часы, Оформление новеллы, Для кодера)
  for (const tab of interfaceData.tabs) {
    const blocksText = (tab.blocks ?? [])
      .map((b) => {
        const tableText = b.table
          ? `${b.table.headers.join(' ')} ${b.table.rows.flat().join(' ')}`
          : '';
        return `${b.title} ${(b.points ?? []).join(' ')} ${(b.orderedPoints ?? []).join(' ')} ${tableText} ${b.note ?? ''}`;
      })
      .join(' ');
    items.push({
      id: `iface-${tab.id}`,
      category: 'Интерфейс',
      title: `Интерфейс: ${tab.label}`,
      subtitle: tab.heading,
      to: `/tz/blog/interface${tab.anchor}`,
      searchText: normalizeText(
        `Интерфейс код ui ${tab.label} ${tab.heading} ${tab.lead} ${tab.summary ?? ''} ${blocksText}`,
      ),
      featured: tab.id === 'watch' || tab.id === 'code',
    });
  }

  // 4. Персонажи и их спрайты
  for (const character of charactersData.characters) {
    const sprites = character.tabs.sprites.sprites ?? [];
    items.push({
      id: `char-${character.id}`,
      category: 'Персонаж',
      title: character.label,
      subtitle: `Спрайты (${sprites.length}) и дизайн с референсами`,
      to: `/tz/blog/characters${character.anchor}`,
      searchText: normalizeText(
        `Персонаж герой ${character.label} ${character.heading} ${character.summary} спрайты дизайн референсы одежда`,
      ),
      featured: character.id === 'vyazel',
    });

    items.push({
      id: `char-${character.id}-design`,
      category: 'Персонаж',
      title: `${character.label} — Дизайн и референсы`,
      subtitle: character.tabs.design.heading,
      to: `/tz/blog/characters#${character.id}-design`,
      searchText: normalizeText(
        `${character.label} дизайн референсы скетч образ одежда ${character.tabs.design.heading}`,
      ),
    });

    for (const sprite of sprites) {
      items.push({
        id: `sprite-${character.id}-${sprite.id}`,
        category: 'Персонаж',
        title: `Спрайт: ${character.label} — ${sprite.title}`,
        subtitle: sprite.description ? sprite.description.slice(0, 96) : 'Спрайт персонажа',
        to: `/tz/blog/characters#${character.id}-sprites`,
        searchText: normalizeText(
          `спрайт эмоция ${character.label} ${sprite.title} ${sprite.description ?? ''}`,
        ),
      });
    }
  }

  // 5. Акты и отдельные сцены сценария
  for (const act of actsData.acts) {
    const descriptionText = (act.descriptionParts ?? [])
      .map((part) => part.paragraphs.join(' '))
      .join(' ');
    items.push({
      id: `act-${act.id}`,
      category: 'Сцена',
      title: act.heading,
      subtitle: act.comingSoon ? 'Скоро' : act.summary,
      to: `/tz/blog/acts${act.anchor}`,
      searchText: normalizeText(`${act.label} ${act.heading} ${act.summary} ${descriptionText}`),
      featured: act.id === 'act-1' || act.id === 'act-2',
    });

    const scenes = extractScenesFromFlow(act.flow);
    for (const scene of scenes) {
      const blocksText = scene.blocks.map((b) => `${b.label} ${b.text}`).join(' ');
      const modeLabel = scene.mode === 'text_quest' ? 'Текстовый блок' : 'Визуальная новелла';
      const clockPrefix = scene.clock ? ` · ${scene.clock}` : '';
      items.push({
        id: `scene-${scene.id}`,
        category: 'Сцена',
        title: `${act.label} · ${scene.title}`,
        subtitle: `${modeLabel}${clockPrefix}`,
        to: `/tz/blog/acts#${scene.id}`,
        searchText: normalizeText(
          `${act.label} ${scene.title} ${modeLabel} ${scene.clock ?? ''} ${blocksText}`,
        ),
      });
    }
  }

  // 6. Задачи таблицы готовности (включая поиск по исполнителю)
  for (const section of readinessData.readinessSections) {
    for (const work of section.works) {
      const tagLabel = BLOG_WORK_TAG_LABELS[work.tag];
      const assigneeText = work.assignee.trim() || 'Не назначен';
      const targetUrl =
        work.tzUrl && work.tzUrl.startsWith('/tz/') ? work.tzUrl : '/tz/blog/readiness';

      items.push({
        id: `work-${work.id}`,
        category: 'Задача',
        title: work.title,
        subtitle: `${section.label} · ${tagLabel} · ${assigneeText}`,
        to: targetUrl,
        searchText: normalizeText(
          `задача таблица готовности ${section.label} ${tagLabel} ${work.title} ${assigneeText}`,
        ),
      });
    }
  }

  return items;
}

/**
 * Выполняет быстрый многословный поиск по индексу ТЗ с ранжированием релевантности.
 * При пустом запросе возвращает стартовый набор ключевых разделов.
 * @param items Полный массив проиндексированных записей.
 * @param rawQuery Пользовательский поисковый запрос.
 * @param limit Максимальное число возвращаемых результатов.
 * @returns Отсортированный список наиболее подходящих записей.
 */
export function searchBlogIndex(
  items: BlogSearchItem[],
  rawQuery: string,
  limit = 16,
): BlogSearchItem[] {
  const normalizedQuery = normalizeText(rawQuery);
  if (!normalizedQuery) {
    return items.filter((item) => item.featured).slice(0, 10);
  }

  const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
  const scored: Array<{ item: BlogSearchItem; score: number }> = [];

  for (const item of items) {
    const matchesAll = tokens.every((token) => item.searchText.includes(token));
    if (!matchesAll) {
      continue;
    }

    const titleNorm = normalizeText(item.title);
    const subtitleNorm = normalizeText(item.subtitle);
    let score = 10;

    if (titleNorm === normalizedQuery) {
      score += 100;
    } else if (titleNorm.startsWith(normalizedQuery)) {
      score += 60;
    } else if (titleNorm.includes(normalizedQuery)) {
      score += 40;
    }

    for (const token of tokens) {
      if (titleNorm.includes(token)) {
        score += 18;
      } else if (subtitleNorm.includes(token)) {
        score += 10;
      }
    }

    // При прочих равных чуть приоритетнее разделы и персонажи, чем длинный хвост задач
    if (item.category === 'Раздел' || item.category === 'Памятка') {
      score += 6;
    } else if (item.category === 'Персонаж' || item.category === 'Интерфейс') {
      score += 4;
    }

    scored.push({ item, score });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((entry) => entry.item);
}
