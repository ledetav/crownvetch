/**
 * Компонент диалогового слоя и текстового блока (z-index: 50) внутри каноничной 16:9 сцены.
 * Поддерживает два режима отображения:
 * - visual_novel: нижняя плашка диалога/мыслей с заголовком говорящего, кнопками выбора
 *   и панелью быстрых действий (Лог, Авто, Пауза);
 * - text_quest: атмосферный текстовый блок поверх катсцены с крупной читаемой типографикой
 *   и кнопкой продолжения.
 * Реализует единый контракт клавиатурного дублёра через физический код клавиши (Space / KeyE).
 */
import { useEffect } from 'react';
import type { GameChoice, GameSceneMode } from '../../types/game';

/** Свойства компонента диалогового окна и текстового квеста */
export interface GameDialogueBoxProps {
  /** Текущий режим сцены: текстовый блок справа поверх градиента или нижняя плашка новеллы */
  mode: GameSceneMode;
  /** Имя говорящего (для режима visual_novel; если не задано — отображается как мысли/повествование) */
  speaker?: string;
  /** Основной текст реплики, мыслей или абзаца повествования */
  text: string;
  /** Кнопки выбора игрока (отображаются над диалоговой плашкой) */
  choices?: GameChoice[];
  /** Доступная подпись кнопки продолжения для скринридеров и подсказки */
  advanceLabel?: string;
  /** Обработчик перехода дальше по клику/тапу или физическим клавишам Space / KeyE */
  onAdvance?: () => void;
  /** Блокировать ли обработку клавиатурных шорткатов (например, когда открыта модалка) */
  keyboardBlocked?: boolean;
}

/**
 * Рендерит текстовый блок справа (text_quest) или длинную нижнюю плашку новеллы (visual_novel) на слое z-index: 50.
 * @param props Содержимое реплики, выборы, режим отображения и обработчик перехода.
 * @returns JSX-разметка слоя текста и выборов.
 */
export function GameDialogueBox({
  mode,
  speaker,
  text,
  choices = [],
  advanceLabel = 'Далее',
  onAdvance,
  keyboardBlocked = false,
}: GameDialogueBoxProps) {
  const hasChoices = choices.length > 0;
  const canAdvance = Boolean(onAdvance) && !hasChoices;

  useEffect(() => {
    if (!canAdvance || keyboardBlocked) {
      return undefined;
    }

    /**
     * Физический дублёр клавиатуры (KeyE / Space) по ТЗ: работает независимо от раскладки (RU/EN).
     * Игнорирует ввод внутри текстовых полей и не дублирует клик по сфокусированным кнопкам.
     */
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }

      if (event.code !== 'Space' && event.code !== 'KeyE') {
        return;
      }

      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      // Если фокус на обычной кнопке и нажат Space — отдаём обработку браузеру, чтобы не было двойного клика
      if (event.code === 'Space' && target?.closest('button, a')) {
        return;
      }

      event.preventDefault();
      onAdvance?.();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [canAdvance, keyboardBlocked, onAdvance]);

  // Режим текстового квеста: колонка текста справа поверх тёмного градиента, переходящего в прозрачный
  if (mode === 'text_quest') {
    return (
      <div className="game-dialogue-layer game-dialogue-layer--quest">
        <aside className="game-quest-scrim" aria-label="Текстовый блок">
          <div
            className={`game-quest-block ${canAdvance ? 'game-quest-block--clickable' : ''}`}
            onClick={canAdvance ? onAdvance : undefined}
          >
            <div className="game-quest-block__header">
              <span className="game-dialogue-panel__narrator">
                {speaker ?? 'Повествование'}
              </span>
            </div>

            <p className="game-quest-block__text">{text}</p>

            {canAdvance && (
              <div className="game-quest-block__footer">
                <button
                  type="button"
                  className="game-advance-btn"
                  onClick={(event) => {
                    event.stopPropagation();
                    onAdvance?.();
                  }}
                  aria-label={advanceLabel}
                  title={advanceLabel}
                >
                  <svg
                    className="game-advance-btn__icon"
                    viewBox="0 0 16 16"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path
                      d="M5.5 3.25 L10.75 8 L5.5 12.75"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="square"
                      strokeLinejoin="miter"
                    />
                  </svg>
                </button>
              </div>
            )}
          </div>
        </aside>
      </div>
    );
  }

  // Режим визуальной новеллы: удлинённая нижняя плашка для мыслей, диалогов и выборов
  return (
    <div className="game-dialogue-layer game-dialogue-layer--vn">
      {/* Блок выборов игрока над диалоговой плашкой */}
      {hasChoices && (
        <div className="game-choices" role="group" aria-label="Выбор действия">
          {choices.map((choice, index) => (
            <button
              key={choice.id}
              type="button"
              className="game-choice-btn"
              onClick={choice.onSelect}
            >
              <span className="game-choice-btn__index" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="game-choice-btn__label">{choice.label}</span>
              {choice.hint && <span className="game-choice-btn__hint">{choice.hint}</span>}
            </button>
          ))}
        </div>
      )}

      <section
        className="game-dialogue-panel game-dialogue-panel--vn"
        aria-label="Диалоговое окно"
      >
        <div className="game-dialogue-panel__header">
          <div className="game-dialogue-panel__identity">
            {speaker ? (
              <span className="game-dialogue-panel__speaker">{speaker}</span>
            ) : (
              <span className="game-dialogue-panel__narrator">Мысли</span>
            )}
          </div>
        </div>

        {/* Текст реплики или мыслей */}
        <div
          className={`game-dialogue-panel__body ${canAdvance ? 'game-dialogue-panel__body--clickable' : ''}`}
          onClick={canAdvance ? onAdvance : undefined}
        >
          <p className="game-dialogue-panel__text">{text}</p>
        </div>

        {/* Компактная кнопка-стрелка перехода дальше */}
        {canAdvance && (
          <div className="game-dialogue-panel__footer">
            <button
              type="button"
              className="game-advance-btn"
              onClick={onAdvance}
              aria-label={advanceLabel}
              title={advanceLabel}
            >
              <svg
                className="game-advance-btn__icon"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M5.5 3.25 L10.75 8 L5.5 12.75"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="square"
                  strokeLinejoin="miter"
                />
              </svg>
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
