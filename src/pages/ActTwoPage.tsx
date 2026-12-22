/**
 * Страница прототипа Акта II по маршруту /act-2.
 * Последовательно ведёт игрока через начало Акта II:
 * - Пролог («Ярким контрастом минувшему шторму…») по центру тёмного экрана;
 * - Блок 1 («Как только первый утренний луч…») сбоку поверх утренней спальни;
 * - Сцену 2 в утренней гостиной (фон гостиной + оверлей утреннего солнечного света,
 *   спрайты расстроенного, обычного и усмехающегося Лин Вэя) и финальное действие
 *   «Выпить кофе и отправиться в путь» с переходом к Сцене 3.
 * Также подключает экран предзагрузки GameActPreloader, тихое автосохранение в localStorage
 * и сворачиваемую панель «Стенд · Акт II» (аналогичную стенду Акта I) для тестов сцен.
 */
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ActTwoBedroomMorningBackdrop } from '../components/game/ActTwoBedroomMorningBackdrop';
import { ActTwoPhotoStudioBackdrop } from '../components/game/ActTwoPhotoStudioBackdrop';
import { ActTwoStreetMorningBackdrop } from '../components/game/ActTwoStreetMorningBackdrop';
import { GameActPreloader } from '../components/game/GameActPreloader';
import { GameStage } from '../components/game/GameStage';
import { GameWatchWidget } from '../components/game/GameWatchWidget';
import { ACT_THREE_TIME_PRESETS, type ActThreeTimePreset } from '../data/actOneScript';
import {
  ACT_TWO_LIVING_ROOM_BG,
  ACT_TWO_STEPS,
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
  GameSceneAction,
  GameWatchState,
} from '../types/game';
import '../styles/gameStage.css';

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
    [appendLogEntry],
  );

  const currentStep = ACT_TWO_STEPS[stepId];
  const isLivingRoom = isActTwoLivingRoomStep(stepId);
  const isStreet = isActTwoStreetStep(stepId);
  const isStudio = isActTwoStudioStep(stepId);
  const isScene2Dialogue = isLivingRoom && stepId !== 'scene-2-action';
  const isScene4Dialogue = isStudio && stepId !== 'scene-4-action';

  /** Переход к следующему линейному шагу сценария Акта II */
  const handleAdvance = useCallback(() => {
    if (currentStep.nextStepId) {
      goToStep(currentStep.nextStepId);
    }
  }, [currentStep.nextStepId, goToStep]);

  /** Выполняет финальное действие Сцены 2 — «Выпить кофе и отправиться в путь» → переход к Сцене 3 */
  const handleDrinkCoffeeAndGo = useCallback(() => {
    goToStep('scene-3-01');
  }, [goToStep]);

  /** Выполняет финальное действие Сцены 4 — «Протянуть пластинку Лу Гуану» → переход к Сцене 5 */
  const handleHandOverDaguerreotype = useCallback(() => {
    goToStep('scene-5-placeholder');
  }, [goToStep]);

  // Дублируем кнопки одиночных действий Сцены 2 и Сцены 4 физическими клавишами Space / KeyE (RU/EN)
  useEffect(() => {
    if (!actReady || (stepId !== 'scene-2-action' && stepId !== 'scene-4-action')) {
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
      if (stepId === 'scene-2-action') {
        handleDrinkCoffeeAndGo();
      } else {
        handleHandOverDaguerreotype();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [actReady, stepId, handleDrinkCoffeeAndGo, handleHandOverDaguerreotype]);

  const activeTimeHud: GameWatchState | undefined = watchOverride?.state;

  // Фон: дневная гостиная (Сцена 2), спальня (Блок 1), улочка (Сцена 3), фотоателье «Время» (Сцена 4)
  const backgroundSrc =
    !actReady || !isLivingRoom ? undefined : getPreloadedAssetUrl(ACT_TWO_LIVING_ROOM_BG);

  const backgroundNode: ReactNode =
    !actReady || isLivingRoom
      ? undefined
      : stepId === 'block-1'
        ? <ActTwoBedroomMorningBackdrop />
        : isStreet
          ? <ActTwoStreetMorningBackdrop />
          : isStudio
            ? <ActTwoPhotoStudioBackdrop />
            : undefined;

  const backgroundAlt =
    stepId === 'block-1'
      ? 'Утренняя спальня Лин Вэя в золотистом солнечном луче'
      : isLivingRoom
        ? 'Гостиная дома Лин Вэя утром в лучах солнца'
        : isStreet
          ? 'Утренняя улочка старого района после дождя по пути к фотоателье «Время»'
          : isStudio
            ? 'Интерьер фотоателье «Время» в утреннем свете'
            : 'Тёмный фон вступления Акта II';

  // Кнопки действий поверх сцены в конце Сцены 2 и Сцены 4
  const sceneActions: GameSceneAction[] =
    stepId === 'scene-2-action'
      ? [
          {
            id: 'act2-action-coffee-and-go',
            label: 'Выпить кофе и отправиться в путь',
            x: 50,
            y: 56,
            onSelect: handleDrinkCoffeeAndGo,
          },
        ]
      : stepId === 'scene-4-action'
        ? [
            {
              id: 'act2-action-hand-daguerreotype',
              label: 'Протянуть пластинку Лу Гуану',
              x: 50,
              y: 58,
              onSelect: handleHandOverDaguerreotype,
            },
          ]
        : [];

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
                className={`act-sandbox-btn ${
                  stepId === 'scene-5-placeholder' ? 'act-sandbox-btn--active' : ''
                }`}
                onClick={() => goToStep('scene-5-placeholder')}
              >
                Сц. 5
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

  return (
    <GameStage
      mode={currentStep.mode}
      epoch={epoch}
      backgroundSrc={backgroundSrc}
      backgroundAlt={backgroundAlt}
      backgroundNode={backgroundNode}
      sprites={currentStep.sprites}
      speaker={currentStep.speaker}
      italic={currentStep.italic}
      hideDialogue={currentStep.hideDialogue}
      text={currentStep.text}
      sceneActions={sceneActions}
      advanceLabel={currentStep.nextStepId ? 'Далее' : undefined}
      onAdvance={currentStep.nextStepId ? handleAdvance : undefined}
      logEntries={logEntries}
      watchNode={activeTimeHud ? <GameWatchWidget watch={activeTimeHud} /> : undefined}
      topLeftSlot={sandboxSlot}
      preloaderOverlay={!actReady ? <GameActPreloader actId={2} onReady={handleActReady} /> : undefined}
    />
  );
}
