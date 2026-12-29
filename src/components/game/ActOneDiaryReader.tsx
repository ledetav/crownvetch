/**
 * Универсальная интерактивная читалка дневника Лин Сюаня поверх раскрытых PNG-страниц.
 * Используется в двух сценариях:
 * 1) Акт I (Сцена 9.2, mode = 'read'): чтение 4 разворотов с приветственной подсказкой о смене шрифта,
 *    компактными стрелками-галочками по краям страниц, угловой кнопкой «Рукописный» / «Обычный»
 *    и кнопкой «Завершить чтение» на последнем развороте;
 * 2) Акт III (Сцена 4, дедукция #2, mode = 'select'): просмотр тех же 4 разворотов с кнопкой
 *    «Выбрать разворот», возвратом «← К дедукции» и сообщением при ошибочном выборе.
 */
import { useCallback, useEffect, useState } from 'react';
import {
  ACT_ONE_DIARY_SPREADS,
  type DiaryPageContent,
  type DiarySpread,
} from '../../data/actOneDiaryContent';
import { DiaryInkblotGraphic } from './DiaryInkblotGraphic';

/** Входные свойства интерактивной читалки дневника */
export interface ActOneDiaryReaderProps {
  /** Режим работы читалки: 'read' (чтение в Акте I) или 'select' (выбор разворота в дедукции Акта III) */
  mode?: 'read' | 'select';
  /** Набор разворотов (по умолчанию используются 4 каноничных разворота Акта I) */
  spreads?: DiarySpread[];
  /** Показывать ли стартовую всплывающую подсказку с фокусом на кнопке смены шрифта */
  showFontOnboarding?: boolean;
  /** Обработчик нажатия кнопки «Завершить чтение» на последнем развороте (режим 'read') */
  onFinishReading?: () => void;
  /** Обработчик нажатия кнопки «Выбрать разворот» в дедукции Акта III (режим 'select', индекс 0..3) */
  onSelectSpread?: (spreadIndex: number) => void;
  /** Обработчик смены открытого разворота (для сброса подсказок родителя) */
  onSpreadChange?: (spreadIndex: number) => void;
  /** Обработчик возврата к доске дедукции без выбора разворота (режим 'select') */
  onClose?: () => void;
  /** Сообщение об ошибке при выборе неподходящего разворота в дедукции Акта III */
  selectionFeedback?: string | null;
}

/**
 * Отрисовывает одну страницу разворота: заголовок даты, абзацы, оборванную строку,
 * акварельную чернильную кляксу и опциональную кнопку завершения чтения в нижней части листа.
 * @param props Данные страницы, режим шрифта и опциональная кнопка завершения.
 * @returns JSX-разметка колонки страницы дневника.
 */
function DiaryPageColumn({
  page,
  printedMode,
  showFinishButton,
  onFinishReading,
}: {
  page: DiaryPageContent;
  printedMode: boolean;
  showFinishButton?: boolean;
  onFinishReading?: () => void;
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
        <div className="act-diary-inkblot">
          <DiaryInkblotGraphic ariaLabel="Бурая чернильная клякса под оборванной записью" />
        </div>
      )}

      {showFinishButton && onFinishReading && (
        <div className="act-diary-page__finish-wrap">
          <button
            type="button"
            className="act-diary-finish-btn"
            onClick={onFinishReading}
          >
            <span>Завершить чтение</span>
            <span aria-hidden="true">✓</span>
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * Рендерит интерактивный слой чтения/выбора разворотов дневника поверх раскрытых страниц на 16:9 холсте.
 * @param props Конфигурация режима работы, колбэки перелистывания, завершения и выбора разворота.
 * @returns JSX-разметка читалки дневника с краевыми галочками и угловым переключателем шрифта.
 */
export function ActOneDiaryReader({
  mode = 'read',
  spreads = ACT_ONE_DIARY_SPREADS,
  showFontOnboarding,
  onFinishReading,
  onSelectSpread,
  onSpreadChange,
  onClose,
  selectionFeedback,
}: ActOneDiaryReaderProps) {
  const [spreadIndex, setSpreadIndex] = useState(0);
  const [printedMode, setPrintedMode] = useState(false);
  // По умолчанию показываем онбординг-подсказку про смену шрифта в режиме чтения Акта I
  const shouldOnboard = showFontOnboarding ?? mode === 'read';
  const [onboardingOpen, setOnboardingOpen] = useState(shouldOnboard);

  const totalSpreads = spreads.length;
  const activeSpread = spreads[spreadIndex] ?? spreads[0];
  const isFirstSpread = spreadIndex === 0;
  const isLastSpread = spreadIndex === totalSpreads - 1;

  /** Перелистывает на указанный индекс разворота в допустимых границах */
  const goToSpread = useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(totalSpreads - 1, nextIndex));
      setSpreadIndex((prev) => {
        if (prev !== clamped) {
          onSpreadChange?.(clamped);
        }
        return clamped;
      });
    },
    [onSpreadChange, totalSpreads],
  );

  /** Закрывает стартовую подсказку с фокусом на кнопке переключения шрифта */
  const dismissOnboarding = useCallback(() => {
    setOnboardingOpen(false);
  }, []);

  /** Переключает режим шрифта («Рукописный» ↔ «Обычный») и закрывает подсказку при первом клике */
  const handleToggleFont = useCallback(() => {
    setPrintedMode((prev) => !prev);
    setOnboardingOpen(false);
  }, []);

  // Поддерживаем перелистывание разворотов стрелками клавиатуры и закрытие подсказки по Enter / Space / Escape
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }

      if (onboardingOpen) {
        if (event.key === 'Escape' || event.key === 'Enter' || event.code === 'Space') {
          event.preventDefault();
          dismissOnboarding();
        }
        return;
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goToSpread(spreadIndex - 1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        goToSpread(spreadIndex + 1);
      } else if (event.key === 'Escape' && mode === 'select' && onClose) {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [dismissOnboarding, goToSpread, mode, onClose, onboardingOpen, spreadIndex]);

  return (
    <section
      className={`act-diary-reader ${mode === 'select' ? 'act-diary-reader--select' : ''}`}
      aria-label={`Дневник Лин Сюаня — разворот ${activeSpread.index} из ${totalSpreads}`}
    >
      {/* Две текстовые колонки строго внутри кремовых страниц + компактные галочки на полях дневника */}
      <div className="act-diary-reader__book-frame">
        <button
          type="button"
          className="act-diary-edge-chevron act-diary-edge-chevron--prev"
          disabled={isFirstSpread}
          onClick={() => goToSpread(spreadIndex - 1)}
          aria-label="Предыдущий разворот дневника"
          title="Предыдущий разворот (←)"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <polyline points="15 4 7 12 15 20" />
          </svg>
        </button>

        <div className="act-diary-reader__spread" key={`${activeSpread.index}-${printedMode ? 'p' : 'h'}`}>
          <div className="act-diary-reader__page-slot act-diary-reader__page-slot--left">
            <DiaryPageColumn page={activeSpread.leftPage} printedMode={printedMode} />
          </div>
          <div className="act-diary-reader__page-slot act-diary-reader__page-slot--right">
            <DiaryPageColumn
              page={activeSpread.rightPage}
              printedMode={printedMode}
              showFinishButton={mode === 'read' && isLastSpread}
              onFinishReading={onFinishReading}
            />
          </div>
        </div>

        <button
          type="button"
          className="act-diary-edge-chevron act-diary-edge-chevron--next"
          disabled={isLastSpread}
          onClick={() => goToSpread(spreadIndex + 1)}
          aria-label="Следующий разворот дневника"
          title="Следующий разворот (→)"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <polyline points="9 4 17 12 9 20" />
          </svg>
        </button>

        {/* Аккуратный колонтитул с номером и датой разворота на нижней кромке книги */}
        <div className="act-diary-reader__folio" aria-live="polite">
          <span>{activeSpread.index} / {totalSpreads}</span>
          <span aria-hidden="true">·</span>
          <span>{activeSpread.label}</span>
        </div>
      </div>

      {/* Плашка отклика при ошибочном выборе разворота в дедукции Акта III */}
      {mode === 'select' && selectionFeedback && (
        <div className="act-diary-select-feedback" role="alert">
          {selectionFeedback}
        </div>
      )}

      {/* Кнопки режима дедукции Акта III: возврат к доске (слева внизу) и выбор разворота (по центру внизу) */}
      {mode === 'select' && (
        <>
          {onClose && (
            <button
              type="button"
              className="act-diary-corner-back"
              onClick={onClose}
            >
              <span aria-hidden="true">←</span>
              <span>К дедукции</span>
            </button>
          )}

          {onSelectSpread && (
            <button
              type="button"
              className="act-diary-select-btn"
              onClick={() => onSelectSpread(spreadIndex)}
            >
              <span>Выбрать разворот</span>
              <span aria-hidden="true">✓</span>
            </button>
          )}
        </>
      )}

      {/* Затемняющий фон и всплывающая подсказка-фокус на кнопке смены шрифта перед чтением */}
      {onboardingOpen && (
        <>
          <div
            className="act-diary-onboarding-scrim"
            onClick={dismissOnboarding}
            aria-hidden="true"
          />
          <div
            className="act-diary-onboarding-tip"
            role="dialog"
            aria-modal="true"
            aria-label="Подсказка о смене шрифта дневника"
          >
            <p className="act-diary-onboarding-tip__text">
              Здесь можно переключить шрифт дневника на обычный, если рукописный почерк тяжело читать.
            </p>
            <button
              type="button"
              className="act-diary-onboarding-tip__dismiss"
              onClick={dismissOnboarding}
            >
              Понятно
            </button>
          </div>
        </>
      )}

      {/* Компактный переключатель шрифта в правом нижнем углу: подпись отражает выбранный шрифт */}
      <button
        type="button"
        className={`act-diary-font-toggle ${printedMode ? 'act-diary-font-toggle--printed' : ''} ${
          onboardingOpen ? 'act-diary-font-toggle--spotlight' : ''
        }`}
        onClick={handleToggleFont}
        aria-pressed={printedMode}
        title="Переключить шрифт дневника между рукописным и обычным"
      >
        {printedMode ? 'Обычный' : 'Рукописный'}
      </button>
    </section>
  );
}
