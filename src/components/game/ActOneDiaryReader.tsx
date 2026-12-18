/**
 * Интерактивная читалка дневника Лин Сюаня поверх раскрытых страниц (Сцена 9.2, z-index: 60).
 * Отображает 4 разворота на левой и правой страницах дневника, переключатель шрифта
 * «Рукописный ↔ Печатный», бурую чернильную кляксу под оборванной строкой 24 ноября,
 * нижнюю навигацию со стрелками перелистывания и кнопку «Завершить чтение» на последнем развороте.
 */
import { useEffect, useState } from 'react';
import {
  ACT_ONE_DIARY_SPREADS,
  type DiaryPageContent,
} from '../../data/actOneDiaryContent';

/** Входные свойства интерактивной читалки дневника */
export interface ActOneDiaryReaderProps {
  /** Обработчик нажатия кнопки «Завершить чтение» на 4-м развороте */
  onFinishReading: () => void;
}

/**
 * Отрисовывает одну страницу разворота (заголовок даты, абзацы, оборванную строку и кляксу).
 * @param props Данные страницы дневника и признак печатного режима шрифта.
 * @returns JSX-разметка колонки страницы дневника.
 */
function DiaryPageColumn({
  page,
  printedMode,
}: {
  page: DiaryPageContent;
  printedMode: boolean;
}) {
  return (
    <div
      className={`act-diary-page ${printedMode ? 'act-diary-page--printed' : 'act-diary-page--handwritten'} ${
        page.shakyStyle ? 'act-diary-page--shaky' : ''
      }`}
    >
      {page.dateHeading && <h3 className="act-diary-page__date">{page.dateHeading}</h3>}

      {page.paragraphs.map((paragraph, index) => (
        <p key={index} className="act-diary-page__paragraph">
          {paragraph}
        </p>
      ))}

      {page.interruptedLine && (
        <p className="act-diary-page__interrupted">{page.interruptedLine}</p>
      )}

      {page.hasInkblot && (
        <div className="act-diary-inkblot" aria-label="Бурая чернильная клякса под оборванной записью">
          <svg
            className="act-diary-inkblot__svg"
            viewBox="0 0 320 76"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <defs>
              <filter id="reader-ink-blur" x="-15%" y="-25%" width="130%" height="150%">
                <feGaussianBlur stdDeviation="1.6" />
              </filter>
            </defs>
            <g filter="url(#reader-ink-blur)">
              <path
                d="M28 40 C58 18 118 14 176 24 C224 32 268 18 296 34 C306 42 292 58 258 58 C218 58 192 48 142 54 C94 60 44 62 24 48 C18 44 20 44 28 40 Z"
                fill="#2d1c13"
                opacity="0.88"
              />
              <ellipse cx="148" cy="36" rx="74" ry="15" transform="rotate(-3 148 36)" fill="#1d120c" opacity="0.86" />
              <ellipse cx="222" cy="44" rx="44" ry="12" transform="rotate(6 222 44)" fill="#3b2519" opacity="0.72" />
              <circle cx="16" cy="50" r="6" fill="#321f15" opacity="0.76" />
              <circle cx="304" cy="24" r="4.5" fill="#2c1b12" opacity="0.74" />
              <circle cx="282" cy="64" r="3.5" fill="#3b2519" opacity="0.65" />
            </g>
          </svg>
        </div>
      )}
    </div>
  );
}

/**
 * Рендерит интерактивный слой чтения дневника поверх раскрытых страниц на 16:9 холсте.
 * @param props Колбэк завершения чтения на последнем развороте.
 * @returns JSX-разметка читалки дневника с постраничной навигацией.
 */
export function ActOneDiaryReader({ onFinishReading }: ActOneDiaryReaderProps) {
  const [spreadIndex, setSpreadIndex] = useState(0);
  const [printedMode, setPrintedMode] = useState(false);

  const totalSpreads = ACT_ONE_DIARY_SPREADS.length;
  const activeSpread = ACT_ONE_DIARY_SPREADS[spreadIndex];
  const isFirstSpread = spreadIndex === 0;
  const isLastSpread = spreadIndex === totalSpreads - 1;

  // Поддерживаем перелистывание разворотов стрелками клавиатуры (ArrowLeft / ArrowRight)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setSpreadIndex((prev) => Math.max(0, prev - 1));
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        setSpreadIndex((prev) => Math.min(totalSpreads - 1, prev + 1));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [totalSpreads]);

  return (
    <section
      className="act-diary-reader"
      aria-label={`Дневник Лин Сюаня — разворот ${activeSpread.index} из ${totalSpreads}`}
    >
      {/* Две колонки текста строго внутри границ левой и правой страниц раскрытого дневника */}
      <div className="act-diary-reader__spread" key={`${activeSpread.index}-${printedMode ? 'p' : 'h'}`}>
        <div className="act-diary-reader__page-slot act-diary-reader__page-slot--left">
          <DiaryPageColumn page={activeSpread.leftPage} printedMode={printedMode} />
        </div>
        <div className="act-diary-reader__page-slot act-diary-reader__page-slot--right">
          <DiaryPageColumn page={activeSpread.rightPage} printedMode={printedMode} />
        </div>
      </div>

      {/* Нижняя панель управления: стрелки перелистывания, переключение шрифта и кнопка завершения */}
      <div className="act-diary-reader__controls">
        <button
          type="button"
          className="act-diary-nav-btn"
          disabled={isFirstSpread}
          onClick={() => setSpreadIndex((prev) => Math.max(0, prev - 1))}
          aria-label="Предыдущий разворот дневника"
        >
          <span aria-hidden="true">←</span>
          <span>Назад</span>
        </button>

        <div className="act-diary-reader__center-bar">
          <span className="act-diary-reader__counter">
            Разворот {activeSpread.index} / {totalSpreads} · {activeSpread.label}
          </span>

          <button
            type="button"
            className={`act-diary-font-toggle ${printedMode ? 'act-diary-font-toggle--printed' : ''}`}
            onClick={() => setPrintedMode((prev) => !prev)}
            aria-pressed={printedMode}
            title="Переключить почерк на более разборчивый печатный шрифт"
          >
            {printedMode ? 'Шрифт: Печатный' : 'Шрифт: Рукописный'}
          </button>
        </div>

        {isLastSpread ? (
          <button
            type="button"
            className="act-diary-nav-btn act-diary-nav-btn--finish"
            onClick={onFinishReading}
          >
            <span>Завершить чтение</span>
            <span aria-hidden="true">✓</span>
          </button>
        ) : (
          <button
            type="button"
            className="act-diary-nav-btn"
            onClick={() => setSpreadIndex((prev) => Math.min(totalSpreads - 1, prev + 1))}
            aria-label="Следующий разворот дневника"
          >
            <span>Далее</span>
            <span aria-hidden="true">→</span>
          </button>
        )}
      </div>
    </section>
  );
}
