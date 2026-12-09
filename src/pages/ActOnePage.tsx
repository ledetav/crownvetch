/**
 * Временная страница прототипа Акта I по маршруту /act-1.
 * Последовательно ведёт игрока через начало Акта I:
 * - полноэкранный тёмный пролог («Осень. Сезон-перемычка…»);
 * - три текстовых блока справа поверх тёмного градиента;
 * - Сцену 3 в гостиной дома Вязеля (новый фон + PNG-оверлеи лужи, фонарика и ведра),
 *   полный сценарий реплик/мыслей с переключением спрайтов и два позиционируемых
 *   действия поверх сцены (под клеткой с сурком → 3.1 и над столом → 4).
 * Также предоставляет сворачиваемую панель «Стенд · Акт I» для быстрого
 * переключения шагов, фильтра эпохи 1859 и превью HUD-плашки времени Акта III.
 */
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { GameStage } from '../components/game/GameStage';
import { GameWatchWidget } from '../components/game/GameWatchWidget';
import {
  ACT_ONE_INTRO_BG,
  ACT_ONE_LIVING_ROOM_BG,
  ACT_ONE_LIVING_ROOM_OVERLAYS,
  ACT_ONE_STEPS,
  ACT_THREE_TIME_PRESETS,
  isLivingRoomSceneStep,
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
  const [hotspotMessage, setHotspotMessage] = useState<string | null>(null);
  const [checkedMarmot, setCheckedMarmot] = useState(false);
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

  // Предзагружаем фон гостиной Сцены 3 и все 3 PNG-оверлея, чтобы переход после Блока 3 был мгновенным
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
  const isScene3Sequence = stepId.startsWith('scene-3-') && stepId !== 'scene-3-actions' && stepId !== 'scene-3-1';

  // В Акте I плашка времени скрыта по умолчанию; в стенде можно включить превью HUD для Акта III
  const activeTimeHud: GameWatchState | null = watchOverride ? watchOverride.state : null;

  /**
   * Переходит к указанному шагу прототипа и фиксирует новую непустую реплику в журнале «Лог».
   * @param nextId Идентификатор целевого шага сценария.
   */
  const goToStep = (nextId: ActOneStepId) => {
    const nextStep = ACT_ONE_STEPS[nextId];
    setStepId(nextId);
    setHotspotMessage(null);

    if (!nextStep.text.trim()) {
      return;
    }

    setLogEntries((prev) => [
      ...prev,
      {
        id: `${nextId}-${prev.length + 1}`,
        mode: nextStep.mode,
        speaker: nextStep.speaker,
        italic: nextStep.italic,
        text: nextStep.text,
      },
    ]);
  };

  // После Блока 3 ставим новый фон гостиной, а поверх него — PNG-оверлеи лужи, фонарика и ведра
  const backgroundSrc = resolveAssetUrl(isLivingRoom ? ACT_ONE_LIVING_ROOM_BG : ACT_ONE_INTRO_BG);
  const overlays: GameOverlayLayer[] = isLivingRoom
    ? [
        {
          id: 'overlay-puddle',
          src: resolveAssetUrl(ACT_ONE_LIVING_ROOM_OVERLAYS.puddle),
          alt: 'Лужа на полу гостиной',
          // В Сцене 4 пол уже вытерт, поэтому оверлей лужи скрывается
          visible: stepId !== 'scene-4',
        },
        {
          id: 'overlay-flashlight',
          src: resolveAssetUrl(ACT_ONE_LIVING_ROOM_OVERLAYS.flashlight),
          alt: 'Фонарик на полке справа',
          visible: true,
        },
        {
          id: 'overlay-bucket',
          src: resolveAssetUrl(ACT_ONE_LIVING_ROOM_OVERLAYS.bucket),
          alt: 'Ведро за клеткой сурка',
          visible: true,
        },
      ]
    : [];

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
                    goToStep('scene-3-1');
                  },
                },
              ]),
          {
            id: 'action-wipe-puddle',
            label: 'Вытереть лужу',
            x: 49,
            y: 64,
            onSelect: () => goToStep('scene-4'),
          },
        ]
      : [];

  // Демо-хотспоты в Сцене 4 (слой z-index: 20), совмещённые с оверлеями ведра и фонарика
  const hotspots: GameHotspot[] =
    stepId === 'scene-4'
      ? [
          {
            id: 'hotspot-bucket',
            label: 'Взять ведро',
            x: 15.5,
            y: 35.5,
            width: 8.5,
            height: 15,
            onClick: () =>
              setHotspotMessage(
                'Ведро на месте — старое, жестяное, но воду удержит. (Хотспот слоя z-20 сработал.)',
              ),
          },
          {
            id: 'hotspot-flashlight',
            label: 'Взять фонарик',
            x: 87.8,
            y: 47.4,
            width: 6,
            height: 5.4,
            onClick: () =>
              setHotspotMessage(
                'Фонарик ещё светит — на чердак без него лучше не соваться. (Хотспот слоя z-20 сработал.)',
              ),
          },
        ]
      : [];

  // Последовательная цепочка переходов по нажатию Пробела / клику / стрелке
  const handleAdvance = currentStep.nextStepId
    ? () => goToStep(currentStep.nextStepId!)
    : stepId === 'scene-4'
      ? () => {
          setCheckedMarmot(false);
          goToStep('intro');
        }
      : undefined;

  const advanceLabel =
    stepId === 'scene-3-1'
      ? 'Вернуться к выбору'
      : stepId === 'scene-4'
        ? 'Сначала'
        : 'Далее';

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
                onClick={() => goToStep('intro')}
              >
                Пролог (экран)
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
                  setCheckedMarmot(false);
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
                  setCheckedMarmot(false);
                  goToStep('scene-3-actions');
                }}
              >
                Сц. 3 · Действия
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${stepId === 'scene-3-1' ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => goToStep('scene-3-1')}
              >
                Сц. 3.1 · Сурок
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${stepId === 'scene-4' ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => goToStep('scene-4')}
              >
                Сц. 4 · Хотспоты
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
      backgroundAlt="Гостиная дома Вязеля"
      overlays={overlays}
      hotspots={hotspots}
      sprites={currentStep.sprites}
      speaker={currentStep.speaker}
      italic={currentStep.italic}
      hideDialogue={currentStep.hideDialogue}
      text={hotspotMessage ?? currentStep.text}
      sceneActions={sceneActions}
      advanceLabel={advanceLabel}
      onAdvance={handleAdvance}
      logEntries={logEntries}
      watchNode={activeTimeHud ? <GameWatchWidget watch={activeTimeHud} /> : undefined}
      topLeftSlot={sandboxSlot}
    />
  );
}
