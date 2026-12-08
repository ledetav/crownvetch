/**
 * Временная страница прототипа Акта I по маршруту /act-1.
 * Последовательно ведёт игрока через начало Акта I:
 * - полноэкранный тёмный пролог («Осень. Сезон-перемычка…»);
 * - три текстовых блока справа поверх тёмного градиента над фоном гостиной;
 * - сцены визуальной новеллы (выборы и хотспоты гостиной).
 * Также предоставляет сворачиваемую панель «Стенд · Акт I» для быстрого
 * переключения шагов, фильтра эпохи 1859 и превью HUD-плашки времени Акта III.
 */
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { GameStage } from '../components/game/GameStage';
import { GameWatchWidget } from '../components/game/GameWatchWidget';
import {
  ACT_ONE_LIVING_ROOM_BG,
  ACT_ONE_STEPS,
  ACT_THREE_TIME_PRESETS,
  resolveInitialActOneStep,
  type ActOneStepId,
  type ActThreeTimePreset,
} from '../data/actOneScript';
import type {
  GameChoice,
  GameEpochMode,
  GameHotspot,
  GameLogEntry,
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
  const [logEntries, setLogEntries] = useState<GameLogEntry[]>(() => [
    {
      id: `init-${initialStepId}`,
      mode: ACT_ONE_STEPS[initialStepId].mode,
      speaker: ACT_ONE_STEPS[initialStepId].speaker,
      text: ACT_ONE_STEPS[initialStepId].text,
      time: ACT_ONE_STEPS[initialStepId].logTime,
    },
  ]);

  const currentStep = ACT_ONE_STEPS[stepId];
  // В Акте I плашка времени скрыта по умолчанию; в стенде можно включить превью HUD для Акта III
  const activeTimeHud: GameWatchState | null = watchOverride ? watchOverride.state : null;

  /**
   * Переходит к указанному шагу прототипа и фиксирует новую реплику в журнале «Лог».
   * @param nextId Идентификатор целевого шага сценария.
   */
  const goToStep = (nextId: ActOneStepId) => {
    const nextStep = ACT_ONE_STEPS[nextId];
    setStepId(nextId);
    setHotspotMessage(null);
    setLogEntries((prev) => [
      ...prev,
      {
        id: `${nextId}-${prev.length + 1}`,
        mode: nextStep.mode,
        speaker: nextStep.speaker,
        text: nextStep.text,
        time: watchOverride ? watchOverride.state.time : nextStep.logTime,
      },
    ]);
  };

  // Формируем кнопки выбора для Сцены 3 (опциональная проверка сурка + обязательная уборка лужи)
  const choices: GameChoice[] =
    stepId === 'scene-3'
      ? [
          ...(checkedMarmot
            ? []
            : [
                {
                  id: 'check-marmot',
                  label: 'Проверить домик сурка',
                  hint: 'опционально',
                  onSelect: () => {
                    setCheckedMarmot(true);
                    goToStep('scene-3-1');
                  },
                },
              ]),
          {
            id: 'wipe-floor',
            label: 'Протереть пол',
            hint: 'далее',
            onSelect: () => goToStep('scene-4'),
          },
        ]
      : [];

  // Демо-хотспоты в Сцене 4 (слой z-index: 20), совмещённые с ведром и фонариком на фоне гостиной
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
                '«Ведро на месте — старое, жестяное, но воду удержит». (Хотспот слоя z-20 сработал.)',
              ),
          },
          {
            id: 'hotspot-flashlight',
            label: 'Взять фонарик',
            x: 87.5,
            y: 46.5,
            width: 6.5,
            height: 6,
            onClick: () =>
              setHotspotMessage(
                '«Фонарик ещё светит — на чердак без него лучше не соваться». (Хотспот слоя z-20 сработал.)',
              ),
          },
        ]
      : [];

  // Последовательная цепочка переходов по нажатию Пробела / клику / стрелке
  const handleAdvance =
    stepId === 'intro'
      ? () => goToStep('block-1')
      : stepId === 'block-1'
        ? () => goToStep('block-2')
        : stepId === 'block-2'
          ? () => goToStep('block-3')
          : stepId === 'block-3'
            ? () => goToStep('scene-3')
            : stepId === 'scene-3-1'
              ? () => goToStep('scene-3')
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
                className={`act-sandbox-btn ${stepId === 'scene-3' ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => goToStep('scene-3')}
              >
                Сц. 3 · Новелла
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
      backgroundSrc={resolveAssetUrl(ACT_ONE_LIVING_ROOM_BG)}
      backgroundAlt="Гостиная дома Вязеля"
      hotspots={hotspots}
      sprites={currentStep.sprites}
      speaker={currentStep.speaker}
      text={hotspotMessage ?? currentStep.text}
      choices={choices}
      advanceLabel={advanceLabel}
      onAdvance={handleAdvance}
      logEntries={logEntries}
      watchNode={activeTimeHud ? <GameWatchWidget watch={activeTimeHud} /> : undefined}
      topLeftSlot={sandboxSlot}
    />
  );
}
