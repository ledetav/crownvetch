/**
 * Временная страница прототипа Акта I по маршруту /act-1.
 * Последовательно ведёт игрока через Акт I:
 * - полноэкранный тёмный пролог («Осень. Сезон-перемычка…»);
 * - три текстовых блока слева поверх тёмного градиента (катсцены Лин Вэя за ноутбуком на диване);
 * - Сцену 3 в гостиной (фон + PNG-оверлеи лужи, фонарика и ведра) и два действия поверх сцены;
 * - Сцену 3.1 (проверка домика сурка с возвратом к оставшемуся действию);
 * - Сцену 4 (уборка лужи, монолог, подсветка ведра и фонарика, интерактивный подбор в любом порядке);
 * - Сцену 5 (подъём по чердачной лестнице);
 * - Сцену 6.1 (чердак, удержание клавиши E или тапа по сундуку для сдвига сундука);
 * - Сцену 6.2 (подсвеченная приподнятая половица, клик достаёт свёрток и показывает предмет на экране);
 * - Сцену 6.3 (осмотр свёртка, удержание клавиши E или долгий тап на кнопку установки ведра) → Сцена 7;
 * - Сцену 7 (возвращение в гостиную, переход на стол со свёртком, удержание E / тапа для разворачивания холстины) → Сцена 8;
 * - Сцену 8 (описание дневника и дагеротипа, хаб с кнопками под двумя предметами → Сцены 9.1 / 9.2–9.3 → Сцена 10);
 * - Сцену 9.1 (крупный план пластинки дагеротипа в лапах, наклон на свет, догадка и возврат пластинки на стол);
 * - Сцену 9.2 (форзац дневника Лин Сюаня, интерактивная читалка на 4 разворота с бурой кляксой и действие «Вытащить»);
 * - Сцену 9.3 (оверлей испорченного бланка телеграммы поверх дневника и возврат к выбору / Сцене 10);
 * - Сцену 10 (размышления в гостиной, затемнённый интерактивный экран дедукции с узлами и сопоставлением,
 *   подача вывода «Отреставрировать портрет предка» и возврат к ноутбуку).
 * Также предоставляет сворачиваемую панель «Стенд · Акт I» для быстрой проверки сцен,
 * фильтра эпохи 1859 и превью HUD-плашки времени Акта III.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ActOneAtticBackdrop } from '../components/game/ActOneAtticBackdrop';
import { ActOneBundleShowcase } from '../components/game/ActOneBundleShowcase';
import {
  ActOneDeductionBoard,
  type DeductionHighlightedPair,
} from '../components/game/ActOneDeductionBoard';
import { ActOneDeskBackdrop } from '../components/game/ActOneDeskBackdrop';
import {
  ActOneDiaryBackdrop,
  type ActOneDiaryBackdropMode,
} from '../components/game/ActOneDiaryBackdrop';
import { ActOneDiaryReader } from '../components/game/ActOneDiaryReader';
import { ActOneLaptopBackdrop } from '../components/game/ActOneLaptopBackdrop';
import { GameActPreloader } from '../components/game/GameActPreloader';
import { GameHoldAction } from '../components/game/GameHoldAction';
import { GameStage } from '../components/game/GameStage';
import { GameWatchWidget } from '../components/game/GameWatchWidget';
import {
  DEDUCTION_COMPREHENSION_STEPS,
  DEDUCTION_INITIAL_NODE_IDS,
  getDeductionPairKey,
  resolveDeductionPair,
  type DeductionInsightNodeId,
  type DeductionNodeId,
  type DeductionSourceNodeId,
  type DeductionSpriteMood,
} from '../data/actOneDeduction';
import type { LaptopStudioId } from '../data/actOneLaptopReviews';
import {
  ACT_ONE_ATTIC_STAIRS_BG,
  ACT_ONE_COUCH_DROP_BG,
  ACT_ONE_COUCH_TYPING_BG,
  ACT_ONE_LIVING_ROOM_BG,
  ACT_ONE_LIVING_ROOM_OVERLAYS,
  ACT_ONE_PICKUP_TEXTS,
  ACT_ONE_STEPS,
  ACT_THREE_TIME_PRESETS,
  isAtticBundleShownStep,
  isAtticSceneStep,
  isDeskSceneStep,
  isDiarySceneStep,
  isHandsPhotoSceneStep,
  isLaptopSceneStep,
  isLivingRoomSceneStep,
  isPuddleWipedStep,
  resolveInitialActOneStep,
  type ActOneStepId,
  type ActThreeTimePreset,
} from '../data/actOneScript';
import { getPreloadedAssetUrl } from '../services/gameAssetPreloader';
import { loadGameProgress, saveActOneProgress } from '../services/gameProgressStore';
import type {
  GameEpochMode,
  GameHotspot,
  GameLogEntry,
  GameOverlayLayer,
  GameSceneAction,
  GameWatchState,
} from '../types/game';
import '../styles/gameStage.css';

/** Длительность кинематографичной паузы после интерактивного действия перед переходом к следующей реплике (мс) */
const ACT_ONE_ACTION_PAUSE_MS = 500;

/** Длительность паузы после визуального сдвига объекта / смены состояния фона (сундук, ведро, свёрток, ноутбук, мс) */
const ACT_ONE_VISUAL_ACTION_PAUSE_MS = 500;

/**
 * Рендерит интерактивный прототип Акта I на маршруте /act-1.
 * @returns JSX-разметка страницы прототипа Акта I.
 */
export function ActOnePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const sceneQueryParam = searchParams.get('scene');
  // Если в URL явно не передан ?scene=, восстанавливаем сохранённую точку остановки игрока из localStorage
  const restoredActOne = useMemo(
    () => (sceneQueryParam ? null : loadGameProgress()?.actOne ?? null),
    [sceneQueryParam],
  );
  const initialStepId: ActOneStepId = sceneQueryParam
    ? resolveInitialActOneStep(sceneQueryParam)
    : restoredActOne?.stepId ?? 'intro';

  const [actReady, setActReady] = useState(false);
  const [stepId, setStepId] = useState<ActOneStepId>(initialStepId);
  const [watchOverride, setWatchOverride] = useState<ActThreeTimePreset | null>(null);
  const [epoch, setEpoch] = useState<GameEpochMode>('2026');
  const [sandboxOpen, setSandboxOpen] = useState(false);
  const [checkedMarmot, setCheckedMarmot] = useState(() => restoredActOne?.checkedMarmot ?? false);
  const [pickedBucket, setPickedBucket] = useState(() => restoredActOne?.pickedBucket ?? false);
  const [pickedFlashlight, setPickedFlashlight] = useState(
    () => restoredActOne?.pickedFlashlight ?? false,
  );
  const [pickupDialogueText, setPickupDialogueText] = useState(
    () => restoredActOne?.pickupDialogueText ?? '',
  );
  const [chestMoveProgress, setChestMoveProgress] = useState(0);
  const [chestTransitionDone, setChestTransitionDone] = useState(false);
  const [bucketTransitionDone, setBucketTransitionDone] = useState(false);
  const [unwrapProgress, setUnwrapProgress] = useState(0);
  const [unwrapTransitionDone, setUnwrapTransitionDone] = useState(false);
  const [seenPhoto, setSeenPhoto] = useState(
    () => restoredActOne?.seenPhoto ?? initialStepId.startsWith('scene-9-1-'),
  );
  const [seenDiary, setSeenDiary] = useState(
    () =>
      restoredActOne?.seenDiary ??
      (initialStepId.startsWith('scene-9-2-') || initialStepId.startsWith('scene-9-3-')),
  );
  // Состояние интерактива дедукции в Сцене 10 (узлы, выбранная пара, эмоция и очередь реплик)
  const [deductionUnlockedIds, setDeductionUnlockedIds] = useState<DeductionNodeId[]>(() => [
    ...DEDUCTION_INITIAL_NODE_IDS,
  ]);
  const [deductionComprehendedIds, setDeductionComprehendedIds] = useState<
    DeductionSourceNodeId[]
  >([]);
  const [deductionTestedWrongPairs, setDeductionTestedWrongPairs] = useState<string[]>([]);
  const [deductionSelectedInsight, setDeductionSelectedInsight] =
    useState<DeductionInsightNodeId | null>(null);
  const [deductionHighlightedPair, setDeductionHighlightedPair] =
    useState<DeductionHighlightedPair | null>(null);
  const [deductionConclusionUnlocked, setDeductionConclusionUnlocked] = useState(false);
  const [deductionSpriteMood, setDeductionSpriteMood] =
    useState<DeductionSpriteMood>('thoughtful');
  const [deductionDialogueQueue, setDeductionDialogueQueue] = useState<
    Array<{
      text: string;
      unlocksNodeId?: DeductionNodeId;
      autoSubmitConclusion?: boolean;
    }>
  >([]);
  const [laptopClosing, setLaptopClosing] = useState(false);
  const [puddleWiping, setPuddleWiping] = useState(false);
  const [actionPending, setActionPending] = useState(false);
  const transitionTimerRef = useRef<number | null>(null);

  const [logEntries, setLogEntries] = useState<GameLogEntry[]>(() => {
    if (restoredActOne && restoredActOne.logEntries.length > 0) {
      return restoredActOne.logEntries;
    }
    const initialStep = ACT_ONE_STEPS[initialStepId];
    if (!initialStep.text.trim()) {
      return [];
    }
    return [
      {
        id: `init-${initialStepId}`,
        mode: initialStep.mode,
        speaker: initialStep.speaker,
        italic: initialStep.italic,
        text: initialStep.text,
      },
    ];
  });

  // Автоматически сохраняем текущую точку остановки (ID фразы, флаги и лог) в localStorage при каждом шаге
  // (отладочный переход по ?scene= не перезаписывает основное сохранение прохождения)
  useEffect(() => {
    if (sceneQueryParam) {
      return;
    }
    saveActOneProgress({
      stepId,
      checkedMarmot,
      pickedBucket,
      pickedFlashlight,
      pickupDialogueText,
      seenPhoto,
      seenDiary,
      logEntries,
    });
  }, [
    sceneQueryParam,
    stepId,
    checkedMarmot,
    pickedBucket,
    pickedFlashlight,
    pickupDialogueText,
    seenPhoto,
    seenDiary,
    logEntries,
  ]);

  /** Снимает экран предзагрузки после загрузки всех материалов Акта I */
  const handleActReady = useCallback(() => {
    setActReady(true);
  }, []);

  // Очищаем отложенный таймер перехода при размонтировании страницы
  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
        transitionTimerRef.current = null;
      }
    };
  }, []);

  const currentStep = ACT_ONE_STEPS[stepId];
  const isLivingRoom = isLivingRoomSceneStep(stepId);
  const isAttic = isAtticSceneStep(stepId);
  const isDesk = isDeskSceneStep(stepId);
  const isHandsPhoto = isHandsPhotoSceneStep(stepId);
  const isDiary = isDiarySceneStep(stepId);
  const isLaptop = isLaptopSceneStep(stepId);
  const isPuddleWiped = isPuddleWipedStep(stepId) || puddleWiping;
  const isPickupPhase = stepId === 'scene-4-pickup';
  const isScene3Sequence =
    stepId.startsWith('scene-3-') &&
    stepId !== 'scene-3-actions' &&
    !stepId.startsWith('scene-3-1-');
  const isScene31Sequence = stepId.startsWith('scene-3-1-');
  const isScene4Dialogue =
    stepId.startsWith('scene-4-') &&
    stepId !== 'scene-4-pickup' &&
    stepId !== 'scene-4-pickup-dialogue';
  const isScene61Dialogue = stepId.startsWith('scene-6-1-') && stepId !== 'scene-6-1-move-chest';
  const isScene62Dialogue = stepId.startsWith('scene-6-2-') && stepId !== 'scene-6-2-take-bundle';
  const isScene63Dialogue = stepId.startsWith('scene-6-3-') && stepId !== 'scene-6-3-place-bucket';
  const isScene7Dialogue = stepId.startsWith('scene-7-') && stepId !== 'scene-7-unwrap';
  const isScene8Dialogue = stepId.startsWith('scene-8-') && stepId !== 'scene-8-hub';
  const isScene91Sequence = stepId.startsWith('scene-9-1-');
  const isScene92Sequence = stepId.startsWith('scene-9-2-') && stepId !== 'scene-9-2-read';
  const isScene93Sequence = stepId.startsWith('scene-9-3-');
  const isScene10Dialogue = stepId.startsWith('scene-10-') && stepId !== 'scene-10-deduction';
  const isScene11Sequence = stepId.startsWith('scene-11-');
  const isDeductionStep = stepId === 'scene-10-deduction';
  const activeDeductionDialogue = isDeductionStep ? deductionDialogueQueue[0] ?? null : null;

  // Производные состояния оверлеев чердака (Сцены 6.1–6.3), стола (Сцены 7–8), пластинки (9.1) и дневника (9.2–9.3)
  const isAtticChestMoved =
    stepId.startsWith('scene-6-2') ||
    stepId.startsWith('scene-6-3') ||
    (stepId === 'scene-6-1-move-chest' && chestTransitionDone);
  const isAtticBucketPlaced = stepId === 'scene-6-3-place-bucket' && bucketTransitionDone;
  const isDeskBundleUnwrapped =
    stepId.startsWith('scene-8-') ||
    stepId.startsWith('scene-9-1-') ||
    stepId === 'scene-9-3-06' ||
    (stepId === 'scene-7-unwrap' && unwrapTransitionDone);

  const diaryBackdropMode: ActOneDiaryBackdropMode =
    stepId.startsWith('scene-9-3-')
      ? 'telegram'
      : stepId === 'scene-9-2-read'
        ? 'reading'
        : stepId === 'scene-9-2-01' || stepId === 'scene-9-2-02' || stepId === 'scene-9-2-03'
          ? 'endpaper'
          : stepId === 'scene-9-2-04' || stepId === 'scene-9-2-05'
            ? 'preview'
            : 'closing';
  const showDiaryPeekingCorner = stepId === 'scene-9-2-10' || stepId === 'scene-9-2-extract';
  const highlightDiaryPeekingCorner = stepId === 'scene-9-2-extract';

  // Производное состояние экрана ноутбука в Сцене 11: до «ФотоМига» экран пустой, далее выводятся отзывы
  const laptopActiveStudioId: LaptopStudioId | null =
    stepId === 'scene-11-02'
      ? 'photomig'
      : stepId === 'scene-11-03'
        ? 'light-and-shadow'
        : stepId === 'scene-11-04'
          ? 'retrokadr'
          : stepId === 'scene-11-05' ||
              stepId === 'scene-11-06' ||
              stepId === 'scene-11-07' ||
              stepId === 'scene-11-08' ||
              stepId === 'scene-11-09' ||
              stepId === 'scene-11-10' ||
              stepId === 'scene-11-11' ||
              stepId === 'scene-11-close'
            ? 'time-studio'
            : null;

  // В Акте I плашка времени скрыта по умолчанию; в стенде можно включить превью HUD для Акта III
  const activeTimeHud: GameWatchState | null = watchOverride ? watchOverride.state : null;

  /** Сбрасывает активный таймер отложенного автоперехода */
  const clearTransitionTimer = useCallback(() => {
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
  }, []);

  /**
   * Добавляет текстовую запись в журнал «Лог».
   * @param entryData Поля новой записи лога без уникального id.
   */
  const appendLogEntry = useCallback((entryData: Omit<GameLogEntry, 'id'>) => {
    if (!entryData.text.trim()) {
      return;
    }
    setLogEntries((prev) => [
      ...prev,
      {
        ...entryData,
        id: `entry-${prev.length + 1}`,
      },
    ]);
  }, []);

  /** Сбрасывает интерактив дедукции Сцены 10 к двум стартовым узлам */
  const resetDeductionState = useCallback(() => {
    setDeductionUnlockedIds([...DEDUCTION_INITIAL_NODE_IDS]);
    setDeductionComprehendedIds([]);
    setDeductionTestedWrongPairs([]);
    setDeductionSelectedInsight(null);
    setDeductionHighlightedPair(null);
    setDeductionConclusionUnlocked(false);
    setDeductionSpriteMood('thoughtful');
    setDeductionDialogueQueue([]);
  }, []);

  /**
   * Переходит к указанному шагу прототипа и фиксирует новую непустую реплику в журнале «Лог».
   * @param nextId Идентификатор целевого шага сценария.
   */
  const goToStep = useCallback(
    (nextId: ActOneStepId) => {
      clearTransitionTimer();
      const nextStep = ACT_ONE_STEPS[nextId];
      setStepId(nextId);
      setChestMoveProgress(0);
      setChestTransitionDone(false);
      setBucketTransitionDone(false);
      setUnwrapProgress(0);
      setUnwrapTransitionDone(false);
      setLaptopClosing(false);
      setPuddleWiping(false);
      setActionPending(false);

      // При каждом входе в дедукцию Сцены 10 начинаем с чистого графа из двух стартовых узлов
      if (nextId === 'scene-10-deduction') {
        resetDeductionState();
      }

      if (!nextStep.text.trim()) {
        return;
      }

      appendLogEntry({
        mode: nextStep.mode,
        speaker: nextStep.speaker,
        italic: nextStep.italic,
        text: nextStep.text,
      });
    },
    [appendLogEntry, clearTransitionTimer, resetDeductionState],
  );

  /** Сбрасывает интерактивные флаги Акта I (сурок, ведро, фонарик, осмотр находок, дедукцию) при новом проходе */
  const resetActFlags = useCallback(() => {
    clearTransitionTimer();
    setCheckedMarmot(false);
    setPickedBucket(false);
    setPickedFlashlight(false);
    setPickupDialogueText('');
    setChestMoveProgress(0);
    setChestTransitionDone(false);
    setBucketTransitionDone(false);
    setUnwrapProgress(0);
    setUnwrapTransitionDone(false);
    setSeenPhoto(false);
    setSeenDiary(false);
    setLaptopClosing(false);
    setPuddleWiping(false);
    setActionPending(false);
    resetDeductionState();
  }, [clearTransitionTimer, resetDeductionState]);

  /**
   * Запускает плавную паузу после выполненного действия, чтобы игрок успел прочувствовать изменение на сцене,
   * а затем переходит к следующему шагу сценария.
   * @param nextId Целевой шаг сценария после паузы.
   * @param delayMs Длительность паузы в миллисекундах.
   */
  const scheduleStepAfterAction = useCallback(
    (nextId: ActOneStepId, delayMs = ACT_ONE_ACTION_PAUSE_MS) => {
      clearTransitionTimer();
      setActionPending(true);
      transitionTimerRef.current = window.setTimeout(() => {
        transitionTimerRef.current = null;
        goToStep(nextId);
      }, delayMs);
    },
    [clearTransitionTimer, goToStep],
  );

  /** Обрабатывает взятие ведра в Сцене 4: скрывает оверлей и после паузы показывает нужный вариант текста */
  const handlePickBucket = useCallback(() => {
    if (actionPending) {
      return;
    }
    const isSecondItem = pickedFlashlight;
    const text = isSecondItem
      ? ACT_ONE_PICKUP_TEXTS.bucket.second
      : ACT_ONE_PICKUP_TEXTS.bucket.first;

    clearTransitionTimer();
    setPickedBucket(true);
    setActionPending(true);
    transitionTimerRef.current = window.setTimeout(() => {
      transitionTimerRef.current = null;
      setActionPending(false);
      setPickupDialogueText(text);
      setStepId('scene-4-pickup-dialogue');
      appendLogEntry({
        mode: 'visual_novel',
        text,
      });
    }, ACT_ONE_ACTION_PAUSE_MS);
  }, [actionPending, pickedFlashlight, clearTransitionTimer, appendLogEntry]);

  /** Обрабатывает взятие фонарика в Сцене 4: скрывает оверлей и после паузы показывает нужный вариант текста */
  const handlePickFlashlight = useCallback(() => {
    if (actionPending) {
      return;
    }
    const isSecondItem = pickedBucket;
    const text = isSecondItem
      ? ACT_ONE_PICKUP_TEXTS.flashlight.second
      : ACT_ONE_PICKUP_TEXTS.flashlight.first;

    clearTransitionTimer();
    setPickedFlashlight(true);
    setActionPending(true);
    transitionTimerRef.current = window.setTimeout(() => {
      transitionTimerRef.current = null;
      setActionPending(false);
      setPickupDialogueText(text);
      setStepId('scene-4-pickup-dialogue');
      appendLogEntry({
        mode: 'visual_novel',
        text,
      });
    }, ACT_ONE_ACTION_PAUSE_MS);
  }, [actionPending, pickedBucket, clearTransitionTimer, appendLogEntry]);

  /** Завершает сдвиг сундука в Сцене 6.1: меняет оверлей на сдвинутый сундук с половицей и после паузы переходит к 6.2 */
  const handleChestMoveComplete = useCallback(() => {
    setChestTransitionDone(true);
    setChestMoveProgress(1);
    scheduleStepAfterAction('scene-6-2-01', ACT_ONE_VISUAL_ACTION_PAUSE_MS);
  }, [scheduleStepAfterAction]);

  /** Достаёт свёрток из-под приподнятой половицы в Сцене 6.2 и после паузы переходит к Сцене 6.3 */
  const handleTakeBundle = useCallback(() => {
    if (actionPending) {
      return;
    }
    scheduleStepAfterAction('scene-6-3-01', ACT_ONE_ACTION_PAUSE_MS);
  }, [actionPending, scheduleStepAfterAction]);

  /** Завершает короткий показ свёртка на затемнённом экране и возвращает диалог со спрайтом на scene-6-3-02 */
  const handleBundleRevealComplete = useCallback(() => {
    goToStep('scene-6-3-02');
  }, [goToStep]);

  /** Включает оверлей поставленного ведра в Сцене 6.3 и после паузы переходит к Сцене 7 */
  const handlePlaceBucketComplete = useCallback(() => {
    setBucketTransitionDone(true);
    scheduleStepAfterAction('scene-7-01', ACT_ONE_VISUAL_ACTION_PAUSE_MS);
  }, [scheduleStepAfterAction]);

  /** Разворачивает холстину свёртка на столе в Сцене 7 и после паузы переходит к Сцене 8 */
  const handleUnwrapBundleComplete = useCallback(() => {
    setUnwrapTransitionDone(true);
    setUnwrapProgress(1);
    scheduleStepAfterAction('scene-8-01', ACT_ONE_VISUAL_ACTION_PAUSE_MS);
  }, [scheduleStepAfterAction]);

  /** Вытаскивает застрявший бланк телеграммы из корешка дневника в Сцене 9.2 и после паузы переходит к Сцене 9.3 */
  const handleExtractTelegram = useCallback(() => {
    if (actionPending) {
      return;
    }
    scheduleStepAfterAction('scene-9-3-01', ACT_ONE_ACTION_PAUSE_MS);
  }, [actionPending, scheduleStepAfterAction]);

  /**
   * Добавляет узел дедукции на экран, если он ещё не открыт.
   * @param nodeId Идентификатор открываемого узла.
   */
  const unlockDeductionNode = useCallback((nodeId: DeductionNodeId) => {
    setDeductionUnlockedIds((prev) => (prev.includes(nodeId) ? prev : [...prev, nodeId]));
  }, []);

  /**
   * Осмысливает стартовый узел в дедукции Сцены 10: запускает цепочку мыслей и сразу открывает первый узел-мысль.
   * @param sourceId Идентификатор стартового узла факта.
   */
  const handleComprehendSource = useCallback(
    (sourceId: DeductionSourceNodeId) => {
      if (deductionComprehendedIds.includes(sourceId) || deductionDialogueQueue.length > 0) {
        return;
      }

      const steps = DEDUCTION_COMPREHENSION_STEPS[sourceId];
      if (steps.length === 0) {
        return;
      }

      setDeductionComprehendedIds((prev) => (prev.includes(sourceId) ? prev : [...prev, sourceId]));
      setDeductionSelectedInsight(null);
      setDeductionHighlightedPair(null);

      // Первый узел-мысль появляется на экране одновременно с началом первой реплики осмысления
      const firstStep = steps[0];
      unlockDeductionNode(firstStep.unlocksNodeId);
      setDeductionDialogueQueue(
        steps.map((step) => ({
          text: step.text,
          unlocksNodeId: step.unlocksNodeId,
        })),
      );
      appendLogEntry({
        mode: 'visual_novel',
        speaker: 'Лин Вэй',
        italic: true,
        text: firstStep.text,
      });
    },
    [deductionComprehendedIds, deductionDialogueQueue.length, unlockDeductionNode, appendLogEntry],
  );

  /**
   * Обрабатывает выбор узла-мысли в дедукции Сцены 10 и проверяет сопоставление при выборе пары.
   * @param insightId Идентификатор выбранного узла-мысли.
   */
  const handleSelectInsight = useCallback(
    (insightId: DeductionInsightNodeId) => {
      if (deductionConclusionUnlocked || deductionDialogueQueue.length > 0) {
        return;
      }

      // Повторный клик по выбранному узлу снимает выделение
      if (deductionSelectedInsight === insightId) {
        setDeductionSelectedInsight(null);
        return;
      }

      // Первый узел в паре
      if (!deductionSelectedInsight) {
        setDeductionSelectedInsight(insightId);
        setDeductionHighlightedPair(null);
        return;
      }

      // Второй узел в паре — проверяем логическую связку
      const pairKey = getDeductionPairKey(deductionSelectedInsight, insightId);
      if (deductionTestedWrongPairs.includes(pairKey)) {
        return;
      }

      const resolution = resolveDeductionPair(deductionSelectedInsight, insightId);
      setDeductionSelectedInsight(null);
      setDeductionSpriteMood(resolution.spriteMood);
      setDeductionHighlightedPair({
        firstId: deductionSelectedInsight,
        secondId: insightId,
        status: resolution.isCorrect ? 'matched' : 'error',
      });

      if (resolution.isCorrect && resolution.unlocksConclusionId) {
        unlockDeductionNode(resolution.unlocksConclusionId);
        setDeductionConclusionUnlocked(true);
      } else {
        setDeductionTestedWrongPairs((prev) => (prev.includes(pairKey) ? prev : [...prev, pairKey]));
      }

      // При верной связке после реплики озарения автоматически подаём вывод и переходим к Сцене 10 (гостиная)
      setDeductionDialogueQueue([
        {
          text: resolution.text,
          autoSubmitConclusion: resolution.isCorrect,
        },
      ]);
      appendLogEntry({
        mode: 'visual_novel',
        speaker: 'Лин Вэй',
        italic: true,
        text: resolution.text,
      });
    },
    [
      deductionConclusionUnlocked,
      deductionDialogueQueue.length,
      deductionSelectedInsight,
      deductionTestedWrongPairs,
      unlockDeductionNode,
      appendLogEntry,
    ],
  );

  /** Продвигает очередь мыслей внутри дедукции Сцены 10 и при верной связке автоматически подаёт вывод */
  const handleAdvanceDeductionDialogue = useCallback(() => {
    const currentEntry = deductionDialogueQueue[0];
    const remaining = deductionDialogueQueue.slice(1);
    setDeductionDialogueQueue(remaining);

    if (remaining.length > 0) {
      const nextEntry = remaining[0];
      if (nextEntry.unlocksNodeId) {
        unlockDeductionNode(nextEntry.unlocksNodeId);
      }
      appendLogEntry({
        mode: 'visual_novel',
        speaker: 'Лин Вэй',
        italic: true,
        text: nextEntry.text,
      });
      return;
    }

    if (currentEntry?.autoSubmitConclusion) {
      goToStep('scene-10-07');
      return;
    }

    // Когда ошибочная реакция прочитана, убираем красную подсветку неудачной пары
    setDeductionHighlightedPair((currentPair) =>
      currentPair?.status === 'error' ? null : currentPair,
    );
  }, [deductionDialogueQueue, unlockDeductionNode, appendLogEntry, goToStep]);

  /** Подаёт итоговый вывод «Отреставрировать портрет предка», закрывает дедукцию и возвращает фон гостиной */
  const handleSubmitDeductionConclusion = useCallback(() => {
    if (!deductionConclusionUnlocked || deductionDialogueQueue.length > 0) {
      return;
    }
    goToStep('scene-10-07');
  }, [deductionConclusionUnlocked, deductionDialogueQueue.length, goToStep]);

  /** Закрывает крышку ноутбука в конце Сцены 11 и после паузы переводит игрока на Акт II */
  const handleCloseLaptop = useCallback(() => {
    if (laptopClosing || actionPending) {
      return;
    }
    clearTransitionTimer();
    setLaptopClosing(true);
    setActionPending(true);
    transitionTimerRef.current = window.setTimeout(() => {
      transitionTimerRef.current = null;
      navigate('/act-2');
    }, ACT_ONE_VISUAL_ACTION_PAUSE_MS);
  }, [laptopClosing, actionPending, clearTransitionTimer, navigate]);

  // Дублируем клик по приподнятой половице (6.2), уголку телеграммы (9.2) и закрытию ноутбука (11) клавишами E / Space
  useEffect(() => {
    if (
      !actReady ||
      actionPending ||
      (stepId !== 'scene-6-2-take-bundle' &&
        stepId !== 'scene-9-2-extract' &&
        stepId !== 'scene-11-close')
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
      event.preventDefault();
      if (stepId === 'scene-6-2-take-bundle') {
        handleTakeBundle();
      } else if (stepId === 'scene-9-2-extract') {
        handleExtractTelegram();
      } else {
        handleCloseLaptop();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [actReady, actionPending, stepId, handleTakeBundle, handleExtractTelegram, handleCloseLaptop]);

  // Текстовые блоки 1–3 на диване с ноутбуком: персонаж расположен справа, поэтому текст выносим на левую сторону
  const isCouchIntroStep =
    stepId === 'block-1' || stepId === 'block-2' || stepId === 'block-3';

  // Стабильный ключ фонового кадра/локации для плавного кроссфейда при смене сцен и катсцен Акта I
  const backgroundKey = !actReady
    ? undefined
    : isAttic
      ? 'act1-attic'
      : isDiary
        ? 'act1-diary'
        : isLaptop
          ? 'act1-laptop'
          : isDesk
            ? 'act1-desk'
            : stepId === 'scene-5'
              ? 'act1-attic-stairs'
              : isLivingRoom
                ? 'act1-living-room'
                : stepId === 'block-3'
                  ? 'act1-couch-drop'
                  : 'act1-couch-typing';

  // Фон: катсцены дивана (блоки 1–2 и капля в блоке 3), гостиная (3–4, вступление 7, 10), лестница (5), чердак (6), стол (7–8 и осмотр дагеротипа 9.1), дневник/телеграмма (9.2–9.3), ноутбук (11)
  const backgroundSrc =
    !actReady || isAttic || isDesk || isDiary || isLaptop
      ? undefined
      : getPreloadedAssetUrl(
          stepId === 'scene-5'
            ? ACT_ONE_ATTIC_STAIRS_BG
            : isLivingRoom
              ? ACT_ONE_LIVING_ROOM_BG
              : stepId === 'block-3'
                ? ACT_ONE_COUCH_DROP_BG
                : ACT_ONE_COUCH_TYPING_BG,
        );

  const backgroundNode: ReactNode = isAttic ? (
      <ActOneAtticBackdrop
        chestMoved={isAtticChestMoved}
        highlightChest={stepId === 'scene-6-1-move-chest' && !chestTransitionDone}
        chestMoveProgress={stepId === 'scene-6-1-move-chest' ? chestMoveProgress : 0}
        highlightPlank={stepId === 'scene-6-2-take-bundle' && !actionPending}
        bucketPlaced={isAtticBucketPlaced}
      />
    ) : isDiary ? (
      <ActOneDiaryBackdrop
        mode={diaryBackdropMode}
        showPeekingCorner={showDiaryPeekingCorner}
        highlightPeekingCorner={highlightDiaryPeekingCorner}
      />
    ) : isLaptop ? (
      <ActOneLaptopBackdrop activeStudioId={laptopActiveStudioId} closingLid={laptopClosing} />
    ) : isDesk ? (
      <ActOneDeskBackdrop
        unwrapped={isDeskBundleUnwrapped}
        highlightBundle={stepId === 'scene-7-unwrap' && !unwrapTransitionDone}
        unwrapProgress={stepId === 'scene-7-unwrap' ? unwrapProgress : 0}
        highlightDiary={stepId === 'scene-8-hub' && !seenDiary}
        highlightPhoto={stepId === 'scene-8-hub' && !seenPhoto}
        inspectingPhoto={isHandsPhoto}
      />
    ) : undefined;

  // Мемоизируем массив PNG-оверлеев гостиной, чтобы ссылка оставалась стабильной во время диалогов
  const overlays = useMemo<GameOverlayLayer[]>(() => {
    if (!actReady || !isLivingRoom) {
      return [];
    }

    // После возвращения с чердака ведро остаётся наверху; фонарик возвращается на полку в scene-7-03 и далее
    const isAfterAtticReturn = stepId.startsWith('scene-7') || stepId.startsWith('scene-10');
    const isFlashlightReturnedToShelf = stepId === 'scene-7-03' || stepId.startsWith('scene-10');

    return [
      {
        id: 'overlay-puddle',
        src: getPreloadedAssetUrl(ACT_ONE_LIVING_ROOM_OVERLAYS.puddle),
        alt: 'Лужа на полу гостиной',
        visible: !isPuddleWiped,
      },
      {
        id: 'overlay-flashlight',
        src: getPreloadedAssetUrl(ACT_ONE_LIVING_ROOM_OVERLAYS.flashlight),
        alt: 'Фонарик на полке справа',
        visible: isAfterAtticReturn ? isFlashlightReturnedToShelf : !pickedFlashlight,
        highlighted: isPickupPhase && !actionPending && !pickedFlashlight,
      },
      {
        id: 'overlay-bucket',
        src: getPreloadedAssetUrl(ACT_ONE_LIVING_ROOM_OVERLAYS.bucket),
        alt: 'Ведро за клеткой сурка',
        visible: !pickedBucket && !isAfterAtticReturn,
        highlighted: isPickupPhase && !actionPending && !pickedBucket,
      },
    ];
  }, [
    actReady,
    isLivingRoom,
    stepId,
    isPuddleWiped,
    pickedFlashlight,
    pickedBucket,
    isPickupPhase,
    actionPending,
  ]);

  // Позиционируемые кнопки действий поверх сцены при скрытом диалоговом окне (Сцена 3 и хаб Сцены 8)
  const sceneActions: GameSceneAction[] = actionPending
    ? []
    : stepId === 'scene-3-actions'
      ? [
          ...(checkedMarmot
            ? []
            : [
                {
                  id: 'action-check-marmot',
                  label: 'Проверить домик сурка',
                  x: 13.5,
                  y: 57,
                  onSelect: () => {
                    setCheckedMarmot(true);
                    scheduleStepAfterAction('scene-3-1-01');
                  },
                },
              ]),
          {
            id: 'action-wipe-puddle',
            label: 'Вытереть лужу',
            x: 49,
            y: 64,
            onSelect: () => {
              setPickedBucket(false);
              setPickedFlashlight(false);
              setPuddleWiping(true);
              scheduleStepAfterAction('scene-4-01');
            },
          },
        ]
      : stepId === 'scene-8-hub'
        ? [
            ...(seenDiary
              ? []
              : [
                  {
                    id: 'action-inspect-diary',
                    label: 'Осмотреть дневник',
                    x: 42.5,
                    y: 86,
                    onSelect: () => {
                      setSeenDiary(true);
                      scheduleStepAfterAction('scene-9-2-01');
                    },
                  },
                ]),
            ...(seenPhoto
              ? []
              : [
                  {
                    id: 'action-inspect-photo',
                    label: 'Осмотреть фотографию',
                    x: 63.5,
                    y: 74,
                    onSelect: () => {
                      setSeenPhoto(true);
                      scheduleStepAfterAction('scene-9-1-01');
                    },
                  },
                ]),
          ]
        : stepId === 'scene-9-2-extract'
          ? [
              {
                id: 'action-extract-telegram',
                label: 'Вытащить',
                x: 52,
                y: 66,
                onSelect: handleExtractTelegram,
              },
            ]
          : stepId === 'scene-11-close' && !laptopClosing
            ? [
                {
                  id: 'action-close-laptop',
                  label: 'Закрыть ноутбук',
                  x: 50,
                  y: 84,
                  onSelect: handleCloseLaptop,
                },
              ]
            : [];

  // Кликабельные зоны без рамок: ведро и фонарик (Сцена 4), половица на чердаке (Сцена 6.2) и уголок телеграммы (Сцена 9.2)
  const hotspots = useMemo<GameHotspot[]>(() => {
    if (actionPending) {
      return [];
    }

    if (isPickupPhase) {
      const activeHotspots: GameHotspot[] = [];
      if (!pickedBucket) {
        activeHotspots.push({
          id: 'hotspot-bucket',
          label: 'Взять ведро',
          x: 15.2,
          y: 35.2,
          width: 9.2,
          height: 15.6,
          hideTooltip: true,
          onClick: handlePickBucket,
        });
      }
      if (!pickedFlashlight) {
        activeHotspots.push({
          id: 'hotspot-flashlight',
          label: 'Взять фонарик',
          x: 87.0,
          y: 46.5,
          width: 7.4,
          height: 7.0,
          hideTooltip: true,
          onClick: handlePickFlashlight,
        });
      }
      return activeHotspots;
    }

    if (stepId === 'scene-6-2-take-bundle') {
      return [
        {
          id: 'hotspot-loose-plank',
          label: 'Достать свёрток',
          x: 52.0,
          y: 75.5,
          width: 20.5,
          height: 12.0,
          hideTooltip: true,
          onClick: handleTakeBundle,
        },
      ];
    }

    if (stepId === 'scene-8-hub') {
      const hubHotspots: GameHotspot[] = [];
      if (!seenDiary) {
        hubHotspots.push({
          id: 'hotspot-desk-diary',
          label: 'Осмотреть дневник',
          x: 29.5,
          y: 23,
          width: 26,
          height: 59,
          hideTooltip: true,
          onClick: () => {
            setSeenDiary(true);
            scheduleStepAfterAction('scene-9-2-01');
          },
        });
      }
      if (!seenPhoto) {
        hubHotspots.push({
          id: 'hotspot-desk-photo',
          label: 'Осмотреть фотографию',
          x: 55.6,
          y: 36.5,
          width: 15,
          height: 31.5,
          hideTooltip: true,
          onClick: () => {
            setSeenPhoto(true);
            scheduleStepAfterAction('scene-9-1-01');
          },
        });
      }
      return hubHotspots;
    }

    if (stepId === 'scene-9-2-extract') {
      return [
        {
          id: 'hotspot-peeking-telegram',
          label: 'Вытащить застрявший листок',
          x: 47.5,
          y: 39.5,
          width: 9.5,
          height: 18.0,
          onClick: handleExtractTelegram,
        },
      ];
    }

    return [];
  }, [
    actionPending,
    isPickupPhase,
    pickedBucket,
    pickedFlashlight,
    handlePickBucket,
    handlePickFlashlight,
    stepId,
    seenDiary,
    seenPhoto,
    scheduleStepAfterAction,
    handleTakeBundle,
    handleExtractTelegram,
  ]);

  // Дополнительный интерактивный оверлей поверх сцены: удержание (6.1, 6.3, 7), карточка свёртка (6.3) и читалка дневника (9.2)
  const stageOverlaySlot: ReactNode =
    stepId === 'scene-6-1-move-chest' && !chestTransitionDone ? (
      <GameHoldAction
        key="hold-move-chest"
        label="Отодвинуть сундук"
        hint="Удерживайте E или зажмите сундук"
        x={67}
        y={86}
        durationMs={1150}
        disabled={chestTransitionDone}
        targetZone={{
          x: 52.5,
          y: 51.0,
          width: 29.0,
          height: 41.5,
          ariaLabel: 'Зажать и отодвинуть тяжёлый сундук',
        }}
        onProgressChange={setChestMoveProgress}
        onComplete={handleChestMoveComplete}
      />
    ) : isAtticBundleShownStep(stepId) ? (
      <ActOneBundleShowcase onComplete={handleBundleRevealComplete} />
    ) : stepId === 'scene-6-3-place-bucket' && !bucketTransitionDone ? (
      <GameHoldAction
        key="hold-place-bucket"
        label="Поставить ведро под течь"
        hint="Удерживайте E или зажмите кнопку"
        x={59}
        y={84}
        durationMs={1050}
        disabled={bucketTransitionDone}
        onComplete={handlePlaceBucketComplete}
      />
    ) : stepId === 'scene-7-unwrap' && !unwrapTransitionDone ? (
      <GameHoldAction
        key="hold-unwrap-bundle"
        label="Развернуть свёрток"
        hint="Удерживайте E или зажмите свёрток"
        x={50}
        y={87}
        durationMs={1100}
        disabled={unwrapTransitionDone}
        targetZone={{
          x: 35,
          y: 21,
          width: 28,
          height: 64,
          ariaLabel: 'Зажать и развернуть свёрток на столе',
        }}
        onProgressChange={setUnwrapProgress}
        onComplete={handleUnwrapBundleComplete}
      />
    ) : stepId === 'scene-9-2-read' ? (
      <ActOneDiaryReader onFinishReading={() => goToStep('scene-9-2-06')} />
    ) : isDeductionStep ? (
      <ActOneDeductionBoard
        unlockedNodeIds={deductionUnlockedIds}
        comprehendedIds={deductionComprehendedIds}
        testedWrongPairs={deductionTestedWrongPairs}
        selectedInsightId={deductionSelectedInsight}
        highlightedPair={deductionHighlightedPair}
        conclusionUnlocked={deductionConclusionUnlocked}
        spriteMood={deductionSpriteMood}
        dialogueActive={activeDeductionDialogue !== null}
        onComprehendSource={handleComprehendSource}
        onSelectInsight={handleSelectInsight}
        onSubmitConclusion={handleSubmitDeductionConclusion}
      />
    ) : undefined;

  // Последовательная цепочка переходов по нажатию Пробела / клику / стрелке
  const handleAdvance = useMemo(() => {
    if (isDeductionStep && activeDeductionDialogue) {
      return handleAdvanceDeductionDialogue;
    }

    if (stepId === 'scene-4-pickup-dialogue') {
      return () => {
        // После взятия обоих предметов автоматически переходим к Сцене 5; иначе возвращаемся к выбору оставшегося
        if (pickedBucket && pickedFlashlight) {
          goToStep('scene-5');
        } else {
          setStepId('scene-4-pickup');
        }
      };
    }

    if (stepId === 'scene-9-1-10' || stepId === 'scene-9-3-06') {
      return () => {
        // После осмотра обоих предметов (фотографии и дневника) переходим на Сцену 10; иначе возвращаемся к столу
        if (seenPhoto && seenDiary) {
          goToStep('scene-10-01');
        } else {
          goToStep('scene-8-hub');
        }
      };
    }

    if (currentStep.nextStepId) {
      const nextId = currentStep.nextStepId;
      return () => goToStep(nextId);
    }

    return undefined;
  }, [
    isDeductionStep,
    activeDeductionDialogue,
    handleAdvanceDeductionDialogue,
    stepId,
    currentStep.nextStepId,
    pickedBucket,
    pickedFlashlight,
    seenPhoto,
    seenDiary,
    goToStep,
  ]);

  const advanceLabel =
    isDeductionStep && activeDeductionDialogue
      ? activeDeductionDialogue.autoSubmitConclusion
        ? 'Подать вывод'
        : deductionDialogueQueue.length > 1
          ? 'Далее'
          : 'К узлам'
      : stepId === 'scene-3-1-10'
        ? 'Вернуться к выбору'
        : stepId === 'scene-4-pickup-dialogue' && pickedBucket && pickedFlashlight
          ? 'На чердак'
          : stepId === 'scene-9-1-10' || stepId === 'scene-9-3-06'
            ? seenPhoto && seenDiary
              ? 'К Сцене 10'
              : 'Вернуться к столу'
            : stepId === 'scene-10-06'
              ? 'Подумать'
              : 'Далее';

  const activeText =
    isDeductionStep && activeDeductionDialogue
      ? activeDeductionDialogue.text
      : stepId === 'scene-4-pickup-dialogue'
        ? pickupDialogueText
        : currentStep.text;
  const activeSpeaker =
    isDeductionStep && activeDeductionDialogue ? 'Лин Вэй' : currentStep.speaker;
  const activeItalic =
    isDeductionStep && activeDeductionDialogue ? true : currentStep.italic;
  const activeHideDialogue = isDeductionStep
    ? activeDeductionDialogue === null
    : currentStep.hideDialogue;

  // Сворачиваемый стенд для быстрой проверки шагов Акта I, плашки Акта III и фильтра 1859
  const sandboxSlot = (
    <div className="act-sandbox-wrap">
      <button
        type="button"
        className={`act-sandbox-toggle ${sandboxOpen ? 'act-sandbox-toggle--open' : ''}`}
        aria-expanded={sandboxOpen}
        onClick={() => setSandboxOpen((prev) => !prev)}
      >
        <span>Стенд · Акт I</span>
        <span aria-hidden="true">{sandboxOpen ? '−' : '+'}</span>
      </button>

      {sandboxOpen && (
        <aside className="act-sandbox-panel" aria-label="Панель проверки прототипа">
          <div className="act-sandbox-group">
            <p className="act-sandbox-group__title">Шаги Акта I</p>
            <div className="act-sandbox-row">
              <button
                type="button"
                className={`act-sandbox-btn ${stepId === 'intro' ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => {
                  resetActFlags();
                  goToStep('intro');
                }}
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
                className={`act-sandbox-btn ${stepId === 'block-2' ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => goToStep('block-2')}
              >
                Блок 2
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${stepId === 'block-3' ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => goToStep('block-3')}
              >
                Блок 3
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${isScene3Sequence ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => {
                  resetActFlags();
                  goToStep('scene-3-01');
                }}
              >
                Сц. 3
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${
                  stepId === 'scene-3-actions' ? 'act-sandbox-btn--active' : ''
                }`}
                onClick={() => {
                  resetActFlags();
                  goToStep('scene-3-actions');
                }}
              >
                3 · Действия
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${isScene31Sequence ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => {
                  setCheckedMarmot(true);
                  setPickedBucket(false);
                  setPickedFlashlight(false);
                  goToStep('scene-3-1-01');
                }}
              >
                Сц. 3.1
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${isScene4Dialogue ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => {
                  setPickedBucket(false);
                  setPickedFlashlight(false);
                  goToStep('scene-4-01');
                }}
              >
                Сц. 4
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${
                  stepId === 'scene-4-pickup' || stepId === 'scene-4-pickup-dialogue'
                    ? 'act-sandbox-btn--active'
                    : ''
                }`}
                onClick={() => {
                  setPickedBucket(false);
                  setPickedFlashlight(false);
                  goToStep('scene-4-pickup');
                }}
              >
                4 · Предметы
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${stepId === 'scene-5' ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => goToStep('scene-5')}
              >
                Сц. 5
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${isScene61Dialogue ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => goToStep('scene-6-1-01')}
              >
                Сц. 6.1
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${
                  stepId === 'scene-6-1-move-chest' ? 'act-sandbox-btn--active' : ''
                }`}
                onClick={() => goToStep('scene-6-1-move-chest')}
              >
                6.1 · Сундук
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${isScene62Dialogue ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => goToStep('scene-6-2-01')}
              >
                Сц. 6.2
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${
                  stepId === 'scene-6-2-take-bundle' ? 'act-sandbox-btn--active' : ''
                }`}
                onClick={() => goToStep('scene-6-2-take-bundle')}
              >
                6.2 · Половица
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${isScene63Dialogue ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => goToStep('scene-6-3-01')}
              >
                Сц. 6.3
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${
                  stepId === 'scene-6-3-place-bucket' ? 'act-sandbox-btn--active' : ''
                }`}
                onClick={() => goToStep('scene-6-3-place-bucket')}
              >
                6.3 · Ведро
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${isScene7Dialogue ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => goToStep('scene-7-01')}
              >
                Сц. 7
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${
                  stepId === 'scene-7-unwrap' ? 'act-sandbox-btn--active' : ''
                }`}
                onClick={() => goToStep('scene-7-unwrap')}
              >
                7 · Свёрток
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${isScene8Dialogue ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => {
                  setSeenPhoto(false);
                  setSeenDiary(false);
                  goToStep('scene-8-01');
                }}
              >
                Сц. 8
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${
                  stepId === 'scene-8-hub' ? 'act-sandbox-btn--active' : ''
                }`}
                onClick={() => {
                  setSeenPhoto(false);
                  setSeenDiary(false);
                  goToStep('scene-8-hub');
                }}
              >
                8 · Хаб
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${isScene91Sequence ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => {
                  setSeenPhoto(true);
                  goToStep('scene-9-1-01');
                }}
              >
                Сц. 9.1
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${isScene92Sequence ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => {
                  setSeenDiary(true);
                  goToStep('scene-9-2-01');
                }}
              >
                Сц. 9.2
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${
                  stepId === 'scene-9-2-read' ? 'act-sandbox-btn--active' : ''
                }`}
                onClick={() => {
                  setSeenDiary(true);
                  goToStep('scene-9-2-read');
                }}
              >
                9.2 · Чтение
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${isScene93Sequence ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => {
                  setSeenDiary(true);
                  goToStep('scene-9-3-01');
                }}
              >
                Сц. 9.3
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${isScene10Dialogue ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => {
                  setSeenPhoto(true);
                  setSeenDiary(true);
                  goToStep('scene-10-01');
                }}
              >
                Сц. 10
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${isDeductionStep ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => {
                  setSeenPhoto(true);
                  setSeenDiary(true);
                  goToStep('scene-10-deduction');
                }}
              >
                10 · Дедукция
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${isScene11Sequence ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => {
                  setSeenPhoto(true);
                  setSeenDiary(true);
                  goToStep('scene-11-01');
                }}
              >
                Сц. 11
              </button>
              <button
                type="button"
                className="act-sandbox-btn"
                onClick={() => navigate('/act-2')}
              >
                → Акт II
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
                Скрыта (Акт I)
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

  const backgroundAlt =
    stepId === 'block-3'
      ? 'Лин Вэй за ноутбуком на диване с холодной каплей воды на носу'
      : stepId === 'block-1' || stepId === 'block-2' || stepId === 'intro'
        ? 'Лин Вэй работает за ноутбуком на диване в гостиной'
        : stepId === 'scene-5'
          ? 'Чердачная лестница'
          : isAttic
            ? 'Чердак дома Лин Вэя'
            : isHandsPhoto
              ? 'Пластинка дагеротипа в лапах Лин Вэя'
              : isDiary
                ? stepId.startsWith('scene-9-3-')
                  ? 'Испорченный бланк телеграммы поверх раскрытого дневника'
                  : 'Раскрытый дневник Лин Сюаня в лапах Лин Вэя'
                : isLaptop
                  ? 'Экран ноутбука Лин Вэя с отзывами городских фотоателье'
                  : isDesk
                    ? 'Стол со свёртком в доме Лин Вэя'
                    : 'Гостиная дома Лин Вэя';

  return (
    <GameStage
      mode={currentStep.mode}
      epoch={epoch}
      backgroundKey={backgroundKey}
      backgroundSrc={backgroundSrc}
      backgroundAlt={backgroundAlt}
      backgroundNode={backgroundNode}
      overlays={overlays}
      hotspots={hotspots}
      sprites={currentStep.sprites}
      speaker={activeSpeaker}
      italic={activeItalic}
      hideDialogue={activeHideDialogue}
      textSide={isCouchIntroStep ? 'left' : 'right'}
      text={activeText}
      sceneActions={sceneActions}
      advanceLabel={advanceLabel}
      onAdvance={handleAdvance}
      logEntries={logEntries}
      watchNode={activeTimeHud ? <GameWatchWidget watch={activeTimeHud} /> : undefined}
      topLeftSlot={sandboxSlot}
      stageOverlaySlot={stageOverlaySlot}
      preloaderOverlay={!actReady ? <GameActPreloader actId={1} onReady={handleActReady} /> : undefined}
    />
  );
}
