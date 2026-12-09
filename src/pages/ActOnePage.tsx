/**
 * Временная страница прототипа Акта I по маршруту /act-1.
 * Последовательно ведёт игрока через Акт I:
 * - полноэкранный тёмный пролог («Осень. Сезон-перемычка…»);
 * - три текстовых блока справа поверх тёмного градиента;
 * - Сцену 3 в гостиной (фон + PNG-оверлеи лужи, фонарика и ведра) и два действия поверх сцены;
 * - Сцену 3.1 (проверка домика сурка с возвратом к оставшемуся действию);
 * - Сцену 4 (уборка лужи, монолог, подсветка ведра и фонарика, интерактивный подбор в любом порядке);
 * - автоматический переход к Сцене 5 (чердачная лестница) после взятия обоих предметов.
 * Также предоставляет сворачиваемую панель «Стенд · Акт I» для быстрой проверки сцен,
 * фильтра эпохи 1859 и превью HUD-плашки времени Акта III.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ActOneAtticStairsBackdrop } from '../components/game/ActOneAtticStairsBackdrop';
import { GameStage } from '../components/game/GameStage';
import { GameWatchWidget } from '../components/game/GameWatchWidget';
import {
  ACT_ONE_INTRO_BG,
  ACT_ONE_LIVING_ROOM_BG,
  ACT_ONE_LIVING_ROOM_OVERLAYS,
  ACT_ONE_PICKUP_TEXTS,
  ACT_ONE_STEPS,
  ACT_THREE_TIME_PRESETS,
  isLivingRoomSceneStep,
  isPuddleWipedStep,
  resolveInitialActOneStep,
  type ActOneStepId,
  type ActThreeTimePreset,
} from '../data/actOneScript';
import type {
  GameEpochMode,
  GameHotspot,
  GameLogEntry,
  GameOverlayLayer,
  GameSceneAction,
  GameWatchState,
} from '../types/game';
import { resolveAssetUrl } from '../utils/assetUrl';
import '../styles/gameStage.css';

/**
 * Рендерит интерактивный прототип Акта I на маршруте /act-1.
 * @returns JSX-разметка страницы прототипа Акта I.
 */
export function ActOnePage() {
  const [searchParams] = useSearchParams();
  const initialStepId = resolveInitialActOneStep(searchParams.get('scene'));
  const [stepId, setStepId] = useState<ActOneStepId>(initialStepId);
  const [watchOverride, setWatchOverride] = useState<ActThreeTimePreset | null>(null);
  const [epoch, setEpoch] = useState<GameEpochMode>('2026');
  const [sandboxOpen, setSandboxOpen] = useState(false);
  const [checkedMarmot, setCheckedMarmot] = useState(false);
  const [pickedBucket, setPickedBucket] = useState(false);
  const [pickedFlashlight, setPickedFlashlight] = useState(false);
  const [pickupDialogueText, setPickupDialogueText] = useState('');
  const [logEntries, setLogEntries] = useState<GameLogEntry[]>(() => {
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

  // Предзагружаем фон гостиной и все 3 PNG-оверлея, чтобы переход после Блока 3 был мгновенным и без рывков
  useEffect(() => {
    const assetsToPreload = [
      ACT_ONE_LIVING_ROOM_BG,
      ACT_ONE_LIVING_ROOM_OVERLAYS.puddle,
      ACT_ONE_LIVING_ROOM_OVERLAYS.flashlight,
      ACT_ONE_LIVING_ROOM_OVERLAYS.bucket,
    ];
    assetsToPreload.forEach((assetPath) => {
      const img = new window.Image();
      img.src = resolveAssetUrl(assetPath);
    });
  }, []);

  const currentStep = ACT_ONE_STEPS[stepId];
  const isLivingRoom = isLivingRoomSceneStep(stepId);
  const isPuddleWiped = isPuddleWipedStep(stepId);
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

  // В Акте I плашка времени скрыта по умолчанию; в стенде можно включить превью HUD для Акта III
  const activeTimeHud: GameWatchState | null = watchOverride ? watchOverride.state : null;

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

  /**
   * Переходит к указанному шагу прототипа и фиксирует новую непустую реплику в журнале «Лог».
   * @param nextId Идентификатор целевого шага сценария.
   */
  const goToStep = useCallback(
    (nextId: ActOneStepId) => {
      const nextStep = ACT_ONE_STEPS[nextId];
      setStepId(nextId);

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
    [appendLogEntry],
  );

  /** Сбрасывает интерактивные флаги гостиной (сурок, ведро, фонарик) при новом проходе */
  const resetActFlags = useCallback(() => {
    setCheckedMarmot(false);
    setPickedBucket(false);
    setPickedFlashlight(false);
    setPickupDialogueText('');
  }, []);

  /** Обрабатывает взятие ведра в Сцене 4: скрывает оверлей и показывает нужный вариант текста */
  const handlePickBucket = useCallback(() => {
    const isSecondItem = pickedFlashlight;
    const text = isSecondItem
      ? ACT_ONE_PICKUP_TEXTS.bucket.second
      : ACT_ONE_PICKUP_TEXTS.bucket.first;

    setPickedBucket(true);
    setPickupDialogueText(text);
    setStepId('scene-4-pickup-dialogue');
    appendLogEntry({
      mode: 'visual_novel',
      text,
    });
  }, [pickedFlashlight, appendLogEntry]);

  /** Обрабатывает взятие фонарика в Сцене 4: скрывает оверлей и показывает нужный вариант текста */
  const handlePickFlashlight = useCallback(() => {
    const isSecondItem = pickedBucket;
    const text = isSecondItem
      ? ACT_ONE_PICKUP_TEXTS.flashlight.second
      : ACT_ONE_PICKUP_TEXTS.flashlight.first;

    setPickedFlashlight(true);
    setPickupDialogueText(text);
    setStepId('scene-4-pickup-dialogue');
    appendLogEntry({
      mode: 'visual_novel',
      text,
    });
  }, [pickedBucket, appendLogEntry]);

  // Фон: гостиная для Сцен 3–4, SVG-заготовка лестницы для Сцены 5, временный арт для блоков 1–3
  const backgroundSrc =
    stepId === 'scene-5'
      ? undefined
      : resolveAssetUrl(isLivingRoom ? ACT_ONE_LIVING_ROOM_BG : ACT_ONE_INTRO_BG);

  // Мемоизируем массив PNG-оверлеев, чтобы ссылка оставалась стабильной во время диалогов и не вызывала перерисовок
  const overlays = useMemo<GameOverlayLayer[]>(() => {
    if (!isLivingRoom) {
      return [];
    }

    return [
      {
        id: 'overlay-puddle',
        src: resolveAssetUrl(ACT_ONE_LIVING_ROOM_OVERLAYS.puddle),
        alt: 'Лужа на полу гостиной',
        visible: !isPuddleWiped,
      },
      {
        id: 'overlay-flashlight',
        src: resolveAssetUrl(ACT_ONE_LIVING_ROOM_OVERLAYS.flashlight),
        alt: 'Фонарик на полке справа',
        visible: !pickedFlashlight,
        highlighted: isPickupPhase && !pickedFlashlight,
      },
      {
        id: 'overlay-bucket',
        src: resolveAssetUrl(ACT_ONE_LIVING_ROOM_OVERLAYS.bucket),
        alt: 'Ведро за клеткой сурка',
        visible: !pickedBucket,
        highlighted: isPickupPhase && !pickedBucket,
      },
    ];
  }, [isLivingRoom, isPuddleWiped, pickedFlashlight, pickedBucket, isPickupPhase]);

  // Два действия поверх гостиной при скрытом диалоговом окне: под клеткой с сурком (→ 3.1) и над столом (→ 4)
  const sceneActions: GameSceneAction[] =
    stepId === 'scene-3-actions'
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
                    goToStep('scene-3-1-01');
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
              goToStep('scene-4-01');
            },
          },
        ]
      : [];

  // Кликабельные зоны ведра и фонарика (активны только во время интерактивного сбора предметов Сцены 4)
  const hotspots = useMemo<GameHotspot[]>(() => {
    if (!isPickupPhase) {
      return [];
    }

    const activeHotspots: GameHotspot[] = [];
    if (!pickedBucket) {
      activeHotspots.push({
        id: 'hotspot-bucket',
        label: 'Взять ведро',
        x: 15.2,
        y: 35.2,
        width: 9.2,
        height: 15.6,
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
        onClick: handlePickFlashlight,
      });
    }
    return activeHotspots;
  }, [isPickupPhase, pickedBucket, pickedFlashlight, handlePickBucket, handlePickFlashlight]);

  // Последовательная цепочка переходов по нажатию Пробела / клику / стрелке
  const handleAdvance = useMemo(() => {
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

    if (currentStep.nextStepId) {
      const nextId = currentStep.nextStepId;
      return () => goToStep(nextId);
    }

    if (stepId === 'scene-5') {
      return () => {
        resetActFlags();
        goToStep('intro');
      };
    }

    return undefined;
  }, [stepId, currentStep.nextStepId, pickedBucket, pickedFlashlight, goToStep, resetActFlags]);

  const advanceLabel =
    stepId === 'scene-3-1-07'
      ? 'Вернуться к выбору'
      : stepId === 'scene-4-pickup-dialogue' && pickedBucket && pickedFlashlight
        ? 'На чердак'
        : stepId === 'scene-5'
          ? 'Сначала'
          : 'Далее';

  const activeText = stepId === 'scene-4-pickup-dialogue' ? pickupDialogueText : currentStep.text;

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
                Сц. 3 · Старт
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
                Сц. 3 · Действия
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${isScene31Sequence ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => {
                  setCheckedMarmot(true);
                  goToStep('scene-3-1-01');
                }}
              >
                Сц. 3.1 · Сурок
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
                Сц. 4 · Старт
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
                Сц. 4 · Предметы
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${stepId === 'scene-5' ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => goToStep('scene-5')}
              >
                Сц. 5 · Лестница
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

  return (
    <GameStage
      mode={currentStep.mode}
      epoch={epoch}
      backgroundSrc={backgroundSrc}
      backgroundAlt={stepId === 'scene-5' ? 'Чердачная лестница' : 'Гостиная дома Лин Вэя'}
      backgroundNode={stepId === 'scene-5' ? <ActOneAtticStairsBackdrop /> : undefined}
      overlays={overlays}
      hotspots={hotspots}
      sprites={currentStep.sprites}
      speaker={currentStep.speaker}
      italic={currentStep.italic}
      hideDialogue={currentStep.hideDialogue}
      text={activeText}
      sceneActions={sceneActions}
      advanceLabel={advanceLabel}
      onAdvance={handleAdvance}
      logEntries={logEntries}
      watchNode={activeTimeHud ? <GameWatchWidget watch={activeTimeHud} /> : undefined}
      topLeftSlot={sandboxSlot}
    />
  );
}
