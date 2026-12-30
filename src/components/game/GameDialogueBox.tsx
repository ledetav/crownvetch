/**
 * Компонент диалогового слоя и текстового блока (z-index: 50) внутри каноничной 16:9 сцены.
 * Поддерживает три режима отображения:
 * - text_fullscreen: полноэкранное тёмное вступление с выровненными абзацами и красной строкой;
 * - text_quest: боковой текстовый блок (справа или слева) поверх тёмного градиента без заголовка;
 * - visual_novel: удлинённая нижняя плашка диалога/мыслей с именем говорящего и кнопками выбора.
 * Обеспечивает стриминговое (посимвольное) появление текста без скачков строк:
 * первое нажатие Space / KeyE или клик по экрану мгновенно раскрывает весь текст целиком,
 * второе — переходит к следующему шагу.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  splitTextParagraphs,
  useTypewriterText,
} from '../../hooks/useTypewriterText';
import type { GameChoice, GameSceneMode } from '../../types/game';
import {
  joinInlineSegmentsText,
  parseInlineItalicSegments,
  sliceParsedParagraphsByCount,
} from '../../utils/gameInlineText';

/** Задержка появления напоминалки «Нажмите Пробел» в первой полноэкранной сцене после завершения печати (мс) */
const FULLSCREEN_PROMPT_DELAY_MS = 2600;

/** Свойства компонента диалогового окна и текстового квеста */
export interface GameDialogueBoxProps {
  /** Текущий режим сцены: полноэкранный текст, текстовый блок справа или нижняя плашка новеллы */
  mode: GameSceneMode;
  /** Имя говорящего (для режима visual_novel; если не задано — заголовок скрывается, выводится чистое повествование) */
  speaker?: string;
  /** Выделять ли имя говорящего курсивом (например, когда голос Чэн Сяоши звучит в голове) */
  speakerItalic?: boolean;
  /** Выделять ли текст курсивом (используется для мыслей персонажа в режиме visual_novel) */
  italic?: boolean;
  /** Увеличенный акцентный шрифт для резких окриков и восклицаний */
  largeText?: boolean;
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
  /** Скрыт ли визуально слой диалога (глазик): не размонтирует компонент, чтобы сохранить прогресс текста */
  hidden?: boolean;
  /** Приостановить ли стриминговое появление текста (например, при скрытом интерфейсе или открытом Логе) */
  paused?: boolean;
  /** Есть ли на текущей сцене активные кликабельные хотспоты поверх фона (чтобы не перехватывать клики по ним вне печати) */
  hasHotspots?: boolean;
  /** Сторона экрана для колонки повествования в режиме text_quest ('right' по умолчанию или 'left') */
  textSide?: 'left' | 'right';
}

/**
 * Рендерит полноэкранный текст, боковой текстовый блок (text_quest) или нижнюю плашку новеллы (visual_novel) на слое z-index: 50.
 * @param props Содержимое реплики, выборы, режим отображения и обработчик перехода.
 * @returns JSX-разметка слоя текста и выборов.
 */
export function GameDialogueBox({
  mode,
  speaker,
  speakerItalic = false,
  italic = false,
  largeText = false,
  text,
  choices = [],
  advanceLabel = 'Далее',
  onAdvance,
  keyboardBlocked = false,
  hidden = false,
  paused = false,
  hasHotspots = false,
  textSide = 'right',
}: GameDialogueBoxProps) {
  const hasChoices = choices.length > 0;
  const canAdvance = Boolean(onAdvance) && !hasChoices;

  // Разбиваем текст на абзацы с поддержкой встроенного курсива (*фрагмент*) и запускаем потоковую печать
  const parsedParagraphs = useMemo(
    () => splitTextParagraphs(text).map(parseInlineItalicSegments),
    [text],
  );
  const plainParagraphs = useMemo(
    () => parsedParagraphs.map(joinInlineSegmentsText),
    [parsedParagraphs],
  );
  const charsPerSecond = mode === 'visual_novel' ? 52 : 74;
  const { visibleCount, isTyping, revealAll } = useTypewriterText(
    plainParagraphs,
    charsPerSecond,
    paused,
  );
  const streamedParagraphs = useMemo(
    () => sliceParsedParagraphsByCount(parsedParagraphs, visibleCount),
    [parsedParagraphs, visibleCount],
  );

  // В первой полноэкранной сцене напоминалка про Пробел появляется не сразу, а спустя пару секунд после печати
  const [delayedPrompt, setDelayedPrompt] = useState<{ key: string; ready: boolean }>({
    key: text,
    ready: false,
  });

  const isFullscreenPromptReady =
    mode !== 'text_fullscreen' || (delayedPrompt.key === text && delayedPrompt.ready);

  useEffect(() => {
    if (mode !== 'text_fullscreen' || isTyping || paused) {
      return undefined;
    }

    if (delayedPrompt.key === text && delayedPrompt.ready) {
      return undefined;
    }

    const timerId = window.setTimeout(() => {
      setDelayedPrompt({ key: text, ready: true });
    }, FULLSCREEN_PROMPT_DELAY_MS);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [mode, isTyping, paused, text, delayedPrompt.key, delayedPrompt.ready]);

  const isAdvanceHidden = isTyping || !isFullscreenPromptReady;

  // Первое действие во время печати раскрывает текст целиком, последующее — переходит к следующей сцене
  const handlePrimaryAction = useCallback(() => {
    if (isTyping) {
      revealAll();
      return;
    }
    if (canAdvance) {
      onAdvance?.();
    }
  }, [isTyping, revealAll, canAdvance, onAdvance]);

  const canInteract = isTyping || canAdvance;

  useEffect(() => {
    if (!canInteract || keyboardBlocked) {
      return undefined;
    }

    /**
     * Физический дублёр клавиатуры (KeyE / Space) по ТЗ: работает независимо от раскладки (RU/EN).
     * Во время потокового появления раскрывает весь текст сразу (в том числе перед выборами),
     * после завершения печати — переводит сцену на следующий шаг.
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
      handlePrimaryAction();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [canInteract, keyboardBlocked, handlePrimaryAction]);

  /**
   * Рендерит абзацы со стабильной геометрией: скрытый хвост занимает финальное место через visibility: hidden,
   * а встроенные курсивные фрагменты (*...*) оборачиваются в <em> в обеих частях строки.
   * @param className CSS-класс тега абзаца для текущего режима.
   */
  const renderStreamedParagraphs = (className: string) =>
    streamedParagraphs.map((segments, paragraphIndex) => (
      <p key={paragraphIndex} className={className}>
        {segments.map((segment, segmentIndex) => {
          const hiddenClass = segment.visible ? undefined : 'game-typewriter-hidden';
          const hiddenAria = segment.visible ? undefined : true;

          return segment.italic ? (
            <em key={segmentIndex} className={hiddenClass} aria-hidden={hiddenAria}>
              {segment.text}
            </em>
          ) : (
            <span key={segmentIndex} className={hiddenClass} aria-hidden={hiddenAria}>
              {segment.text}
            </span>
          );
        })}
      </p>
    ));

  /** Рендерит нижний элемент продолжения: на ПК — медленно мигающую подсказку про Пробел, на телефоне — простую стрелку без обводки */
  const renderAdvanceControl = (stopProp = false) => {
    const footerClassName =
      mode === 'text_fullscreen'
        ? 'game-fullscreen-block__footer'
        : mode === 'text_quest'
          ? 'game-quest-block__footer'
          : 'game-dialogue-panel__footer';

    return (
      <div className={`${footerClassName} ${isAdvanceHidden ? 'game-reveal-wait' : ''}`}>
        <button
          type="button"
          className="game-advance-prompt"
          tabIndex={isAdvanceHidden ? -1 : 0}
          onClick={(event) => {
            if (stopProp) {
              event.stopPropagation();
            }
            handlePrimaryAction();
          }}
        >
          Нажмите Пробел, чтобы продолжить
        </button>

        <button
          type="button"
          className="game-advance-arrow"
          tabIndex={isAdvanceHidden ? -1 : 0}
          onClick={(event) => {
            if (stopProp) {
              event.stopPropagation();
            }
            handlePrimaryAction();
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

  const hiddenLayerClass = hidden ? 'game-dialogue-layer--hidden' : '';

  // Полноэкранный тёмный текстовый режим (например, вступление Акта I)
  if (mode === 'text_fullscreen') {
    return (
      <div
        className={`game-dialogue-layer game-dialogue-layer--fullscreen ${hiddenLayerClass}`}
        aria-hidden={hidden || undefined}
      >
        <div
          className={`game-fullscreen-backdrop ${canInteract ? 'game-fullscreen-backdrop--clickable' : ''}`}
          onClick={canInteract && !hidden ? handlePrimaryAction : undefined}
        >
          <article
            key={text}
            className="game-fullscreen-block game-step-enter"
            aria-label="Полноэкранный текст"
          >
            <div className="game-fullscreen-block__paragraphs">
              {renderStreamedParagraphs('game-fullscreen-block__text')}
            </div>
          </article>
          {/* В первой сцене напоминалка появляется по центру внизу экрана спустя пару секунд */}
          {canAdvance && renderAdvanceControl(true)}
        </div>
      </div>
    );
  }

  // Режим текстового квеста: чистый блок текста сбоку (справа или слева) без заголовка поверх тёмного градиента в прозрачность
  if (mode === 'text_quest') {
    const isLeftQuest = textSide === 'left';
    return (
      <div
        className={`game-dialogue-layer game-dialogue-layer--quest ${
          isLeftQuest ? 'game-dialogue-layer--quest-left' : ''
        } ${canInteract && !hidden ? 'game-dialogue-layer--interactive' : ''} ${hiddenLayerClass}`}
        aria-hidden={hidden || undefined}
        onClick={canInteract && !hidden ? handlePrimaryAction : undefined}
      >
        <aside
          className={`game-quest-scrim ${isLeftQuest ? 'game-quest-scrim--left' : ''}`}
          aria-label="Текстовый блок"
        >
          <div
            key={text}
            className={`game-quest-block game-step-enter ${
              canInteract ? 'game-quest-block--clickable' : ''
            }`}
          >
            <div className="game-quest-block__paragraphs">
              {renderStreamedParagraphs('game-quest-block__text')}
            </div>
            {canAdvance && renderAdvanceControl(true)}
          </div>
        </aside>
      </div>
    );
  }

  // В режиме новеллы без хотспотов и выборов оставляем слой кликабельным постоянно:
  // это избавляет браузер от переключения pointer-events при раскрытии текста и позволяет двигаться по диалогу кликом по экрану
  const vnStageClickHandler =
    !hidden && !hasHotspots && !hasChoices && canInteract
      ? handlePrimaryAction
      : isTyping && !hidden
        ? revealAll
        : undefined;

  // Режим визуальной новеллы: удлинённая нижняя плашка для мыслей, диалогов и выборов
  return (
    <div
      className={`game-dialogue-layer game-dialogue-layer--vn ${
        vnStageClickHandler ? 'game-dialogue-layer--interactive' : ''
      } ${hiddenLayerClass}`}
      aria-hidden={hidden || undefined}
      onClick={vnStageClickHandler}
    >
      {/* Блок выборов игрока над диалоговой плашкой (плавно появляется после завершения печати) */}
      {hasChoices && (
        <div
          className={`game-choices ${isTyping ? 'game-reveal-wait' : ''}`}
          role="group"
          aria-label="Выбор действия"
        >
          {choices.map((choice, index) => (
            <button
              key={choice.id}
              type="button"
              className="game-choice-btn"
              tabIndex={isTyping ? -1 : 0}
              onClick={(event) => {
                event.stopPropagation();
                choice.onSelect();
              }}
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
        className={`game-dialogue-panel game-dialogue-panel--vn ${
          speaker ? '' : 'game-dialogue-panel--no-header'
        }`}
        aria-label="Диалоговое окно"
      >
        {/* Имя говорящего выводим только для мыслей/реплик персонажа; для повествования тайтл скрывается полностью */}
        {speaker && (
          <div className="game-dialogue-panel__header">
            <div className="game-dialogue-panel__identity">
              <span
                className={`game-dialogue-panel__speaker ${
                  speakerItalic ? 'game-dialogue-panel__speaker--italic' : ''
                }`}
              >
                {speaker}
              </span>
            </div>
          </div>
        )}

        {/* Текст реплики, мыслей или повествования */}
        <div
          key={text}
          className={`game-dialogue-panel__body game-step-enter ${
            canInteract ? 'game-dialogue-panel__body--clickable' : ''
          }`}
          onClick={
            canInteract
              ? (event) => {
                  event.stopPropagation();
                  handlePrimaryAction();
                }
              : undefined
          }
        >
          <div className="game-dialogue-panel__paragraphs">
            {renderStreamedParagraphs(
              `game-dialogue-panel__text ${italic ? 'game-dialogue-panel__text--italic' : ''} ${
                largeText ? 'game-dialogue-panel__text--shout' : ''
              }`,
            )}
          </div>
        </div>

        {/* Продолжение: медленно мигающая подсказка на ПК / простая стрелка > на телефоне */}
        {canAdvance && renderAdvanceControl(true)}
      </section>
    </div>
  );
}
