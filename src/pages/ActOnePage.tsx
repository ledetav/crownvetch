/**
 * Временная страница прототипа Акта I по маршруту /act-1.
 * Демонстрирует единую масштабируемую 16:9 игровую рамку (GameStage),
 * SVG-виджет электронных часов (GameWatchWidget), переключение между режимами
 * текстового квеста (колонка справа поверх тёмного градиента) и визуальной новеллы
 * (удлинённая нижняя плашка мыслей/диалогов), хотспоты, фильтр эпохи 1859 и системные окна.
 */
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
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
import { resolveAssetUrl } from '../utils/assetUrl';
import '../styles/gameStage.css';

/** Временный 16:9 фон гостиной для прототипа Акта I */
const ACT_ONE_LIVING_ROOM_BG = '/assets/aistudio/image_37e269d6.png';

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

/** Набор демонстрационных состояний HUD-плашки времени для Акта III */
const WATCH_PRESETS: WatchPreset[] = [
  {
    id: 'act3-normal',
    label: '17:45 Норма',
    state: { time: '17:45', date: '1859.11.24', countdown: '12:00', mode: 'normal' },
  },
  {
    id: 'act3-flash',
    label: '17:45 Вспышка',
    state: { time: '17:45', date: '1859.11.24', countdown: '12:00', mode: 'flash' },
  },
  {
    id: 'act3-glitch',
    label: '17:45 Глитч',
    state: { time: '17:45', date: '1859.11.24', countdown: '12:00', mode: 'glitch' },
  },
  {
    id: 'act3-error',
    label: '--:-- Сбой',
    state: { time: '--:--', date: '----.--.--', countdown: '--:--', mode: 'error' },
  },
];

/** Описание шага сценария прототипа Акта I */
interface PrototypeStep {
  /** Идентификатор шага */
  id: PrototypeStepId;
  /** Режим сцены (текстовый блок справа или визуальная новелла) */
  mode: GameSceneMode;
  /** Имя говорящего (пусто для повествования / мыслей без имени) */
  speaker?: string;
  /** Текст реплики или текстового блока */
  text: string;
  /** Время на часах по умолчанию для этого шага */
  defaultWatch: GameWatchState;
  /** Спрайты персонажей на слое z-index: 30 */
  sprites: GameSpriteItem[];
}

/** Шаги прототипа, собранные строго по сценарию Акта I из tzBlogActs.json */
const PROTOTYPE_STEPS: Record<PrototypeStepId, PrototypeStep> = {
  'scene-1': {
    id: 'scene-1',
    mode: 'text_quest',
    text: 'Ноябрьский вечер. За окном с самого заката зарядил промозглый осенний ливень — тяжёлые капли монотонно барабанили по стеклу и старой черепице над головой. Вязель сидел на диване, подвернув под себя ногу, и уже четвёртый день подряд безвылазно закапывался в курсовую по звёздной эволюции. Единственной компанией за эти дни оставался сурок, сонно сопящий в своём домике в прохладном углу.',
    defaultWatch: { time: '22:40', mode: 'normal' },
    sprites: [],
  },
  'scene-2': {
    id: 'scene-2',
    mode: 'text_quest',
    text: 'Пальцы снова замерли над клавиатурой — оставалось докрутить последний кусок расчётов. Но вдруг прямо на кончик носа сорвалась ледяная капля. Вязель моргнул, скосил глаза к переносице и медленно задрал морду к деревянному потолку. Сверху, из тёмного стыка досок, набухала следующая. Протечка.',
    defaultWatch: { time: '22:40', mode: 'normal' },
    sprites: [],
  },
  'scene-3': {
    id: 'scene-3',
    mode: 'visual_novel',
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
  },
  'scene-3-1': {
    id: 'scene-3-1',
    mode: 'visual_novel',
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
  },
  'scene-4': {
    id: 'scene-4',
    mode: 'visual_novel',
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
  },
};

/**
 * Определяет начальный шаг прототипа по параметру URL `?scene=` (по умолчанию — Сцена 1).
 * @param sceneParam Значение query-параметра scene.
 * @returns Валидный идентификатор шага прототипа.
 */
function resolveInitialStep(sceneParam: string | null): PrototypeStepId {
  if (sceneParam === '2' || sceneParam === 'scene-2') {
    return 'scene-2';
  }
  if (sceneParam === '3' || sceneParam === 'scene-3') {
    return 'scene-3';
  }
  if (sceneParam === '4' || sceneParam === 'scene-4') {
    return 'scene-4';
  }
  return 'scene-1';
}

/**
 * Рендерит интерактивный прототип игровой рамки 16:9 и SVG-часов на маршруте /act-1.
 * @returns JSX-разметка страницы прототипа Акта I.
 */
export function ActOnePage() {
  const [searchParams] = useSearchParams();
  const initialStepId = resolveInitialStep(searchParams.get('scene'));
  const [stepId, setStepId] = useState<PrototypeStepId>(initialStepId);
  const [watchOverride, setWatchOverride] = useState<WatchPreset | null>(null);
  const [epoch, setEpoch] = useState<GameEpochMode>('2026');
  const [sandboxOpen, setSandboxOpen] = useState(false);
  const [hotspotMessage, setHotspotMessage] = useState<string | null>(null);
  const [checkedMarmot, setCheckedMarmot] = useState(false);
  const [logEntries, setLogEntries] = useState<GameLogEntry[]>(() => [
    {
      id: `init-${initialStepId}`,
      speaker: PROTOTYPE_STEPS[initialStepId].speaker,
      text: PROTOTYPE_STEPS[initialStepId].text,
      time: PROTOTYPE_STEPS[initialStepId].defaultWatch.time,
    },
  ]);

  const currentStep = PROTOTYPE_STEPS[stepId];
  // В Акте I плашка времени скрыта по умолчанию; в стенде можно включить превью HUD для Акта III
  const activeTimeHud: GameWatchState | null = watchOverride ? watchOverride.state : null;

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
            <p className="act-sandbox-group__title">Плашка времени (Акт III · z-70)</p>
            <div className="act-sandbox-row">
              <button
                type="button"
                className={`act-sandbox-btn ${watchOverride === null ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => setWatchOverride(null)}
              >
                Скрыта (Акт I)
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
