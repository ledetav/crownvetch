/**
 * Страница прототипа Акта II по маршруту /act-2.
 * Последовательно ведёт игрока через все 5 сцен Акта II:
 * - Сцена 1: Пролог («Ярким контрастом минувшему шторму…») по центру экрана →
 *   Блок 1 («Как только первый утренний луч…») сбоку поверх утренней спальни →
 *   действие «Пойти в гостиную»;
 * - Сцена 2: утренняя гостиная (дневной фон), сборы находок и прощание с сурком →
 *   действие «Отправиться в путь»;
 * - Сцена 3: дорога по утренним переулкам к фотоателье «Время» и автоматический переход к Сцене 4;
 * - Сцена 4: фотоателье «Время», осмотр дагеротипа Лу Гуаном, спор Сяоши и Лу Гуана,
 *   согласие Лин Вэя → действие «Протянуть пластинку Лу Гуану»;
 * - Сцена 5: хлопок ладоней над пластинкой и раскрытым дневником, ослепительно-белая вспышка
 *   и прямой переход на Акт III (/act-3).
 * Подключает экран предзагрузки GameActPreloader, тихое автосохранение в localStorage
 * и сворачиваемую панель «Стенд · Акт II» для быстрой проверки сцен.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ActTwoClapCutsceneBackdrop } from '../components/game/ActTwoClapCutsceneBackdrop';
import { ActTwoPhotoStudioBackdrop } from '../components/game/ActTwoPhotoStudioBackdrop';
import { ActTwoStreetMorningBackdrop } from '../components/game/ActTwoStreetMorningBackdrop';
import { GameActPreloader } from '../components/game/GameActPreloader';
import { GameStage } from '../components/game/GameStage';
import { GameWatchWidget } from '../components/game/GameWatchWidget';
import {
  ACT_ONE_LIVING_ROOM_OVERLAYS,
  ACT_THREE_TIME_PRESETS,
  type ActThreeTimePreset,
} from '../data/actOneScript';
import {
  ACT_TWO_BEDROOM_BG,
  ACT_TWO_LIVING_ROOM_BG,
  ACT_TWO_STEPS,
  isActTwoClimaxStep,
  isActTwoLivingRoomStep,
  isActTwoStreetStep,
  isActTwoStudioStep,
  resolveInitialActTwoStep,
  type ActTwoStepId,
} from '../data/actTwoScript';
import { getPreloadedAssetUrl } from '../services/gameAssetPreloader';
import { loadGameProgress, saveActTwoProgress } from '../services/gameProgressStore';
import type {
  GameEpochMode,
  GameLogEntry,
  GameOverlayLayer,
  GameSceneAction,
  GameWatchState,
} from '../types/game';
import '../styles/gameStage.css';

/** Длительность паузы после выполненного действия перед переходом к следующей сцене Акта II (мс) */
const ACT_TWO_ACTION_PAUSE_MS = 500;

/** Длительность финальной ослепительно-белой вспышки в Сцене 5 перед переходом на Акт III (мс) */
const ACT_TWO_WHITEOUT_DURATION_MS = 1200;

/**
 * Рендерит интерактивный прототип Акта II на маршруте /act-2.
 * @returns JSX-разметка страницы прототипа Акта II.
 */
export function ActTwoPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const sceneQueryParam = searchParams.get('scene');

  // Если в URL не задан ?scene=, восстанавливаем последнюю точку остановки Акта II из localStorage
  const restoredActTwo = useMemo(
    () => (sceneQueryParam ? null : loadGameProgress()?.actTwo ?? null),
    [sceneQueryParam],
  );
  const initialStepId: ActTwoStepId = sceneQueryParam
    ? resolveInitialActTwoStep(sceneQueryParam)
    : restoredActTwo?.stepId ?? 'intro';

  const [actReady, setActReady] = useState(false);
  const [stepId, setStepId] = useState<ActTwoStepId>(initialStepId);
  const [watchOverride, setWatchOverride] = useState<ActThreeTimePreset | null>(null);
  const [epoch, setEpoch] = useState<GameEpochMode>('2026');
  const [sandboxOpen, setSandboxOpen] = useState(false);
  const [whiteoutActive, setWhiteoutActive] = useState(false);
  const [actionPending, setActionPending] = useState(false);
  const whiteoutTimerRef = useRef<number | null>(null);
  const actionTimerRef = useRef<number | null>(null);

  const [logEntries, setLogEntries] = useState<GameLogEntry[]>(() => {
    if (restoredActTwo && restoredActTwo.logEntries.length > 0) {
      return restoredActTwo.logEntries;
    }
    const initialStep = ACT_TWO_STEPS[initialStepId];
    if (!initialStep.text.trim()) {
      return [];
    }
    return [
      {
        id: `act2-init-${initialStepId}`,
        mode: initialStep.mode,
        speaker: initialStep.speaker,
        italic: initialStep.italic,
        text: initialStep.text,
      },
    ];
  });

  useEffect(() => {
    document.title = 'Акт II — ВЯЗЕЛЬ // ЛИН ВЭЙ';
  }, []);

  // Очищаем таймеры белой вспышки и отложенных переходов при размонтировании страницы
  useEffect(() => {
    return () => {
      if (whiteoutTimerRef.current !== null) {
        window.clearTimeout(whiteoutTimerRef.current);
        whiteoutTimerRef.current = null;
      }
      if (actionTimerRef.current !== null) {
        window.clearTimeout(actionTimerRef.current);
        actionTimerRef.current = null;
      }
    };
  }, []);

  // Автоматически сохраняем текущую точку остановки Акта II (якорь шага и лог) в localStorage
  // (отладочный переход по ?scene= не перезаписывает основное сохранение прохождения)
  useEffect(() => {
    if (sceneQueryParam) {
      return;
    }
    saveActTwoProgress({
      stepId,
      logEntries,
    });
  }, [sceneQueryParam, stepId, logEntries]);

  /** Снимает экран предзагрузки после подготовки ресурсов Акта II */
  const handleActReady = useCallback(() => {
    setActReady(true);
  }, []);

  /** Сбрасывает активные таймеры белой вспышки и пауз после действий (например, при прыжке по стенду) */
  const cancelWhiteout = useCallback(() => {
    if (whiteoutTimerRef.current !== null) {
      window.clearTimeout(whiteoutTimerRef.current);
      whiteoutTimerRef.current = null;
    }
    if (actionTimerRef.current !== null) {
      window.clearTimeout(actionTimerRef.current);
      actionTimerRef.current = null;
    }
    setWhiteoutActive(false);
    setActionPending(false);
  }, []);

  /**
   * Добавляет новую запись в историю реплик («Лог»), исключая дублирование подряд идущей фразы.
   * @param entry Запись реплики или текстового блока.
   */
  const appendLogEntry = useCallback((entry: Omit<GameLogEntry, 'id'>) => {
    const trimmed = entry.text.trim();
    if (!trimmed) {
      return;
    }
    setLogEntries((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.text === trimmed && last.speaker === entry.speaker) {
        return prev;
      }
      return [
        ...prev,
        {
          id: `act2-log-${Date.now()}-${prev.length}`,
          ...entry,
          text: trimmed,
        },
      ];
    });
  }, []);

  /**
   * Переходит к указанному шагу Акта II и фиксирует его текст в истории («Лог»).
   * @param targetStepId Идентификатор целевого шага Акта II.
   */
  const goToStep = useCallback(
    (targetStepId: ActTwoStepId) => {
      cancelWhiteout();
      const targetStep = ACT_TWO_STEPS[targetStepId];
      setStepId(targetStepId);
      if (targetStep.text.trim()) {
        appendLogEntry({
          mode: targetStep.mode,
          speaker: targetStep.speaker,
          italic: targetStep.italic,
          text: targetStep.text,
        });
      }
    },
    [appendLogEntry, cancelWhiteout],
  );

  const currentStep = ACT_TWO_STEPS[stepId];
  const isBedroom = stepId === 'block-1' || stepId === 'scene-1-action';
  const isLivingRoom = isActTwoLivingRoomStep(stepId);
  const isStreet = isActTwoStreetStep(stepId);
  const isStudio = isActTwoStudioStep(stepId);
  const isClimax = isActTwoClimaxStep(stepId);
  const isScene2Dialogue = isLivingRoom && stepId !== 'scene-2-action';
  const isScene4Dialogue = isStudio && stepId !== 'scene-4-action';

  /** Запускает ослепительно-белую вспышку в финале Сцены 5 и после паузы переводит игрока в Акт III */
  const triggerActTwoWhiteoutToActThree = useCallback(() => {
    if (whiteoutActive) {
      return;
    }
    setWhiteoutActive(true);
    whiteoutTimerRef.current = window.setTimeout(() => {
      whiteoutTimerRef.current = null;
      navigate('/act-3');
    }, ACT_TWO_WHITEOUT_DURATION_MS);
  }, [navigate, whiteoutActive]);

  /**
   * Запускает паузу после действия игрока в Акте II, скрывая кнопку на 0.5 секунды перед переходом к новой сцене.
   * @param targetStepId Целевой шаг сценария после паузы.
   */
  const scheduleStepAfterAction = useCallback(
    (targetStepId: ActTwoStepId) => {
      if (actionPending) {
        return;
      }
      setActionPending(true);
      actionTimerRef.current = window.setTimeout(() => {
        actionTimerRef.current = null;
        goToStep(targetStepId);
      }, ACT_TWO_ACTION_PAUSE_MS);
    },
    [actionPending, goToStep],
  );

  /** Переход к следующему линейному шагу сценария Акта II (или к финальной вспышке на scene-5-02) */
  const handleAdvance = useCallback(() => {
    if (stepId === 'scene-5-02') {
      triggerActTwoWhiteoutToActThree();
      return;
    }
    if (currentStep.nextStepId) {
      goToStep(currentStep.nextStepId);
    }
  }, [currentStep.nextStepId, goToStep, stepId, triggerActTwoWhiteoutToActThree]);

  /** Выполняет действие Сцены 1 — «Пойти в гостиную» → пауза и переход к Сцене 2 */
  const handleGoToLivingRoom = useCallback(() => {
    scheduleStepAfterAction('scene-2-01');
  }, [scheduleStepAfterAction]);

  /** Выполняет действие Сцены 2 — «Отправиться в путь» → пауза и переход к Сцене 3 */
  const handleHeadOut = useCallback(() => {
    scheduleStepAfterAction('scene-3-01');
  }, [scheduleStepAfterAction]);

  /** Выполняет действие Сцены 4 — «Протянуть пластинку Лу Гуану» → пауза и переход к Сцене 5 */
  const handleHandOverDaguerreotype = useCallback(() => {
    scheduleStepAfterAction('scene-5-01');
  }, [scheduleStepAfterAction]);

  // Дублируем кнопки одиночных действий Сцен 1, 2 и 4 физическими клавишами Space / KeyE (RU/EN)
  useEffect(() => {
    if (
      !actReady ||
      whiteoutActive ||
      actionPending ||
      (stepId !== 'scene-1-action' && stepId !== 'scene-2-action' && stepId !== 'scene-4-action')
    ) {
      return undefined;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      if (event.code !== 'KeyE' && event.code !== 'Space') {
        return;
      }
      const target = event.target as HTMLElement | null;
      if (event.code === 'Space' && target?.closest('button, a')) {
        return;
      }
      event.preventDefault();
      if (stepId === 'scene-1-action') {
        handleGoToLivingRoom();
      } else if (stepId === 'scene-2-action') {
        handleHeadOut();
      } else {
        handleHandOverDaguerreotype();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [
    actReady,
    whiteoutActive,
    actionPending,
    stepId,
    handleGoToLivingRoom,
    handleHeadOut,
    handleHandOverDaguerreotype,
  ]);

  const activeTimeHud: GameWatchState | undefined = watchOverride?.state;

  // Стабильный ключ фонового кадра/локации для плавного кроссфейда при смене сцен Акта II
  const backgroundKey = !actReady
    ? undefined
    : isLivingRoom
      ? 'act2-living-room'
      : isBedroom || stepId === 'intro'
        ? 'act2-bedroom'
        : isStreet
          ? 'act2-street'
          : isStudio
            ? 'act2-studio'
            : isClimax
              ? 'act2-climax'
              : undefined;

  // Фон: утренняя спальня (Сцена 1 и под тёмной завесой пролога), дневная гостиная (Сцена 2), улочка (Сцена 3), фотоателье (Сцена 4), хлопок (Сцена 5)
  const backgroundSrc = !actReady
    ? undefined
    : isLivingRoom
      ? getPreloadedAssetUrl(ACT_TWO_LIVING_ROOM_BG)
      : isBedroom || stepId === 'intro'
        ? getPreloadedAssetUrl(ACT_TWO_BEDROOM_BG)
        : undefined;

  const backgroundNode: ReactNode =
    !actReady || isLivingRoom || isBedroom || stepId === 'intro'
      ? undefined
      : isStreet
        ? <ActTwoStreetMorningBackdrop />
        : isStudio
          ? <ActTwoPhotoStudioBackdrop />
          : isClimax
            ? <ActTwoClapCutsceneBackdrop climaxActive={stepId === 'scene-5-02'} />
            : undefined;

  const backgroundAlt = isBedroom
    ? 'Утренняя спальня Лин Вэя в золотистом солнечном луче'
    : isLivingRoom
      ? 'Гостиная дома Лин Вэя утром в лучах солнца'
      : isStreet
        ? 'Утренняя улочка старого района после дождя по пути к фотоателье «Время»'
        : isStudio
          ? 'Интерьер фотоателье «Время» в утреннем свете'
          : isClimax
            ? 'Крупный план стойки фотоателье в момент хлопка ладоней над дагеротипом и дневником'
            : 'Тёмный фон вступления Акта II';

  // Оверлей фонарика на полке справа поверх дневной гостиной (Сцена 2 и её финальное действие)
  const overlays = useMemo<GameOverlayLayer[]>(() => {
    if (!actReady || !isLivingRoom) {
      return [];
    }
    return [
      {
        id: 'overlay-flashlight-act2',
        src: getPreloadedAssetUrl(ACT_ONE_LIVING_ROOM_OVERLAYS.flashlight),
        alt: 'Фонарик на полке справа',
        visible: true,
      },
    ];
  }, [actReady, isLivingRoom]);

  // Кнопки действий поверх сцены в конце Сцены 1, Сцены 2 и Сцены 4
  const sceneActions: GameSceneAction[] = actionPending
    ? []
    : stepId === 'scene-1-action'
      ? [
          {
            id: 'act2-action-go-living-room',
            label: 'Пойти в гостиную',
            x: 14,
            y: 86,
            onSelect: handleGoToLivingRoom,
          },
        ]
      : stepId === 'scene-2-action'
        ? [
            {
              id: 'act2-action-head-out',
              label: 'Отправиться в путь',
              x: 50,
              y: 56,
              onSelect: handleHeadOut,
            },
          ]
        : stepId === 'scene-4-action'
          ? [
              {
                id: 'act2-action-hand-daguerreotype',
                label: 'Протянуть пластинку Лу Гуану',
                x: 58,
                y: 56,
                onSelect: handleHandOverDaguerreotype,
              },
            ]
          : [];

  // Оверлей ослепительно-белой вспышки при завершении Акта II
  const stageOverlaySlot: ReactNode = whiteoutActive ? (
    <div className="act2-whiteout-overlay" aria-hidden="true" />
  ) : undefined;

  // Сворачиваемый стенд для быстрого переключения сцен Акта II, плашки Акта III и фильтра 1859 (как в Акте I)
  const sandboxSlot = (
    <div className="act-sandbox-wrap">
      <button
        type="button"
        className={`act-sandbox-toggle ${sandboxOpen ? 'act-sandbox-toggle--open' : ''}`}
        aria-expanded={sandboxOpen}
        onClick={() => setSandboxOpen((prev) => !prev)}
      >
        <span>Стенд · Акт II</span>
        <span aria-hidden="true">{sandboxOpen ? '−' : '+'}</span>
      </button>

      {sandboxOpen && (
        <aside className="act-sandbox-panel" aria-label="Панель проверки прототипа Акта II">
          <div className="act-sandbox-group">
            <p className="act-sandbox-group__title">Шаги Акта II</p>
            <div className="act-sandbox-row">
              <button
                type="button"
                className={`act-sandbox-btn ${stepId === 'intro' ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => goToStep('intro')}
              >
                Пролог
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${stepId === 'block-1' ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => goToStep('block-1')}
              >
                Блок 1
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${
                  stepId === 'scene-1-action' ? 'act-sandbox-btn--active' : ''
                }`}
                onClick={() => goToStep('scene-1-action')}
              >
                1 · Действие
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${isScene2Dialogue ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => goToStep('scene-2-01')}
              >
                Сц. 2
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${
                  stepId === 'scene-2-action' ? 'act-sandbox-btn--active' : ''
                }`}
                onClick={() => goToStep('scene-2-action')}
              >
                2 · Действие
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${isStreet ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => goToStep('scene-3-01')}
              >
                Сц. 3
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${isScene4Dialogue ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => goToStep('scene-4-01')}
              >
                Сц. 4
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${
                  stepId === 'scene-4-action' ? 'act-sandbox-btn--active' : ''
                }`}
                onClick={() => goToStep('scene-4-action')}
              >
                4 · Действие
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${isClimax ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => goToStep('scene-5-01')}
              >
                Сц. 5
              </button>
              <button
                type="button"
                className="act-sandbox-btn"
                onClick={() => navigate('/act-3')}
              >
                → Акт III
              </button>
              <button
                type="button"
                className="act-sandbox-btn"
                onClick={() => navigate('/act-1')}
              >
                ← Акт I
              </button>
            </div>
          </div>

          <div className="act-sandbox-group">
            <p className="act-sandbox-group__title">Плашка времени (Акт III · z-70)</p>
            <div className="act-sandbox-row">
              <button
                type="button"
                className={`act-sandbox-btn ${watchOverride === null ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => setWatchOverride(null)}
              >
                Скрыта (Акт II)
              </button>
              {ACT_THREE_TIME_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className={`act-sandbox-btn ${
                    watchOverride?.id === preset.id ? 'act-sandbox-btn--active' : ''
                  }`}
                  onClick={() => setWatchOverride(preset)}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="act-sandbox-group">
            <p className="act-sandbox-group__title">Фильтр эпохи (z-40)</p>
            <div className="act-sandbox-row">
              <button
                type="button"
                className={`act-sandbox-btn ${epoch === '2026' ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => setEpoch('2026')}
              >
                2026 (чистый)
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${epoch === '1859' ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => setEpoch('1859')}
              >
                1859 (виньетка + сепия)
              </button>
            </div>
          </div>
        </aside>
      )}
    </div>
  );

  const canAdvanceCurrentStep = !whiteoutActive && (Boolean(currentStep.nextStepId) || stepId === 'scene-5-02');

  return (
    <GameStage
      mode={currentStep.mode}
      epoch={epoch}
      backgroundKey={backgroundKey}
      backgroundSrc={backgroundSrc}
      backgroundAlt={backgroundAlt}
      backgroundNode={backgroundNode}
      overlays={overlays}
      sprites={currentStep.sprites}
      speaker={currentStep.speaker}
      italic={currentStep.italic}
      hideDialogue={currentStep.hideDialogue || whiteoutActive}
      text={currentStep.text}
      sceneActions={sceneActions}
      advanceLabel={canAdvanceCurrentStep ? 'Далее' : undefined}
      onAdvance={canAdvanceCurrentStep ? handleAdvance : undefined}
      logEntries={logEntries}
      watchNode={activeTimeHud ? <GameWatchWidget watch={activeTimeHud} /> : undefined}
      topLeftSlot={sandboxSlot}
      stageOverlaySlot={stageOverlaySlot}
      preloaderOverlay={!actReady ? <GameActPreloader actId={2} onReady={handleActReady} /> : undefined}
    />
  );
}
