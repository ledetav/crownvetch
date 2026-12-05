/**
 * Основная панель таблицы готовности на странице «ТЗ блога → Таблица готовности» (/tz/blog/readiness).
 * Отрисовывает данные строго из tzBlogReadiness.json (без внешнего редактирования):
 * - внутреннее меню разделов («Все разделы», «Общее», «Шапка», «Акт I–IV», «Вторая часть», «Кредиты»);
 * - быстрый текстовый фильтр по названию работы и отбор по исполнителю в 1 клик;
 * - панель фильтрации по тегу («Все», «Арты», «Тексты», «Реплики», «Оформление», «Код», «Другое»);
 * - 6-колоночную таблицу работ и правую боковую панель с дедлайном и сводкой прогресса.
 */
import { useMemo, useState } from 'react';
import type {
  BlogReadinessSection,
  BlogReadinessSectionId,
  BlogReadinessWorkItem,
  BlogWorkTag,
} from '../../types/project';
import {
  BLOG_WORK_STATUS_LABELS,
  BLOG_WORK_TAG_LABELS,
  type BlogTagFilterValue,
} from '../../utils/blogReadinessLabels';
import {
  ASSIGNEE_FILTER_ALL,
  ASSIGNEE_FILTER_UNASSIGNED,
  parseReadinessAssignees,
  type AssigneeFilterOption,
} from '../../utils/blogReadinessAssignees';
import { BlogCompactLink } from './BlogCompactLink';
import { BlogReadinessFilters } from './BlogReadinessFilters';
import { BlogReadinessSidebar } from './BlogReadinessSidebar';
import { BlogReadinessTagFilter } from './BlogReadinessTagFilter';

/** Идентификатор выбранного раздела таблицы или сводного режима всех разделов */
type ReadinessScopeId = 'all' | BlogReadinessSectionId;

/** Строка работы с привязкой к названию исходного раздела (для режима «Все разделы») */
interface ScopedWorkItem {
  /** Исходная запись работы из JSON */
  work: BlogReadinessWorkItem;
  /** Название раздела-источника («Общее», «Акт I» и т. д.) */
  sectionLabel: string;
}

/** Входные свойства секции таблицы готовности */
interface BlogReadinessTableProps {
  /** Заголовок секции таблицы */
  heading: string;
  /** Краткое пояснение к таблице */
  note: string;
  /** Общий дедлайн для сводного режима «Все разделы» в формате YYYY-MM-DD (если задан в JSON) */
  allSectionsDeadlineDate?: string;
  /** Массив разделов готовности из tzBlogReadiness.json */
  sections: BlogReadinessSection[];
}

/**
 * Находит ближайший крайний срок среди всех разделов с заполненными датами.
 * @param sections Все разделы таблицы готовности.
 * @returns Строка даты YYYY-MM-DD ближайшего дедлайна или пустая строка.
 */
function resolveNearestDeadline(sections: BlogReadinessSection[]): string {
  const validDates = sections
    .filter((section) => !section.comingSoon && section.deadlineDate.trim().length > 0)
    .map((section) => section.deadlineDate.trim())
    .sort();
  return validDates[0] ?? '';
}

/**
 * Отрисовывает панель «Таблица готовности» с режимом «Все разделы», фильтром по исполнителю,
 * текстовым поиском, фильтром по тегам и правой панелью дедлайна/прогресса.
 * @param props Заголовок, пояснение и список разделов из JSON.
 * @returns JSX-разметка панели таблицы готовности.
 */
export function BlogReadinessTable({
  heading,
  note,
  allSectionsDeadlineDate,
  sections,
}: BlogReadinessTableProps) {
  const [activeScopeId, setActiveScopeId] = useState<ReadinessScopeId>('all');
  const [activeTagFilter, setActiveTagFilter] = useState<BlogTagFilterValue>('all');
  const [activeAssignee, setActiveAssignee] = useState<string>(ASSIGNEE_FILTER_ALL);
  const [searchQuery, setSearchQuery] = useState('');

  const activeSection =
    activeScopeId === 'all'
      ? null
      : (sections.find((section) => section.id === activeScopeId) ?? sections[0] ?? null);

  // Формируем базовый список работ текущего среза (весь блог или один раздел)
  const scopedItems: ScopedWorkItem[] = useMemo(() => {
    if (activeScopeId === 'all') {
      return sections.flatMap((section) =>
        section.works.map((work) => ({ work, sectionLabel: section.label })),
      );
    }
    if (!activeSection) {
      return [];
    }
    return activeSection.works.map((work) => ({
      work,
      sectionLabel: activeSection.label,
    }));
  }, [activeScopeId, activeSection, sections]);

  // Собираем упорядоченный список уникальных исполнителей для фильтра в 1 клик
  const assigneeOptions: AssigneeFilterOption[] = useMemo(() => {
    const countsByName = new Map<string, number>();
    let unassignedCount = 0;

    for (const { work } of scopedItems) {
      const names = parseReadinessAssignees(work.assignee);
      if (names.length === 0) {
        unassignedCount += 1;
      } else {
        for (const name of names) {
          countsByName.set(name, (countsByName.get(name) ?? 0) + 1);
        }
      }
    }

    const sortedNames = Array.from(countsByName.entries()).sort((a, b) => b[1] - a[1]);
    const options: AssigneeFilterOption[] = [
      { value: ASSIGNEE_FILTER_ALL, label: 'Все', count: scopedItems.length },
      ...sortedNames.map(([name, count]) => ({ value: name, label: name, count })),
    ];

    if (unassignedCount > 0 || activeAssignee === ASSIGNEE_FILTER_UNASSIGNED) {
      options.push({
        value: ASSIGNEE_FILTER_UNASSIGNED,
        label: 'Не назначен',
        count: unassignedCount,
      });
    }

    return options;
  }, [scopedItems, activeAssignee]);

  // Считаем количество работ по тегам с учётом выбранного исполнителя
  const worksAfterAssignee = useMemo(() => {
    if (activeAssignee === ASSIGNEE_FILTER_ALL) {
      return scopedItems;
    }
    if (activeAssignee === ASSIGNEE_FILTER_UNASSIGNED) {
      return scopedItems.filter(({ work }) => parseReadinessAssignees(work.assignee).length === 0);
    }
    return scopedItems.filter(({ work }) =>
      parseReadinessAssignees(work.assignee).includes(activeAssignee),
    );
  }, [scopedItems, activeAssignee]);

  const tagCounts: Record<BlogWorkTag, number> = {
    art: 0,
    text: 0,
    dialogue: 0,
    design: 0,
    code: 0,
    other: 0,
  };
  for (const { work } of worksAfterAssignee) {
    tagCounts[work.tag] += 1;
  }

  // Финальный список видимых строк после тега и текстового поиска
  const normalizedQuery = searchQuery.toLowerCase().replace(/ё/g, 'е').trim();
  const visibleItems = worksAfterAssignee.filter(({ work, sectionLabel }) => {
    if (activeTagFilter !== 'all' && work.tag !== activeTagFilter) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    const haystack = `${work.title} ${sectionLabel} ${work.assignee} ${BLOG_WORK_TAG_LABELS[work.tag]}`
      .toLowerCase()
      .replace(/ё/g, 'е');
    return haystack.includes(normalizedQuery);
  });

  const hasActiveFilters =
    activeTagFilter !== 'all' ||
    activeAssignee !== ASSIGNEE_FILTER_ALL ||
    normalizedQuery.length > 0;

  /** Сбрасывает все активные фильтры (тег, исполнитель, поиск) */
  const handleResetFilters = () => {
    setActiveTagFilter('all');
    setActiveAssignee(ASSIGNEE_FILTER_ALL);
    setSearchQuery('');
  };

  const isComingSoonSection = Boolean(activeSection?.comingSoon);
  const sidebarLabel =
    activeScopeId === 'all' ? 'Все разделы' : (activeSection?.label ?? 'Раздел');
  const sidebarDeadline =
    activeScopeId === 'all'
      ? (allSectionsDeadlineDate?.trim() || resolveNearestDeadline(sections))
      : (activeSection?.deadlineDate ?? '');
  const sidebarWorks = worksAfterAssignee.map((entry) => entry.work);

  return (
    <section
      id="readiness"
      className="blog-readiness-panel"
      aria-labelledby="blog-readiness-title"
    >
      <div className="blog-readiness-head">
        <div className="blog-panel-head">
          <h2 id="blog-readiness-title" className="dossier-bio__heading">
            {heading}
          </h2>
          <p className="blog-panel-lead">{note}</p>
        </div>
      </div>

      {/* Внутреннее меню разделов над таблицей: Все разделы, Общее, Шапка, Акт I–IV… */}
      <div
        className="blog-section-nav"
        role="tablist"
        aria-label="Разделы таблицы готовности"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeScopeId === 'all'}
          className={`blog-section-nav__item ${
            activeScopeId === 'all' ? 'blog-section-nav__item--active' : ''
          }`}
          onClick={() => setActiveScopeId('all')}
        >
          Все разделы
        </button>

        {sections.map((section) => {
          const isActive = activeScopeId === section.id;
          return (
            <button
              key={section.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`blog-section-nav__item ${
                isActive ? 'blog-section-nav__item--active' : ''
              }`}
              onClick={() => setActiveScopeId(section.id)}
            >
              {section.label}
            </button>
          );
        })}
      </div>

      {/* Двухколоночная рабочая зона: таблица работ слева, дедлайн и прогресс справа */}
      <div className="blog-readiness-layout">
        <div className="blog-readiness-table-box">
          {isComingSoonSection && activeSection ? (
            <div
              className="blog-coming-soon-plate"
              role="status"
              aria-label={`Раздел «${activeSection.label}»: скоро`}
            >
              <span className="blog-coming-soon-plate__eyebrow">{activeSection.label}</span>
              <strong className="blog-coming-soon-plate__title">СКОРО</strong>
              <p className="blog-coming-soon-plate__note">
                Список работ для этого акта будет добавлен позже.
              </p>
            </div>
          ) : (
            <>
              <BlogReadinessFilters
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                activeAssignee={activeAssignee}
                assigneeOptions={assigneeOptions}
                onSelectAssignee={setActiveAssignee}
              />

              <BlogReadinessTagFilter
                activeTag={activeTagFilter}
                totalCount={worksAfterAssignee.length}
                tagCounts={tagCounts}
                onSelectTag={setActiveTagFilter}
              />

              <div className="social-table-wrap">
                <table className="social-table blog-readiness-table">
                  <thead>
                    <tr>
                      <th scope="col">Ссылка на ТЗ</th>
                      <th scope="col">Название работы</th>
                      <th scope="col">Тег</th>
                      <th scope="col">Статус</th>
                      <th scope="col">Исполнитель</th>
                      <th scope="col">Ссылка на готовую работу</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleItems.length === 0 ? (
                      <tr className="blog-readiness-table__empty-row">
                        <td colSpan={6} className="blog-readiness-table__empty-cell">
                          <span>По выбранным условиям работ не найдено.</span>
                          {hasActiveFilters && (
                            <button
                              type="button"
                              className="blog-tag-filter__reset"
                              onClick={handleResetFilters}
                            >
                              Сбросить фильтры
                            </button>
                          )}
                        </td>
                      </tr>
                    ) : (
                      visibleItems.map(({ work, sectionLabel }) => {
                        const assigneeText = work.assignee.trim();

                        return (
                          <tr key={work.id}>
                            <td
                              className="blog-readiness-table__tz-cell"
                              data-label="Ссылка на ТЗ"
                            >
                              <BlogCompactLink
                                url={work.tzUrl}
                                label="ТЗ"
                                titleText={`Открыть ТЗ для «${work.title}»`}
                                emptyAriaLabel="Ссылка на ТЗ не указана"
                                variant="tz"
                              />
                            </td>

                            <td
                              className="blog-readiness-table__title"
                              data-label="Название работы"
                            >
                              {activeScopeId === 'all' && (
                                <span className="blog-readiness-table__section-kicker">
                                  {sectionLabel}
                                </span>
                              )}
                              <span>{work.title}</span>
                            </td>

                            <td
                              className="blog-readiness-table__tag-cell"
                              data-label="Тег"
                            >
                              <span className={`blog-work-tag blog-work-tag--${work.tag}`}>
                                {BLOG_WORK_TAG_LABELS[work.tag]}
                              </span>
                            </td>

                            <td
                              className="blog-readiness-table__status-cell"
                              data-label="Статус"
                            >
                              <span
                                className={`blog-status-label blog-status-label--${work.status}`}
                              >
                                {BLOG_WORK_STATUS_LABELS[work.status]}
                              </span>
                            </td>

                            <td
                              className="blog-readiness-table__assignee-cell"
                              data-label="Исполнитель"
                            >
                              {assigneeText ? (
                                <span className="blog-assignee-text">{assigneeText}</span>
                              ) : (
                                <span className="blog-assignee-empty">Не назначен</span>
                              )}
                            </td>

                            <td
                              className="blog-readiness-table__result-cell"
                              data-label="Готовая работа"
                            >
                              <BlogCompactLink
                                url={work.resultUrl}
                                label="Работа"
                                titleText={`Открыть готовую работу «${work.title}»`}
                                emptyAriaLabel="Ссылка на готовую работу не указана"
                                variant="result"
                              />
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        <BlogReadinessSidebar
          sectionLabel={sidebarLabel}
          deadlineDate={sidebarDeadline}
          works={sidebarWorks}
        />
      </div>
    </section>
  );
}
