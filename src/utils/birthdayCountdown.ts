/**
 * Чистая утилита вычисления обратного отсчёта до даты дня рождения в днях, часах и минутах.
 * Используется на стартовой странице-заглушке «СКОРО» (ComingSoonCountdown).
 */
import { pluralizeRu } from './pluralizeRu';

/** Разложенный остаток времени до целевой даты (дни, часы, минуты) */
export interface BirthdayCountdownParts {
  /** Полное количество оставшихся суток */
  days: number;
  /** Оставшиеся часы внутри неполных суток (0..23) */
  hours: number;
  /** Оставшиеся минуты внутри неполного часа (0..59) */
  minutes: number;
  /** Склонение слова «день» для текущего числа дней */
  daysLabel: string;
  /** Склонение слова «час» для текущего числа часов */
  hoursLabel: string;
  /** Склонение слова «минута» для текущего числа минут */
  minutesLabel: string;
}

/**
 * Разбирает ISO-дату формата YYYY-MM-DD или YYYY-MM-DDTHH:mm и вычисляет остаток времени
 * до локальной отметки даты/времени в днях, часах и минутах.
 * Если время не указано, используется локальная полночь (00:00).
 * Если целевая отметка уже наступила или некорректна, возвращает нули.
 * @param targetIsoDate Целевая дата/время (например, «2026-12-29» или «2026-12-29T19:30»).
 * @param nowMs Текущая отметка времени в миллисекундах (по умолчанию Date.now()).
 * @returns Объект с днями, часами, минутами и правильными русскими склонениями.
 */
export function calculateBirthdayCountdown(
  targetIsoDate: string,
  nowMs: number = Date.now(),
): BirthdayCountdownParts {
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?$/.exec(targetIsoDate.trim());
  if (!match) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      daysLabel: pluralizeRu(0, 'день', 'дня', 'дней'),
      hoursLabel: pluralizeRu(0, 'час', 'часа', 'часов'),
      minutesLabel: pluralizeRu(0, 'минута', 'минуты', 'минут'),
    };
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const targetHours = match[4] ? Number(match[4]) : 0;
  const targetMinutes = match[5] ? Number(match[5]) : 0;
  const targetMs = new Date(year, month - 1, day, targetHours, targetMinutes, 0, 0).getTime();
  const remainingMs = Math.max(0, targetMs - nowMs);

  const totalMinutes = Math.floor(remainingMs / (1000 * 60));
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  return {
    days,
    hours,
    minutes,
    daysLabel: pluralizeRu(days, 'день', 'дня', 'дней'),
    hoursLabel: pluralizeRu(hours, 'час', 'часа', 'часов'),
    minutesLabel: pluralizeRu(minutes, 'минута', 'минуты', 'минут'),
  };
}

/**
 * Форматирует число отсчёта с ведущим нулём до двух знаков.
 * @param value Неотрицательное целое число.
 * @returns Строка минимум из двух цифр (например, «04» или «27»).
 */
export function padCountdownValue(value: number): string {
  return String(Math.max(0, Math.floor(value))).padStart(2, '0');
}
