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

  const paragraphs = text
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);
  // Для длинных многоабзацных блоков справа включаем чуть более плотную типографику, чтобы текст целиком помещался в 1280×720
  const isDenseQuest = mode === 'text_quest' && text.length > 900;

  /** Рендерит нижний элемент продолжения: на ПК — медленно мигающую подсказку про Пробел, на телефоне — простую стрелку без обводки */
  const renderAdvanceControl = (stopProp = false) => {
    const footerClassName =
      mode === 'text_fullscreen'
        ? 'game-fullscreen-block__footer'
        : mode === 'text_quest'
          ? 'game-quest-block__footer'
          : 'game-dialogue-panel__footer';

    return (
      <div className={footerClassName}>
        <button
          type="button"
          className="game-advance-prompt"
          onClick={(event) => {
            if (stopProp) {
              event.stopPropagation();
            }
            onAdvance?.();
          }}
        >
          Нажмите Пробел, чтобы продолжить
        </button>

        <button
          type="button"
          className="game-advance-arrow"
          onClick={(event) => {
            if (stopProp) {
              event.stopPropagation();
            }
            onAdvance?.();
          }}
          aria-label={advanceLabel}
          title={advanceLabel}
        >
          <svg
            className="game-advance-arrow__icon"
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
    );
  };

  // Полноэкранный тёмный текстовый режим (например, вступление Акта I)
  if (mode === 'text_fullscreen') {
    return (
      <div className="game-dialogue-layer game-dialogue-layer--fullscreen">
        <div
          className={`game-fullscreen-backdrop ${canAdvance ? 'game-fullscreen-backdrop--clickable' : ''}`}
          onClick={canAdvance ? onAdvance : undefined}
        >
          <article className="game-fullscreen-block" aria-label="Полноэкранный текст">
            <div className="game-fullscreen-block__paragraphs">
              {paragraphs.map((paragraph, index) => (
                <p key={index} className="game-fullscreen-block__text">
                  {paragraph}
                </p>
              ))}
            </div>
            {canAdvance && renderAdvanceControl(true)}
          </article>
        </div>
      </div>
    );
  }

  // Режим текстового квеста: чистый блок текста справа без заголовка поверх тёмного градиента в прозрачность
  if (mode === 'text_quest') {
    return (
      <div className="game-dialogue-layer game-dialogue-layer--quest">
        <aside
          className={`game-quest-scrim ${isDenseQuest ? 'game-quest-scrim--wide' : ''}`}
          aria-label="Текстовый блок"
        >
          <div
            className={`game-quest-block ${isDenseQuest ? 'game-quest-block--dense' : ''} ${
              canAdvance ? 'game-quest-block--clickable' : ''
            }`}
            onClick={canAdvance ? onAdvance : undefined}
          >
            <div className="game-quest-block__paragraphs">
              {paragraphs.map((paragraph, index) => (
                <p key={index} className="game-quest-block__text">
                  {paragraph}
                </p>
              ))}
            </div>
            {canAdvance && renderAdvanceControl(true)}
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

        {/* Продолжение: медленно мигающая подсказка на ПК / простая стрелка > на телефоне */}
        {canAdvance && renderAdvanceControl(false)}
      </section>
    </div>
  );
}
