/**
 * Единая верхняя сводка готовности для всех страниц раздела «О блоге» (/tz/blog/*).
 * Располагается справа от главного заголовка страницы внутри BlogSectionHeader и агрегирует
 * данные по всем разделам из tzBlogReadiness.json в режиме чтения:
 * - строка «До дня рождения N дней» (29 декабря) в одну линию;
 * - крупный плотный прогресс-бар с процентом готовности поверх самой полосы;
 * - текстовая строка «Готово A работ из B, при этом среди них C артов, D текстов,
 *   E элементов оформления, F блоков кода и G других работ» (разбивка от общего числа работ).
 */
import { Link } from 'react-router-dom';
import type { BlogReadinessSection } from '../../types/project';
import { calculateDateCountdown, pluralizeDays } from '../../utils/dateCountdown';
import { pluralizeRu } from '../../utils/pluralizeRu';

/** Входные свойства общей сводки готовности блога */
interface BlogGlobalSummaryProps {
  /** Целевая дата дня рождения в формате YYYY-MM-DD из tzBlogOverview.json */
  birthdayDate: string;
  /** Все разделы таблицы готовности из tzBlogReadiness.json */
  sections: BlogReadinessSection[];
  /** Режим отображения: compact (однострочный индикатор в шапке) или full (полная карточка) */
  variant?: 'compact' | 'full';
}

/**
 * Формирует однострочную подпись обратного отсчёта до дня рождения.
 * @param diffDays Количество календарных дней до целевой даты.
 * @returns Читаемая фраза («До дня рождения N дней», «Сегодня день рождения» и т. д.).
 */
function formatBirthdayHeadline(diffDays: number | null): string {
  if (diffDays === null) {
    return 'Дата дня рождения не указана';
  }
  if (diffDays > 0) {
    return `До дня рождения ${diffDays} ${pluralizeDays(diffDays)}`;
  }
  if (diffDays === 0) {
    return 'День рождения сегодня';
  }
  const passed = Math.abs(diffDays);
  return `После дня рождения прошло ${passed} ${pluralizeDays(passed)}`;
}

/**
 * Формирует короткую подпись отсчёта для компактного индикатора в верхней панели.
 * @param diffDays Количество календарных дней до целевой даты.
 * @returns Краткая строка (например, «До ДР 26 дн.»).
 */
function formatCompactBirthday(diffDays: number | null): string {
  if (diffDays === null) {
    return 'Срок не задан';
  }
  if (diffDays > 0) {
    return `До ДР ${diffDays} дн.`;
  }
  if (diffDays === 0) {
    return 'ДР сегодня';
  }
  return `+${Math.abs(diffDays)} дн.`;
}

/**
 * Отрисовывает блок общей готовности блога: в компактном виде в верхней панели
 * или в развёрнутом виде на стартовой странице обзора и в таблице готовности.
 * @param props Целевая дата дня рождения, массив разделов и вариант отображения.
 * @returns JSX-разметка сводки готовности на страницах /tz/blog/*.
 */
export function BlogGlobalSummary({
  birthdayDate,
  sections,
  variant = 'full',
}: BlogGlobalSummaryProps) {
  const countdown = calculateDateCountdown(birthdayDate);
  const allWorks = sections.flatMap((section) => section.works);

  const totalWorks = allWorks.length;
  const doneWorks = allWorks.filter((work) => work.status === 'done').length;
  const completionPercent = totalWorks > 0 ? Math.round((doneWorks / totalWorks) * 100) : 0;

  if (variant === 'compact') {
    return (
      <Link
        to="/tz/blog/readiness"
        className="blog-topbar-progress"
        title={`Открыть таблицу готовности — готово ${doneWorks} из ${totalWorks} (${completionPercent}%)`}
        aria-label={`Таблица готовности: ${formatCompactBirthday(countdown.diffDays)}, готово ${doneWorks} из ${totalWorks} (${completionPercent}%)`}
      >
        <span className="blog-topbar-progress__row">
          <span
            className={`blog-topbar-progress__days blog-topbar-progress__days--${countdown.tone}`}
          >
            {formatCompactBirthday(countdown.diffDays)}
          </span>
          <span className="blog-topbar-progress__sep" aria-hidden="true">
            ·
          </span>
          <span className="blog-topbar-progress__stat">
            {doneWorks}/{totalWorks} ({completionPercent}%)
          </span>
        </span>
        <span className="blog-topbar-progress__track" aria-hidden="true">
          <span
            className={`blog-topbar-progress__fill ${
              completionPercent === 100 ? 'blog-topbar-progress__fill--done' : ''
            }`}
            style={{ width: `${completionPercent}%` }}
          />
        </span>
      </Link>
    );
  }

  // Считаем общее количество работ (из всех B) по 5 сводным группам
  const artCount = allWorks.filter((work) => work.tag === 'art').length;
  const textCount = allWorks.filter(
    (work) => work.tag === 'text' || work.tag === 'dialogue',
  ).length;
  const designCount = allWorks.filter((work) => work.tag === 'design').length;
  const codeCount = allWorks.filter((work) => work.tag === 'code').length;
  const otherCount = allWorks.filter((work) => work.tag === 'other').length;

  const isSingleDone = doneWorks % 10 === 1 && doneWorks % 100 !== 11;
  const doneVerb = isSingleDone ? 'Готова' : 'Готово';

  return (
    <aside className="blog-global-summary" aria-label="Общая сводка готовности до дня рождения">
      {/* 1. Однострочный обратный отсчёт до дня рождения */}
      <div className="blog-global-summary__birthday">
        <span
          className={`blog-global-summary__headline blog-global-summary__headline--${countdown.tone}`}
        >
          {formatBirthdayHeadline(countdown.diffDays)}
        </span>
        {countdown.formattedDate && (
          <span className="blog-global-summary__date">{countdown.formattedDate}</span>
        )}
      </div>

      {/* 2. Крупный прогресс-бар с отображением процента прямо поверх полосы */}
      <div
        className={`blog-global-summary__bar ${
          completionPercent === 100 ? 'blog-global-summary__bar--done' : ''
        }`}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={completionPercent}
        aria-label={`Общая готовность блога: ${doneWorks} из ${totalWorks} (${completionPercent}%)`}
      >
        <div
          className="blog-global-summary__bar-fill"
          style={{ width: `${completionPercent}%` }}
          aria-hidden="true"
        />
        <span className="blog-global-summary__bar-label">{completionPercent}%</span>
      </div>

      {/* 3. Общая сводка одной фразой: готовые из всех + состав всех работ по тегам */}
      <p className="blog-global-summary__text">
        {doneVerb}{' '}
        <strong className="blog-global-summary__num blog-global-summary__num--amber">
          {doneWorks}
        </strong>{' '}
        {pluralizeRu(doneWorks, 'работа', 'работы', 'работ')} из{' '}
        <strong className="blog-global-summary__num">{totalWorks}</strong>, при этом среди них{' '}
        <strong className="blog-global-summary__num blog-global-summary__num--amber">
          {artCount}
        </strong>{' '}
        {pluralizeRu(artCount, 'арт', 'арта', 'артов')},{' '}
        <strong className="blog-global-summary__num blog-global-summary__num--cyan">
          {textCount}
        </strong>{' '}
        {pluralizeRu(textCount, 'текст', 'текста', 'текстов')} (с репликами),{' '}
        <strong className="blog-global-summary__num">{designCount}</strong>{' '}
        {pluralizeRu(
          designCount,
          'элемент оформления',
          'элемента оформления',
          'элементов оформления',
        )}
        ,{' '}
        <strong className="blog-global-summary__num blog-global-summary__num--red">
          {codeCount}
        </strong>{' '}
        {pluralizeRu(codeCount, 'блок кода', 'блока кода', 'блоков кода')} и{' '}
        <strong className="blog-global-summary__num">{otherCount}</strong>{' '}
        {pluralizeRu(otherCount, 'другая работа', 'другие работы', 'других работ')}.
      </p>
    </aside>
  );
}
