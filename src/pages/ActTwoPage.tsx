/**
 * Страница прототипа Акта II по маршруту /act-2.
 * Подключает общую игровую сцену GameStage, экран предзагрузки GameActPreloader
 * (с выгрузкой неиспользуемых ресурсов Акта I и WebP-подгрузкой ассетов Акта II),
 * локальное автосохранение точки остановки в localStorage и сворачиваемый стенд
 * для быстрого переключения сцен Акта II во время тестов.
 */
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ActTwoBedroomMorningBackdrop } from '../components/game/ActTwoBedroomMorningBackdrop';
import { GameActPreloader } from '../components/game/GameActPreloader';
import { GameStage } from '../components/game/GameStage';
import { GameWatchWidget } from '../components/game/GameWatchWidget';
import { ACT_THREE_TIME_PRESETS, type ActThreeTimePreset } from '../data/actOneScript';
import {
  ACT_TWO_SANDBOX_SCENES,
  ACT_TWO_STEPS,
  resolveInitialActTwoStep,
  type ActTwoStepId,
} from '../data/actTwoScript';
import { loadGameProgress, saveActTwoProgress } from '../services/gameProgressStore';
import type { GameEpochMode, GameLogEntry, GameWatchState } from '../types/game';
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
    : restoredActTwo?.stepId ?? 'scene-1';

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

  /** Переход к следующему шагу сценария Акта II */
  const handleAdvance = useCallback(() => {
    if (currentStep.nextStepId) {
      goToStep(currentStep.nextStepId);
    }
  }, [currentStep.nextStepId, goToStep]);

  const activeTimeHud: GameWatchState | undefined = watchOverride?.state;

  // Фон для Сцены 2 (утренний солнечный луч в спальне); в Сцене 1 текст отображается на тёмной завесе
  const backgroundNode: ReactNode =
    stepId === 'scene-2' ? <ActTwoBedroomMorningBackdrop /> : undefined;

  const backgroundAlt =
    stepId === 'scene-2'
      ? 'Утренняя спальня Лин Вэя в золотистом солнечном луче'
      : 'Тёмный фон вступления Акта II';

  // Сворачиваемый стенд для быстрого переключения сцен Акта II, плашки Акта III и фильтра 1859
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
            <p className="act-sandbox-group__title">Сцены Акта II</p>
            <div className="act-sandbox-row">
              {ACT_TWO_SANDBOX_SCENES.map((sceneItem) => (
                <button
                  key={sceneItem.stepId}
                  type="button"
                  className={`act-sandbox-btn ${
                    stepId === sceneItem.stepId ? 'act-sandbox-btn--active' : ''
                  }`}
                  onClick={() => goToStep(sceneItem.stepId)}
                >
                  {sceneItem.label}
                </button>
              ))}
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
      backgroundAlt={backgroundAlt}
      backgroundNode={backgroundNode}
      sprites={currentStep.sprites}
      speaker={currentStep.speaker}
      italic={currentStep.italic}
      text={currentStep.text}
      advanceLabel={currentStep.nextStepId ? 'Далее' : undefined}
      onAdvance={currentStep.nextStepId ? handleAdvance : undefined}
      logEntries={logEntries}
      watchNode={activeTimeHud ? <GameWatchWidget watch={activeTimeHud} /> : undefined}
      topLeftSlot={sandboxSlot}
      preloaderOverlay={!actReady ? <GameActPreloader actId={2} onReady={handleActReady} /> : undefined}
    />
  );
}
