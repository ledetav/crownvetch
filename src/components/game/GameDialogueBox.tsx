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
  /** Текущий режим сцены: текстовый блок поверх катсцены или диалог визуальной новеллы */
  mode: GameSceneMode;
  /** Короткая метка текущей сцены (например, «Акт I · Сцена 1») */
  sceneLabel?: string;
  /** Имя говорящего (для режима visual_novel; если не задано — отображается как мысли/повествование) */
  speaker?: string;
  /** Основной текст реплики, мыслей или абзаца повествования */
  text: string;
  /** Кнопки выбора игрока (отображаются над диалоговой плашкой) */
  choices?: GameChoice[];
  /** Текст кнопки перехода к следующей реплике/сцене (если нет списка выборов) */
  advanceLabel?: string;
  /** Обработчик перехода дальше по клику/тапу или физическим клавишам Space / KeyE */
  onAdvance?: () => void;
  /** Включён ли режим автопрокрутки реплик */
  autoMode: boolean;
  /** Переключатель режима автопрокрутки */
  onToggleAuto: () => void;
  /** Открыть журнал истории диалогов (лог, z-index: 80) */
  onOpenLog: () => void;
  /** Открыть системное меню паузы и управления (z-index: 80) */
  onOpenPause: () => void;
  /** Блокировать ли обработку клавиатурных шорткатов (например, когда открыта модалка) */
  keyboardBlocked?: boolean;
}

/**
 * Рендерит диалоговое окно новеллы или текстовый квест на слое z-index: 50.
 * @param props Содержимое реплики, выборы, режим отображения и обработчики действий.
 * @returns JSX-разметка слоя диалога и быстрых действий.
 */
export function GameDialogueBox({
  mode,
  sceneLabel,
  speaker,
  text,
  choices = [],
  advanceLabel = 'Далее',
  onAdvance,
  autoMode,
  onToggleAuto,
  onOpenLog,
  onOpenPause,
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

  return (
    <div
      className={`game-dialogue-layer ${
        mode === 'text_quest' ? 'game-dialogue-layer--quest' : 'game-dialogue-layer--vn'
      }`}
    >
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

      {/* Основная панель текста (разная композиция для текстового блока и визуальной новеллы) */}
      <section
        className={`game-dialogue-panel ${
          mode === 'text_quest' ? 'game-dialogue-panel--quest' : 'game-dialogue-panel--vn'
        }`}
        aria-label={mode === 'text_quest' ? 'Текстовый блок' : 'Диалоговое окно'}
      >
        <div className="game-dialogue-panel__header">
          <div className="game-dialogue-panel__identity">
            {speaker ? (
              <span className="game-dialogue-panel__speaker">{speaker}</span>
            ) : (
              <span className="game-dialogue-panel__narrator">
                {mode === 'text_quest' ? 'Повествование' : 'Мысли'}
              </span>
            )}
            {sceneLabel && <span className="game-dialogue-panel__scene">{sceneLabel}</span>}
          </div>

          {/* Панель быстрых действий (лог, авто, пауза) */}
          <div className="game-quick-actions" role="toolbar" aria-label="Быстрые действия">
            <button
              type="button"
              className="game-quick-btn"
              onClick={onOpenLog}
            >
              Лог
            </button>
            <button
              type="button"
              className={`game-quick-btn ${autoMode ? 'game-quick-btn--active' : ''}`}
              aria-pressed={autoMode}
              onClick={onToggleAuto}
            >
              Авто
            </button>
            <button
              type="button"
              className="game-quick-btn"
              onClick={onOpenPause}
            >
              Меню
            </button>
          </div>
        </div>

        {/* Текст реплики или текстового блока */}
        <div
          className={`game-dialogue-panel__body ${canAdvance ? 'game-dialogue-panel__body--clickable' : ''}`}
          onClick={canAdvance ? onAdvance : undefined}
        >
          <p className="game-dialogue-panel__text">{text}</p>
        </div>

        {/* Нижняя строка продолжения с подсказкой физического дублёра Space / E */}
        {canAdvance && (
          <div className="game-dialogue-panel__footer">
            <span className="game-dialogue-panel__keyhint">Space / E</span>
            <button
              type="button"
              className="game-advance-btn"
              onClick={onAdvance}
            >
              <span>{advanceLabel}</span>
              <span className="game-advance-btn__arrow" aria-hidden="true">
                →
              </span>
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
