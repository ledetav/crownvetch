/**
 * Единая каноничная 16:9 игровая рамка (1280×720) для визуальной новеллы и текстового квеста.
 * Реализует строгую 8-слойную иерархию z-index из ТЗ (src/data/tzBlogInterface.json):
 * 10 — базовый фон сцены или катсцена;
 * 20 — PNG-оверлеи состояний и кликабельные хотспоты предметов;
 * 30 — спрайты персонажей;
 * 40 — фильтр эпохи (pointer-events: none; для 1859 — виньетка, сепия, зерно);
 * 50 — диалоговое окно, текстовый блок, выборы и быстрые действия;
 * 60 — интерактивные модалки мини-игр и читалок;
 * 70 — виджет электронных часов;
 * 80 — системные меню (история диалогов / лог, пауза и управление).
 *
 * На мобильных и планшетах повторяет механику страницы «О персонаже»:
 * в вертикальной ориентации показывает заглушку RotateDeviceOverlay,
 * а в горизонтальной равномерно масштабирует 16:9 сцену целиком.
 */
import { memo, useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { RotateDeviceOverlay, type RotateDeviceLinkItem } from '../darkroom/RotateDeviceOverlay';
import {
  GAME_STAGE_BASE_HEIGHT,
  GAME_STAGE_BASE_WIDTH,
  useGameStageScale,
} from '../../hooks/useGameStageScale';
import { splitTextParagraphs } from '../../hooks/useTypewriterText';
import type {
  GameChoice,
  GameEpochMode,
  GameHotspot,
  GameLogEntry,
  GameOverlayLayer,
  GameSceneAction,
  GameSceneMode,
  GameSpriteItem,
} from '../../types/game';
import { getPreloadedAssetUrl } from '../../services/gameAssetPreloader';
import { GameDialogueBox } from './GameDialogueBox';
import { parseInlineItalicSegments } from '../../utils/gameInlineText';

/** Ссылки в заглушке поворота экрана на маршруте игры (ведут на вертикально-адаптивные разделы) */
const GAME_ROTATE_LINKS: RotateDeviceLinkItem[] = [
  { label: 'Сценарий', to: '/tz/blog/acts' },
  { label: 'О блоге', to: '/tz/blog/overview' },
];

/** Активное системное меню слоя z-index: 80 */
type SystemMenuKind = 'none' | 'log' | 'pause';

/** Свойства мемоизированного блока слоёв фона и оверлеев (z-index: 10 и 20) */
interface GameBackdropLayersProps {
  /** URL фонового изображения 16:9 */
  backgroundSrc?: string;
  /** Описание фона для alt */
  backgroundAlt: string;
  /** Кастомный фоновый узел (если используется процедурная или SVG-заготовка) */
  backgroundNode?: ReactNode;
  /** PNG-оверлеи поверх фона */
  overlays: GameOverlayLayer[];
  /** Кликабельные зоны предметов */
  hotspots: GameHotspot[];
}

/**
 * Изолирует слои фона (z-10) и PNG-оверлеев/хотспотов (z-20) через React.memo,
 * чтобы частые обновления диалога и потокового текста никогда не пересоздавали
 * узлы изображений и не вызывали мерцание прозрачных PNG-оверлеев.
 * @param props Фон, PNG-оверлеи и хотспоты текущей сцены.
 * @returns JSX-разметка слоёв 10 и 20.
 */
const GameBackdropLayers = memo(function GameBackdropLayers({
  backgroundSrc,
  backgroundAlt,
  backgroundNode,
  overlays,
  hotspots,
}: GameBackdropLayersProps) {
  return (
    <>
      {/* Слой 10: Базовый фон сцены или катсцена */}
      <div className="game-layer game-layer--bg">
        {backgroundSrc ? (
          <img
            src={backgroundSrc}
            alt={backgroundAlt}
            className="game-bg-image"
            decoding="sync"
            loading="eager"
            draggable={false}
          />
        ) : (
          backgroundNode
        )}
      </div>

      {/* Слой 20: PNG-оверлеи состояний и кликабельные хотспоты предметов */}
      <div className="game-layer game-layer--overlays">
        {overlays.map((overlay) => (
          <img
            key={overlay.id}
            src={overlay.src}
            alt={overlay.alt}
            aria-hidden={!overlay.visible || undefined}
            className={`game-overlay-image ${
              overlay.visible ? '' : 'game-overlay-image--hidden'
            } ${overlay.visible && overlay.highlighted ? 'game-overlay-image--highlighted' : ''}`}
            decoding="sync"
            loading="eager"
            draggable={false}
          />
        ))}

        {hotspots.map((hotspot) => (
          <button
            key={hotspot.id}
            type="button"
            className="game-hotspot"
            style={{
              left: `${hotspot.x}%`,
              top: `${hotspot.y}%`,
              width: `${hotspot.width}%`,
              height: `${hotspot.height}%`,
            }}
            onClick={hotspot.onClick}
            aria-label={hotspot.label}
          >
            <span className="game-hotspot__pulse" aria-hidden="true" />
            {!hotspot.hideTooltip && <span className="game-hotspot__label">{hotspot.label}</span>}
          </button>
        ))}
      </div>
    </>
  );
});

/** Свойства контейнера игровой сцены 16:9 */
export interface GameStageProps {
  /** Текущий режим отображения сцены: текстовый блок или визуальная новелла */
  mode: GameSceneMode;
  /** Текущая эпоха для слоя фильтра z-index: 40 (2026 или 1859) */
  epoch: GameEpochMode;
  /** URL фонового изображения 16:9 (если подключён готовый арт) */
  backgroundSrc?: string;
  /** Описание фона для alt */
  backgroundAlt?: string;
  /** Кастомный фоновый узел (используется до загрузки финальных 16:9 артов или для катсцен) */
  backgroundNode?: ReactNode;
  /** PNG-оверлеи состояний поверх фона (z-index: 20) */
  overlays?: GameOverlayLayer[];
  /** Кликабельные зоны предметов на сцене (z-index: 20) */
  hotspots?: GameHotspot[];
  /** Спрайты персонажей (z-index: 30) */
  sprites?: GameSpriteItem[];
  /** Имя говорящего в диалоге (z-index: 50) */
  speaker?: string;
  /** Выделять ли текст курсивом (для мыслей персонажа в визуальной новелле) */
  italic?: boolean;
  /** Скрывать ли диалоговое окно (например, в момент интерактивного выбора действий поверх сцены) */
  hideDialogue?: boolean;
  /** Сторона экрана для колонки повествования в режиме text_quest ('right' по умолчанию или 'left') */
  textSide?: 'left' | 'right';
  /** Текущий текст реплики или повествования (z-index: 50) */
  text: string;
  /** Кнопки выбора игрока над диалоговой плашкой (z-index: 50) */
  choices?: GameChoice[];
  /** Позиционируемые кнопки действий прямо поверх 16:9 сцены (z-index: 50) */
  sceneActions?: GameSceneAction[];
  /** Подпись кнопки перехода к следующей реплике (z-index: 50) */
  advanceLabel?: string;
  /** Обработчик перехода вперёд */
  onAdvance?: () => void;
  /** История пройденных реплик для системного окна «Лог» (z-index: 80) */
  logEntries?: GameLogEntry[];
  /** Дополнительная интерактивная модалка мини-игры (z-index: 60) */
  interactiveModal?: ReactNode;
  /** Виджет электронных часов (z-index: 70) */
  watchNode?: ReactNode;
  /** Компактный левый верхний слот (например, сворачиваемая панель стенда для проверки сцен) */
  topLeftSlot?: ReactNode;
  /** Дополнительный интерактивный оверлей поверх сцены (удержание клавиши E / карточка находки, z-index: 50) */
  stageOverlaySlot?: ReactNode;
  /** Экран предзагрузки ресурсов акта (z-index: 90, перекрывает сцену до 100% готовности) */
  preloaderOverlay?: ReactNode;
}

/**
 * Рендерит масштабируемую 16:9 игровую сцену со всеми слоями интерфейса и защитой ориентации.
 * @param props Параметры текущей сцены, фонов, спрайтов, диалога, часов и модалок.
 * @returns JSX-разметка полноэкранного контейнера игровой сцены.
 */
export function GameStage({
  mode,
  epoch,
  backgroundSrc,
  backgroundAlt = 'Фон игровой сцены',
  backgroundNode,
  overlays = [],
  hotspots = [],
  sprites = [],
  speaker,
  italic = false,
  hideDialogue = false,
  textSide = 'right',
  text,
  choices = [],
  sceneActions = [],
  advanceLabel,
  onAdvance,
  logEntries = [],
  interactiveModal,
  watchNode,
  topLeftSlot,
  stageOverlaySlot,
  preloaderOverlay,
}: GameStageProps) {
  const { isPortraitBlocked, scale, renderedWidth, renderedHeight } = useGameStageScale();
  const [systemMenu, setSystemMenu] = useState<SystemMenuKind>('none');
  const [uiHidden, setUiHidden] = useState(false);

  const isSystemOpen = systemMenu !== 'none';
  const isKeyboardBlocked =
    isPortraitBlocked ||
    isSystemOpen ||
    uiHidden ||
    Boolean(interactiveModal) ||
    Boolean(preloaderOverlay);

  useEffect(() => {
    if (!isSystemOpen && !uiHidden) {
      return undefined;
    }

    /** Закрытие системных меню по Escape и возврат скрытого интерфейса по Escape или Пробелу */
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isSystemOpen && event.code === 'Escape') {
        event.preventDefault();
        setSystemMenu('none');
        return;
      }

      if (uiHidden && (event.code === 'Escape' || event.code === 'Space')) {
        event.preventDefault();
        setUiHidden(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSystemOpen, uiHidden]);

  return (
    <div
      className={`game-orientation-guard ${
        isPortraitBlocked ? 'game-orientation-guard--portrait' : ''
      }`}
    >
      {/* Заглушка для вертикального положения телефона или планшета (аналогично /tz/character) */}
      <RotateDeviceOverlay
        subtitle="Интерактивная новелла доступна только в горизонтальном положении экрана. Поверните телефон или планшет горизонтально"
        links={GAME_ROTATE_LINKS}
      />

      {/* Полноэкранная тёмная сцена-кинозал с центрированной 16:9 рамкой */}
      <div className="game-viewport">
        <div
          className="game-stage-lock"
          style={{
            width: `${renderedWidth}px`,
            height: `${renderedHeight}px`,
          }}
        >
          <div
            className={`game-stage-canvas ${epoch === '1859' ? 'game-stage-canvas--1859' : ''}`}
            style={{
              width: `${GAME_STAGE_BASE_WIDTH}px`,
              height: `${GAME_STAGE_BASE_HEIGHT}px`,
              transform: `scale(${scale})`,
            }}
            role="application"
            aria-label="Игровая сцена 16:9"
          >
            {/* Декоративные тонкие уголки видоискателя по углам кадра 16:9 */}
            <div className="game-stage-frame-corners" aria-hidden="true">
              <span className="game-stage-corner game-stage-corner--tl" />
              <span className="game-stage-corner game-stage-corner--tr" />
              <span className="game-stage-corner game-stage-corner--bl" />
              <span className="game-stage-corner game-stage-corner--br" />
            </div>

            {/* Слои 10 и 20: Базовый фон, PNG-оверлеи и хотспоты (изолированы в memo-компоненте) */}
            <GameBackdropLayers
              backgroundSrc={backgroundSrc}
              backgroundAlt={backgroundAlt}
              backgroundNode={backgroundNode}
              overlays={overlays}
              hotspots={hotspots}
            />

            {/* Слой 30: Спрайты персонажей (при скрытии интерфейса по «глазику» тоже скрываются, чтобы открыть чистый фон) */}
            <div
              className={`game-layer game-layer--sprites ${
                uiHidden ? 'game-layer--sprites-hidden' : ''
              }`}
              aria-hidden={uiHidden || undefined}
            >
              {sprites.map((sprite) => (
                <div
                  key={sprite.id}
                  className={`game-sprite game-sprite--${sprite.position} ${
                    sprite.active ? 'game-sprite--active' : 'game-sprite--dimmed'
                  }`}
                >
                  {sprite.src ? (
                    <img
                      src={getPreloadedAssetUrl(sprite.src)}
                      alt={sprite.moodLabel ? `${sprite.name} (${sprite.moodLabel})` : sprite.name}
                      className={`game-sprite__image ${
                        sprite.flipX ? 'game-sprite__image--flipped' : ''
                      }`}
                      decoding="sync"
                      loading="eager"
                      draggable={false}
                    />
                  ) : (
                    <div className="game-sprite__placeholder" aria-label={sprite.name}>
                      <span className="game-sprite__placeholder-role">Спрайт · z-30</span>
                      <span className="game-sprite__placeholder-name">{sprite.name}</span>
                      {sprite.moodLabel && (
                        <span className="game-sprite__placeholder-mood">{sprite.moodLabel}</span>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Слой 40: Фильтр эпохи (pointer-events: none; 1859 — виньетка, сепия, зерно) */}
            <div
              className={`game-layer game-layer--epoch ${
                epoch === '1859' ? 'game-layer--epoch-1859' : ''
              }`}
              aria-hidden="true"
            />

            {/* Слой 48: Непрозрачная тёмная завеса пролога с плавным растворением при переходе к фону первой сцены */}
            <div
              className={`game-layer game-layer--curtain ${
                mode === 'text_fullscreen' ? 'game-layer--curtain-visible' : ''
              }`}
              aria-hidden="true"
            />

            {/* Слой 50: Верхняя левая панель (Лог, Меню, Глазик скрытия UI, стенд) и текстовый/диалоговый слой */}
            <div className={`game-layer game-layer--dialogue ${uiHidden ? 'game-layer--ui-hidden' : ''}`}>
              {/* Прозрачный перехватчик клика по фону для мгновенного возврата скрытого интерфейса */}
              {uiHidden && (
                <button
                  type="button"
                  className="game-ui-restore-catcher"
                  aria-label="Показать интерфейс"
                  onClick={() => setUiHidden(false)}
                />
              )}

              <div className="game-top-left-bar">
                {!uiHidden && (
                  <div className="game-quick-actions" role="toolbar" aria-label="Быстрые действия">
                    <button
                      type="button"
                      className="game-quick-btn"
                      onClick={() => setSystemMenu('log')}
                    >
                      Лог
                    </button>
                    <button
                      type="button"
                      className="game-quick-btn"
                      onClick={() => setSystemMenu('pause')}
                    >
                      Меню
                    </button>
                  </div>
                )}

                {/* Кнопка «глазик» для скрытия/возврата интерфейса и просмотра всего фона целиком */}
                <button
                  type="button"
                  className={`game-eye-btn ${uiHidden ? 'game-eye-btn--hidden-mode' : ''}`}
                  aria-pressed={uiHidden}
                  aria-label={uiHidden ? 'Показать интерфейс' : 'Скрыть интерфейс'}
                  title={uiHidden ? 'Показать интерфейс' : 'Скрыть интерфейс, чтобы рассмотреть фон'}
                  onClick={() => setUiHidden((prev) => !prev)}
                >
                  {uiHidden ? (
                    <svg
                      className="game-eye-btn__icon"
                      viewBox="0 0 20 20"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      aria-hidden="true"
                    >
                      <path
                        d="M2.5 10 C4.6 6.4 7.2 4.8 10 4.8 C12.8 4.8 15.4 6.4 17.5 10 C15.4 13.6 12.8 15.2 10 15.2 C7.2 15.2 4.6 13.6 2.5 10 Z"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      />
                      <circle cx="10" cy="10" r="2.4" stroke="currentColor" strokeWidth="1.5" />
                      <line x1="3.5" y1="16.5" x2="16.5" y2="3.5" stroke="currentColor" strokeWidth="1.5" />
                    </svg>
                  ) : (
                    <svg
                      className="game-eye-btn__icon"
                      viewBox="0 0 20 20"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      aria-hidden="true"
                    >
                      <path
                        d="M2.5 10 C4.6 6.4 7.2 4.8 10 4.8 C12.8 4.8 15.4 6.4 17.5 10 C15.4 13.6 12.8 15.2 10 15.2 C7.2 15.2 4.6 13.6 2.5 10 Z"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      />
                      <circle cx="10" cy="10" r="2.4" stroke="currentColor" strokeWidth="1.5" />
                    </svg>
                  )}
                </button>

                {!uiHidden && topLeftSlot}
              </div>

              {/* Позиционируемые кнопки действий поверх сцены (при скрытом диалоговом окне) */}
              {sceneActions.length > 0 && !uiHidden && (
                <div className="game-scene-actions" role="group" aria-label="Действия на сцене">
                  {sceneActions.map((action) => (
                    <button
                      key={action.id}
                      type="button"
                      className="game-scene-action"
                      style={{
                        left: `${action.x}%`,
                        top: `${action.y}%`,
                      }}
                      onClick={action.onSelect}
                    >
                      <span className="game-scene-action__marker" aria-hidden="true" />
                      <span className="game-scene-action__label">{action.label}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Дополнительный интерактивный оверлей поверх сцены (удержание E, карточка находки) */}
              {stageOverlaySlot && !uiHidden && stageOverlaySlot}

              {/* Диалоговый слой не размонтируем при скрытии интерфейса по «глазику», чтобы сохранить прогресс стриминга */}
              {!hideDialogue && (
                <GameDialogueBox
                  mode={mode}
                  speaker={speaker}
                  italic={italic}
                  text={text}
                  choices={choices}
                  advanceLabel={advanceLabel}
                  onAdvance={onAdvance}
                  keyboardBlocked={isKeyboardBlocked}
                  hidden={uiHidden}
                  paused={isKeyboardBlocked}
                  hasHotspots={hotspots.length > 0}
                  textSide={textSide}
                />
              )}
            </div>

            {/* Слой 60: Интерактивные модалки мини-игр и читалок */}
            {interactiveModal && (
              <div className="game-layer game-layer--modal">{interactiveModal}</div>
            )}

            {/* Слой 70: Плашка времени HUD (для Акта III, правый верхний угол) */}
            {watchNode && !uiHidden && (
              <div className="game-layer game-layer--watch">{watchNode}</div>
            )}

            {/* Слой 80: Системные меню (история диалогов и пауза) */}
            {isSystemOpen && (
              <div
                className={`game-layer game-layer--system ${
                  systemMenu === 'log' ? 'game-layer--system--log' : ''
                }`}
                role="dialog"
                aria-modal="true"
                aria-label={systemMenu === 'log' ? 'История диалогов' : 'Меню паузы'}
                onClick={() => setSystemMenu('none')}
              >
                <div
                  className={`game-system-modal ${
                    systemMenu === 'log' ? 'game-system-modal--log' : ''
                  }`}
                  onClick={(event) => event.stopPropagation()}
                >
                  <header className="game-system-modal__header">
                    <h2 className="game-system-modal__title">
                      {systemMenu === 'log' ? 'История диалогов' : 'Меню и управление'}
                    </h2>
                    <button
                      type="button"
                      className="game-system-modal__close"
                      onClick={() => setSystemMenu('none')}
                    >
                      Закрыть · Esc
                    </button>
                  </header>

                  {systemMenu === 'log' ? (
                    <div className="game-log-list">
                      {logEntries.length === 0 ? (
                        <p className="game-log-empty">История реплик пока пуста.</p>
                      ) : (
                        logEntries.map((entry) => {
                          // Текстовые блоки (пролог и повествование справа) выделяем курсивом янтарного цвета и разбиваем по абзацам как на экране
                          const isNarrativeBlock =
                            entry.mode === 'text_fullscreen' ||
                            entry.mode === 'text_quest' ||
                            (!entry.mode && !entry.speaker);
                          const isFullscreenBlock = entry.mode === 'text_fullscreen';
                          const entryParagraphs = splitTextParagraphs(entry.text);

                          return (
                            <article
                              key={entry.id}
                              className={`game-log-item ${
                                isNarrativeBlock ? 'game-log-item--narrative' : ''
                              } ${isFullscreenBlock ? 'game-log-item--fullscreen' : ''}`}
                            >
                              {/* У текстовых блоков заголовок не выводится — только у реплик персонажей */}
                              {!isNarrativeBlock && entry.speaker && (
                                <div className="game-log-item__meta">
                                  <span className="game-log-item__speaker">{entry.speaker}</span>
                                </div>
                              )}
                              <div className="game-log-item__paragraphs">
                                {entryParagraphs.map((paragraph, paragraphIndex) => {
                                  const inlineSegments = parseInlineItalicSegments(paragraph);
                                  return (
                                    <p
                                      key={paragraphIndex}
                                      className={`game-log-item__text ${
                                        entry.italic ? 'game-log-item__text--italic' : ''
                                      }`}
                                    >
                                      {inlineSegments.map((segment, segmentIndex) =>
                                        segment.italic ? (
                                          <em key={segmentIndex}>{segment.text}</em>
                                        ) : (
                                          <span key={segmentIndex}>{segment.text}</span>
                                        ),
                                      )}
                                    </p>
                                  );
                                })}
                              </div>
                            </article>
                          );
                        })
                      )}
                    </div>
                  ) : (
                    <div className="game-pause-body">
                      <dl className="game-controls-list">
                        <div className="game-controls-list__row">
                          <dt>Клик / Тап</dt>
                          <dd>Продолжить текст, выбрать ответ или осмотреть предмет</dd>
                        </div>
                        <div className="game-controls-list__row">
                          <dt>Space / E</dt>
                          <dd>Физический дублёр действия (работает в RU и EN раскладке)</dd>
                        </div>
                        <div className="game-controls-list__row">
                          <dt>Esc</dt>
                          <dd>Закрыть открытое системное окно</dd>
                        </div>
                      </dl>

                      <div className="game-pause-links">
                        <button
                          type="button"
                          className="game-pause-action game-pause-action--primary"
                          onClick={() => setSystemMenu('none')}
                        >
                          Вернуться к сцене
                        </button>
                        <Link to="/tz/blog/acts" className="game-pause-action">
                          Открыть сценарий (ТЗ) →
                        </Link>
                        <Link to="/tz/blog/interface" className="game-pause-action">
                          ТЗ интерфейса и часов →
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Слой 90: Экран предзагрузки акта (песочные часы и реальный прогресс-бар 0%..100%) */}
            {preloaderOverlay && (
              <div className="game-layer game-layer--preloader">{preloaderOverlay}</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
