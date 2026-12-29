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
import { GameActPreloader } from '../components/game/GameActPreloader';
import { GameStage } from '../components/game/GameStage';
import { ACT_ONE_LIVING_ROOM_OVERLAYS } from '../data/actOneScript';
import {
  ACT_TWO_BEDROOM_BG,
  ACT_TWO_LIVING_ROOM_BG,
  ACT_TWO_STEPS,
  ACT_TWO_STREET_BG,
  ACT_TWO_STUDIO_BG,
  isActTwoClimaxStep,
  isActTwoLivingRoomStep,
  isActTwoStreetStep,
  isActTwoStudioStep,
  resolveInitialActTwoStep,
  type ActTwoStepId,
} from '../data/actTwoScript';
import { getPreloadedAssetUrl } from '../services/gameAssetPreloader';
import { loadGameProgress, saveActTwoProgress } from '../services/gameProgressStore';
import { preloadWishesAudio } from '../services/wishesAudioPreloader';
import type {
  GameLogEntry,
  GameOverlayLayer,
  GameSceneAction,
} from '../types/game';
import '../styles/gameStage.css';

/** Длительность паузы после выполненного действия перед переходом к следующей сцене Акта II (мс) */
const ACT_TWO_ACTION_PAUSE_MS = 500;

/** Длительность финального белого экрана с надписью «ПРОДОЛЖЕНИЕ СЛЕДУЕТ» перед переходом к поздравлениям (мс) */
const ACT_TWO_WHITEOUT_DURATION_MS = 4200;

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

  // Заранее прогреваем MP3-тему поздравлений при входе в финальную сцену Акта II
  useEffect(() => {
    if (isClimax) {
      void preloadWishesAudio();
    }
  }, [isClimax]);

  /** Запускает белый экран с надписью «ПРОДОЛЖЕНИЕ СЛЕДУЕТ» и после паузы открывает /wishes */
  const triggerActTwoWhiteoutToWishes = useCallback(() => {
    if (whiteoutActive) {
      return;
    }
    void preloadWishesAudio();
    setWhiteoutActive(true);
    whiteoutTimerRef.current = window.setTimeout(() => {
      whiteoutTimerRef.current = null;
      navigate('/wishes');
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
      triggerActTwoWhiteoutToWishes();
      return;
    }
    if (currentStep.nextStepId) {
      goToStep(currentStep.nextStepId);
    }
  }, [currentStep.nextStepId, goToStep, stepId, triggerActTwoWhiteoutToWishes]);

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

  // Стабильный ключ фонового кадра/локации: вместо отдельной катсцены хлопка в Сцене 5 оставляем фон фотоателье
  const backgroundKey = !actReady
    ? undefined
    : isLivingRoom
      ? 'act2-living-room'
      : isBedroom || stepId === 'intro'
        ? 'act2-bedroom'
        : isStreet
          ? 'act2-street'
          : isStudio || isClimax
            ? 'act2-studio'
            : undefined;

  // Фон: утренняя спальня (Сцена 1 и под тёмной завесой пролога), дневная гостиная (Сцена 2), улочка (Сцена 3), фотоателье (Сцены 4 и 5)
  const backgroundSrc = !actReady
    ? undefined
    : isLivingRoom
      ? getPreloadedAssetUrl(ACT_TWO_LIVING_ROOM_BG)
      : isStreet
        ? getPreloadedAssetUrl(ACT_TWO_STREET_BG)
        : isStudio || isClimax
          ? getPreloadedAssetUrl(ACT_TWO_STUDIO_BG)
          : isBedroom || stepId === 'intro'
            ? getPreloadedAssetUrl(ACT_TWO_BEDROOM_BG)
            : undefined;

  const backgroundAlt = isBedroom
    ? 'Утренняя спальня Лин Вэя в золотистом солнечном луче'
    : isLivingRoom
      ? 'Гостиная дома Лин Вэя утром в лучах солнца'
      : isStreet
        ? 'Утренняя улочка старого района после дождя по пути к фотоателье «Время»'
        : isStudio || isClimax
          ? 'Интерьер фотоателье «Время» в утреннем свете'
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

  // Оверлей ослепительно-белой вспышки с надписью «ПРОДОЛЖЕНИЕ СЛЕДУЕТ» перед переходом к поздравлениям
  const stageOverlaySlot: ReactNode = whiteoutActive ? (
    <div className="act2-whiteout-overlay" role="status" aria-live="polite">
      <p className="act2-whiteout-overlay__label">Продолжение следует</p>
    </div>
  ) : undefined;

  const canAdvanceCurrentStep = !whiteoutActive && (Boolean(currentStep.nextStepId) || stepId === 'scene-5-02');

  return (
    <GameStage
      mode={currentStep.mode}
      epoch="2026"
      backgroundKey={backgroundKey}
      backgroundSrc={backgroundSrc}
      backgroundAlt={backgroundAlt}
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
      stageOverlaySlot={stageOverlaySlot}
      preloaderOverlay={!actReady ? <GameActPreloader actId={2} onReady={handleActReady} /> : undefined}
      hidePauseMenuButton
    />
  );
}
