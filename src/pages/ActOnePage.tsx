/**
 * Временная страница прототипа Акта I по маршруту /act-1.
 * Демонстрирует единую масштабируемую 16:9 игровую рамку (GameStage),
 * SVG-виджет электронных часов (GameWatchWidget), переключение между режимами
 * текстового квеста и визуальной новеллы, работу хотспотов, выборов,
 * фильтра эпохи 1859 и системных окон (Лог и Меню).
 */
import { useState } from 'react';
import { ActOneBackdrop } from '../components/game/ActOneBackdrop';
import { GameStage } from '../components/game/GameStage';
import { GameWatchWidget } from '../components/game/GameWatchWidget';
import type {
  GameChoice,
  GameEpochMode,
  GameHotspot,
  GameLogEntry,
  GameSceneMode,
  GameSpriteItem,
  GameWatchState,
} from '../types/game';
import '../styles/gameStage.css';

/** Идентификатор шага интерактивного прототипа Акта I */
type PrototypeStepId = 'scene-1' | 'scene-2' | 'scene-3' | 'scene-3-1' | 'scene-4';

/** Пресет отображения SVG-часов в сворачиваемой панели стенда */
interface WatchPreset {
  /** Уникальный ключ пресета */
  id: string;
  /** Короткая подпись кнопки */
  label: string;
  /** Состояние дисплея часов */
  state: GameWatchState;
}

/** Набор демонстрационных состояний часов из ТЗ (Акты I–III) */
const WATCH_PRESETS: WatchPreset[] = [
  {
    id: 'act1-evening',
    label: '22:40',
    state: { time: '22:40', mode: 'normal' },
  },
  {
    id: 'act1-midnight',
    label: '00:15',
    state: { time: '00:15', mode: 'normal' },
  },
  {
    id: 'act2-flash',
    label: '17:45 Вспышка',
    state: { time: '17:45', date: '1859.11.24', countdown: '12:00', mode: 'flash' },
  },
  {
    id: 'act3-glitch',
    label: '17:45 Глитч',
    state: { time: '17:45', date: '1859.11.24', countdown: '12:00', mode: 'glitch' },
  },
  {
    id: 'watch-error',
    label: '--:-- Сбой',
    state: { time: '--:--', date: '----.--.--', countdown: '--:--', mode: 'error' },
  },
];

/** Описание шага сценария прототипа Акта I */
interface PrototypeStep {
  /** Идентификатор шага */
  id: PrototypeStepId;
  /** Режим сцены (текстовый квест или визуальная новелла) */
  mode: GameSceneMode;
  /** Метка сцены */
  sceneLabel: string;
  /** Имя говорящего (пусто для повествования / мыслей без имени) */
  speaker?: string;
  /** Текст реплики или текстового блока */
  text: string;
  /** Время на часах по умолчанию для этого шага */
  defaultWatch: GameWatchState;
  /** Спрайты персонажей на слое z-index: 30 */
  sprites: GameSpriteItem[];
  /** Показывать ли лужу на полу гостиной */
  showPuddle: boolean;
}

/** Шаги прототипа, собранные строго по сценарию Акта I из tzBlogActs.json */
const PROTOTYPE_STEPS: Record<PrototypeStepId, PrototypeStep> = {
  'scene-1': {
    id: 'scene-1',
    mode: 'text_quest',
    sceneLabel: 'Акт I · Сцена 1',
    text: 'Ноябрьский вечер. За окном с самого заката зарядил промозглый осенний ливень — тяжёлые капли монотонно барабанили по стеклу и старой черепице над головой. Вязель сидел на диване, подвернув под себя ногу, и уже четвёртый день подряд безвылазно закапывался в курсовую по звёздной эволюции. Единственной компанией за эти дни оставался сурок, сонно сопящий в своём домике в прохладном углу.',
    defaultWatch: { time: '22:40', mode: 'normal' },
    sprites: [],
    showPuddle: false,
  },
  'scene-2': {
    id: 'scene-2',
    mode: 'text_quest',
    sceneLabel: 'Акт I · Сцена 2',
    text: 'Пальцы снова замерли над клавиатурой — оставалось докрутить последний кусок расчётов. Но вдруг прямо на кончик носа сорвалась ледяная капля. Вязель моргнул, скосил глаза к переносице и медленно задрал морду к деревянному потолку. Сверху, из тёмного стыка досок, набухала следующая. Протечка.',
    defaultWatch: { time: '22:40', mode: 'normal' },
    sprites: [],
    showPuddle: false,
  },
  'scene-3': {
    id: 'scene-3',
    mode: 'visual_novel',
    sceneLabel: 'Акт I · Сцена 3',
    speaker: 'Вязель',
    text: '«Ну вот, только этого не хватало… Совсем черепица на крыше исхудала. Время уже позднее, на крышу в такой ливень точно не полезешь. Сначала нужно лужу вытереть, пока половицы не промокли насквозь».',
    defaultWatch: { time: '22:42', mode: 'normal' },
    sprites: [
      {
        id: 'vyazel-sigh',
        name: 'Вязель',
        moodLabel: 'вздыхает · слой спрайта',
        position: 'center',
        active: true,
      },
    ],
    showPuddle: true,
  },
  'scene-3-1': {
    id: 'scene-3-1',
    mode: 'visual_novel',
    sceneLabel: 'Акт I · Сцена 3.1',
    speaker: 'Вязель',
    text: '«Хоть сюда не накапало… Совсем сонный стал, готовится к ноябрьской спячке — зарылся в сено и свои флисовые лоскутки без задних лап. Везёт же кому-то — ни тебе курсовой, ни дырявой крыши».',
    defaultWatch: { time: '22:43', mode: 'normal' },
    sprites: [
      {
        id: 'vyazel-smile',
        name: 'Вязель',
        moodLabel: 'тёплая усмешка · слой спрайта',
        position: 'center',
        active: true,
      },
    ],
    showPuddle: true,
  },
  'scene-4': {
    id: 'scene-4',
    mode: 'visual_novel',
    sceneLabel: 'Акт I · Сцена 4',
    speaker: 'Вязель',
    text: '«Пол сухой — уже легче. Теперь нужно подставить ведро на чердаке, а лампочка там давно перегорела. Где-то здесь лежали ведро и фонарик…»',
    defaultWatch: { time: '22:45', mode: 'normal' },
    sprites: [
      {
        id: 'vyazel-search',
        name: 'Вязель',
        moodLabel: 'осматривает гостиную',
        position: 'left',
        active: true,
      },
    ],
    showPuddle: false,
  },
};

/**
 * Рендерит интерактивный прототип игровой рамки 16:9 и SVG-часов на маршруте /act-1.
 * @returns JSX-разметка страницы прототипа Акта I.
 */
export function ActOnePage() {
  const [stepId, setStepId] = useState<PrototypeStepId>('scene-1');
  const [watchOverride, setWatchOverride] = useState<WatchPreset | null>(null);
  const [epoch, setEpoch] = useState<GameEpochMode>('2026');
  const [sandboxOpen, setSandboxOpen] = useState(false);
  const [hotspotMessage, setHotspotMessage] = useState<string | null>(null);
  const [checkedMarmot, setCheckedMarmot] = useState(false);
  const [logEntries, setLogEntries] = useState<GameLogEntry[]>([
    {
      id: 'init-scene-1',
      text: PROTOTYPE_STEPS['scene-1'].text,
      time: PROTOTYPE_STEPS['scene-1'].defaultWatch.time,
    },
  ]);

  const currentStep = PROTOTYPE_STEPS[stepId];
  const activeWatch: GameWatchState = watchOverride ? watchOverride.state : currentStep.defaultWatch;

  /**
   * Переходит к указанному шагу прототипа и фиксирует новую реплику в журнале «Лог».
   * @param nextId Идентификатор целевой сцены прототипа.
   */
  const goToStep = (nextId: PrototypeStepId) => {
    const nextStep = PROTOTYPE_STEPS[nextId];
    setStepId(nextId);
    setHotspotMessage(null);
    setLogEntries((prev) => [
      ...prev,
      {
        id: `${nextId}-${prev.length + 1}`,
        speaker: nextStep.speaker,
        text: nextStep.text,
        time: watchOverride ? watchOverride.state.time : nextStep.defaultWatch.time,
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

  // Демо-хотспоты в Сцене 4 (слой z-index: 20) для проверки подсветки и кликов по предметам
  const hotspots: GameHotspot[] =
    stepId === 'scene-4'
      ? [
          {
            id: 'hotspot-bucket',
            label: 'Взять ведро',
            x: 73,
            y: 44,
            width: 11,
            height: 16,
            onClick: () =>
              setHotspotMessage(
                '«Ведро на месте — старое, жестяное, но воду удержит». (Хотспот слоя z-20 сработал.)',
              ),
          },
          {
            id: 'hotspot-flashlight',
            label: 'Взять фонарик',
            x: 44,
            y: 48,
            width: 12,
            height: 11,
            onClick: () =>
              setHotspotMessage(
                '«Фонарик ещё светит — на чердак без него лучше не соваться». (Хотспот слоя z-20 сработал.)',
              ),
          },
        ]
      : [];

  // Обработчик линейного перехода вперёд (кнопка «Далее» и физические клавиши Space / KeyE)
  const handleAdvance =
    stepId === 'scene-1'
      ? () => goToStep('scene-2')
      : stepId === 'scene-2'
        ? () => goToStep('scene-3')
        : stepId === 'scene-3-1'
          ? () => goToStep('scene-3')
          : stepId === 'scene-4'
            ? () => {
                setCheckedMarmot(false);
                goToStep('scene-1');
              }
            : undefined;

  const advanceLabel =
    stepId === 'scene-3-1'
      ? 'Вернуться к выбору'
      : stepId === 'scene-4'
        ? 'Сначала (Сцена 1)'
        : 'Далее';

  // Сворачиваемый стенд для быстрой проверки режимов рамки, часов и фильтра 1859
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
            <p className="act-sandbox-group__title">Режим сцены (16:9)</p>
            <div className="act-sandbox-row">
              <button
                type="button"
                className={`act-sandbox-btn ${stepId === 'scene-1' ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => goToStep('scene-1')}
              >
                Сц. 1 · Текст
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
            <p className="act-sandbox-group__title">SVG-часы (z-70)</p>
            <div className="act-sandbox-row">
              <button
                type="button"
                className={`act-sandbox-btn ${watchOverride === null ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => setWatchOverride(null)}
              >
                По сцене
              </button>
              {WATCH_PRESETS.map((preset) => (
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
      sceneLabel={currentStep.sceneLabel}
      backgroundNode={
        <ActOneBackdrop mode={currentStep.mode} showPuddle={currentStep.showPuddle} />
      }
      hotspots={hotspots}
      sprites={currentStep.sprites}
      speaker={currentStep.speaker}
      text={hotspotMessage ?? currentStep.text}
      choices={choices}
      advanceLabel={advanceLabel}
      onAdvance={handleAdvance}
      logEntries={logEntries}
      watchNode={<GameWatchWidget watch={activeWatch} />}
      topLeftSlot={sandboxSlot}
    />
  );
}
