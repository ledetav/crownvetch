/**
 * Чистые утилиты и константы разбора и фильтрации исполнителей
 * для «Таблицы готовности» (/tz/blog/readiness).
 */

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
