/**
 * Панель фильтрации таблицы готовности (/tz/blog/readiness) по исполнителю
 * и быстрому текстовому поиску по названию работы.
 * Позволяет любому участнику команды в один клик увидеть все свои задачи
 * (включая совместные, записанные через « и ») или отфильтровать свободные задачи.
 */
import { Search, X } from 'lucide-react';

/** Специальное значение фильтра для всех исполнителей */
export const ASSIGNEE_FILTER_ALL = '__all__';
/** Специальное значение фильтра для неназначенных задач */
export const ASSIGNEE_FILTER_UNASSIGNED = '__unassigned__';

/** Пункт фильтра по исполнителю со счётчиком работ */
export interface AssigneeFilterOption {
  /** Значение фильтра (имя участника или служебная константа) */
  value: string;
  /** Отображаемая подпись кнопки */
  label: string;
  /** Количество работ в текущем разделе/срезе */
  count: number;
}

/**
 * Разбирает строку поля assignee на отдельных участников команды.
 * Разделение идёт строго по союзу « и », чтобы сохранить составные имена с запятой
 * (например, «Кифри, Серебряное Древо»).
 * @param rawAssignee Исходная строка исполнителя из tzBlogReadiness.json.
 * @returns Массив имён исполнителей (пустой, если задача ни за кем не закреплена).
 */
export function parseReadinessAssignees(rawAssignee: string): string[] {
  const trimmed = rawAssignee.trim();
  if (!trimmed) {
    return [];
  }
  return trimmed
    .split(/\s+и\s+/u)
    .map((part) => part.trim())
    .filter(Boolean);
}

/** Входные свойства панели фильтрации по исполнителю и поиску */
interface BlogReadinessFiltersProps {
  /** Текущий текстовый запрос поиска по работам */
  searchQuery: string;
  /** Колбэк изменения текстового поиска */
  onSearchChange: (value: string) => void;
  /** Выбранное значение фильтра по исполнителю */
  activeAssignee: string;
  /** Доступные варианты исполнителей со счётчиками */
  assigneeOptions: AssigneeFilterOption[];
  /** Колбэк выбора исполнителя */
  onSelectAssignee: (value: string) => void;
}

/**
 * Отрисовывает строку текстового поиска и кнопки быстрого отбора по исполнителю.
 * @param props Состояние и обработчики поиска и фильтра исполнителей.
 * @returns JSX-разметка блока дополнительных фильтров таблицы готовности.
 */
export function BlogReadinessFilters({
  searchQuery,
  onSearchChange,
  activeAssignee,
  assigneeOptions,
  onSelectAssignee,
}: BlogReadinessFiltersProps) {
  return (
    <div className="blog-readiness-filters">
      {/* Поле быстрого текстового поиска по задачам */}
      <div className="blog-readiness-search">
        <Search size={14} className="blog-readiness-search__icon" aria-hidden="true" />
        <input
          type="search"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          className="blog-readiness-search__input"
          placeholder="Фильтр по названию работы, сцене или разделу…"
          aria-label="Поиск по работам в таблице готовности"
        />
        {searchQuery && (
          <button
            type="button"
            className="blog-readiness-search__clear"
            onClick={() => onSearchChange('')}
            aria-label="Очистить поиск по таблице"
          >
            <X size={13} />
          </button>
        )}
      </div>

      {/* Быстрый отбор по исполнителю в один клик */}
      <div
        className="blog-tag-filter blog-assignee-filter"
        role="group"
        aria-label="Фильтр работ по исполнителю"
      >
        <span className="blog-tag-filter__label">Исполнитель:</span>

        <div className="blog-tag-filter__list">
          {assigneeOptions.map((option) => {
            const isActive = option.value === activeAssignee;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={isActive}
                className={`blog-tag-filter__btn ${
                  isActive ? 'blog-tag-filter__btn--active' : ''
                } ${option.count === 0 && !isActive ? 'blog-tag-filter__btn--empty' : ''}`}
                onClick={() => onSelectAssignee(option.value)}
              >
                <span>{option.label}</span>
                <span className="blog-tag-filter__count">{option.count}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
