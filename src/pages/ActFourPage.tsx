/**
 * Страница интерактивного прототипа Акта IV по маршруту /act-4.
 * Последовательно ведёт игрока через все 4 финальные сцены истории:
 * - Сцена 1: возвращение в ночное фотоателье «Время» (~22:00) + действие «Забрать дневник и отправиться домой»;
 * - Сцена 2: ночная гостиная дома Вязеля (без лужи) + действие «Сохранить и закрыть ноутбук»;
 * - Сцена 3: Катсцена 9 — ночной пригорок в парке и метеорный поток Ноябрьские Ориониды;
 * - Сцена 4: Эпилог-постскриптум — восстановленный дагеротип Лин Сюаня и записка из фотоателье «Время».
 * Подключает GameActPreloader, автосохранение в localStorage и сворачиваемую панель «Стенд · Акт IV».
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ActFourOrionidsBackdrop,
  ActFourPostscriptShowcase,
} from '../components/game/ActFourBackdrops';
import { ActTwoPhotoStudioBackdrop } from '../components/game/ActTwoPhotoStudioBackdrop';
import { GameActPreloader } from '../components/game/GameActPreloader';
import { GameStage } from '../components/game/GameStage';
import {
  ACT_FOUR_STEPS,
  resolveInitialActFourStep,
  type ActFourStepId,
} from '../data/actFourScript';
import {
  ACT_ONE_LIVING_ROOM_BG,
  ACT_ONE_LIVING_ROOM_OVERLAYS,
} from '../data/actOneScript';
import { getPreloadedAssetUrl } from '../services/gameAssetPreloader';
import { loadGameProgress, saveActFourProgress } from '../services/gameProgressStore';
import { preloadWishesAudio } from '../services/wishesAudioPreloader';
import type { GameLogEntry, GameOverlayLayer, GameSceneAction } from '../types/game';
import '../styles/gameStage.css';

/** Пауза после выполненного действия перед переходом к следующей сцене Акта IV (мс) */
const ACT_FOUR_ACTION_PAUSE_MS = 500;

/**
 * Рендерит интерактивный прототип Акта IV на маршруте /act-4.
 * @returns JSX-разметка страницы Акта IV.
 */
export function ActFourPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const sceneQueryParam = searchParams.get('scene');

  const restoredActFour = useMemo(
    () => (sceneQueryParam ? null : loadGameProgress()?.actFour ?? null),
    [sceneQueryParam],
  );
  const initialStepId: ActFourStepId = sceneQueryParam
    ? resolveInitialActFourStep(sceneQueryParam)
    : restoredActFour?.stepId ?? 's1-01';

  const [actReady, setActReady] = useState(false);
  const [stepId, setStepId] = useState<ActFourStepId>(initialStepId);
  const [sandboxOpen, setSandboxOpen] = useState(false);
  const [actionPending, setActionPending] = useState(false);
  const actionTimerRef = useRef<number | null>(null);

  const [logEntries, setLogEntries] = useState<GameLogEntry[]>(() => {
    if (restoredActFour && restoredActFour.logEntries.length > 0) {
      return restoredActFour.logEntries;
    }
    const initialStep = ACT_FOUR_STEPS[initialStepId];
    if (!initialStep.text.trim()) {
      return [];
    }
    return [
      {
        id: `act4-init-${initialStepId}`,
        mode: initialStep.mode,
        speaker: initialStep.speaker,
        italic: initialStep.italic,
        text: initialStep.text,
      },
    ];
  });

  useEffect(() => {
    document.title = 'Акт IV — ВЯЗЕЛЬ // ЛИН ВЭЙ';
  }, []);

  useEffect(() => {
    return () => {
      if (actionTimerRef.current !== null) {
        window.clearTimeout(actionTimerRef.current);
      }
    };
  }, []);

  // Автосохранение текущей точки остановки Акта IV в localStorage
  useEffect(() => {
    if (sceneQueryParam) {
      return;
    }
    saveActFourProgress({ stepId, logEntries });
  }, [sceneQueryParam, stepId, logEntries]);

  // На экране постскриптума заранее буферизуем музыку страницы поздравлений (/wishes) в Blob URL
  useEffect(() => {
    if (stepId === 's4-postscript') {
      void preloadWishesAudio();
    }
  }, [stepId]);

  /** Снимает экран предзагрузки после подготовки ресурсов Акта IV */
  const handleActReady = useCallback(() => {
    setActReady(true);
  }, []);

  /** Сбрасывает таймер паузы после действия */
  const clearActionTimer = useCallback(() => {
    if (actionTimerRef.current !== null) {
      window.clearTimeout(actionTimerRef.current);
      actionTimerRef.current = null;
    }
    setActionPending(false);
  }, []);

  /** Добавляет новую запись в журнал истории диалогов Акта IV */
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
          id: `act4-log-${Date.now()}-${prev.length}`,
          ...entry,
          text: trimmed,
        },
      ];
    });
  }, []);

  /** Переходит на указанный шаг сценария Акта IV */
  const goToStep = useCallback(
    (targetStepId: ActFourStepId) => {
      clearActionTimer();
      const targetStep = ACT_FOUR_STEPS[targetStepId];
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
    [appendLogEntry, clearActionTimer],
  );

  /** Запускает короткую 0.5-секундную паузу после действия перед сменой сцены */
  const scheduleStepAfterAction = useCallback(
    (targetStepId: ActFourStepId) => {
      if (actionPending) {
        return;
      }
      setActionPending(true);
      actionTimerRef.current = window.setTimeout(() => {
        actionTimerRef.current = null;
        goToStep(targetStepId);
      }, ACT_FOUR_ACTION_PAUSE_MS);
    },
    [actionPending, goToStep],
  );

  const currentStep = ACT_FOUR_STEPS[stepId];

  const handleAdvance = useCallback(() => {
    if (currentStep.nextStepId) {
      goToStep(currentStep.nextStepId);
    }
  }, [currentStep.nextStepId, goToStep]);

  const handleTakeDiaryHome = useCallback(() => {
    scheduleStepAfterAction('s2-01');
  }, [scheduleStepAfterAction]);

  const handleSaveAndCloseLaptop = useCallback(() => {
    scheduleStepAfterAction('s3-01');
  }, [scheduleStepAfterAction]);

  // Дублируем кнопки действий Сцены 1 и Сцены 2 клавишами KeyE / Space
  useEffect(() => {
    if (!actReady || actionPending || (stepId !== 's1-action' && stepId !== 's2-action')) {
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
      if (stepId === 's1-action') {
        handleTakeDiaryHome();
      } else {
        handleSaveAndCloseLaptop();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [actReady, actionPending, stepId, handleTakeDiaryHome, handleSaveAndCloseLaptop]);

  const isLivingRoom = currentStep.backdrop === 'living-room-night';
  const isPostscript = currentStep.backdrop === 'epilogue-postscript';

  const backgroundSrc =
    actReady && isLivingRoom ? getPreloadedAssetUrl(ACT_ONE_LIVING_ROOM_BG) : undefined;

  const backgroundNode: ReactNode = !actReady || isLivingRoom
    ? undefined
    : currentStep.backdrop === 'studio-night'
      ? <ActTwoPhotoStudioBackdrop lighting="evening" />
      : currentStep.backdrop === 'cutscene-9-orionids'
        ? <ActFourOrionidsBackdrop />
        : (
            <div className="act-stage-backdrop act4-postscript-bg" aria-hidden="true" />
          );

  // В Сцене 2 ночная гостиная без лужи, с оверлеем фонарика на полке
  const overlays = useMemo<GameOverlayLayer[]>(() => {
    if (!actReady || !isLivingRoom) {
      return [];
    }
    return [
      {
        id: 'overlay-flashlight-act4',
        src: getPreloadedAssetUrl(ACT_ONE_LIVING_ROOM_OVERLAYS.flashlight),
        alt: 'Фонарик на полке справа',
        visible: true,
      },
    ];
  }, [actReady, isLivingRoom]);

  const sceneActions: GameSceneAction[] = actionPending
    ? []
    : stepId === 's1-action'
      ? [
          {
            id: 'act4-action-take-diary-home',
            label: 'Забрать дневник и отправиться домой',
            x: 50,
            y: 58,
            onSelect: handleTakeDiaryHome,
          },
        ]
      : stepId === 's2-action'
        ? [
            {
              id: 'act4-action-close-laptop',
              label: 'Сохранить и закрыть ноутбук',
              x: 48,
              y: 66,
              onSelect: handleSaveAndCloseLaptop,
            },
          ]
        : [];

  // Экран постскриптума (Сцена 4) рендерим на слое stageOverlaySlot поверх тёмного стола
  const stageOverlaySlot: ReactNode = isPostscript ? (
    <ActFourPostscriptShowcase
      onOpenWishes={() => navigate('/wishes')}
      onReplayActOne={() => navigate('/act-1?scene=intro')}
      onReplayActFour={() => goToStep('s1-01')}
      onGoHome={() => navigate('/')}
    />
  ) : undefined;

  const sandboxSlot = (
    <div className="act-sandbox-wrap">
      <button
        type="button"
        className={`act-sandbox-toggle ${sandboxOpen ? 'act-sandbox-toggle--open' : ''}`}
        aria-expanded={sandboxOpen}
        onClick={() => setSandboxOpen((prev) => !prev)}
      >
        <span>Стенд · Акт IV</span>
        <span aria-hidden="true">{sandboxOpen ? '−' : '+'}</span>
      </button>

      {sandboxOpen && (
        <aside className="act-sandbox-panel" aria-label="Панель проверки прототипа Акта IV">
          <div className="act-sandbox-group">
            <p className="act-sandbox-group__title">Сцены Акта IV</p>
            <div className="act-sandbox-row">
              <button
                type="button"
                className={`act-sandbox-btn ${stepId.startsWith('s1') ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => goToStep('s1-01')}
              >
                Сц. 1 · Ателье
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${stepId === 's1-action' ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => goToStep('s1-action')}
              >
                1 · Действие
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${stepId.startsWith('s2') ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => goToStep('s2-01')}
              >
                Сц. 2 · Гостиная
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${stepId === 's2-action' ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => goToStep('s2-action')}
              >
                2 · Ноутбук
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${stepId.startsWith('s3') ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => goToStep('s3-01')}
              >
                Сц. 3 · Ориониды
              </button>
              <button
                type="button"
                className={`act-sandbox-btn ${stepId === 's4-postscript' ? 'act-sandbox-btn--active' : ''}`}
                onClick={() => goToStep('s4-postscript')}
              >
                Сц. 4 · Постскриптум
              </button>
            </div>
          </div>

          <div className="act-sandbox-group">
            <p className="act-sandbox-group__title">Переходы между актами</p>
            <div className="act-sandbox-row">
              <button type="button" className="act-sandbox-btn" onClick={() => navigate('/act-3')}>
                ← Акт III
              </button>
              <button type="button" className="act-sandbox-btn" onClick={() => navigate('/act-1')}>
                ← Акт I
              </button>
            </div>
          </div>
        </aside>
      )}
    </div>
  );

  const canAdvance = Boolean(currentStep.nextStepId);

  return (
    <GameStage
      mode={currentStep.mode}
      epoch="2026"
      backgroundKey={actReady ? `act4-${currentStep.backdrop}` : undefined}
      backgroundSrc={backgroundSrc}
      backgroundAlt={
        isLivingRoom
          ? 'Ночная гостиная дома Лин Вэя около половины одиннадцатого вечера'
          : 'Финальная сцена Акта IV'
      }
      backgroundNode={backgroundNode}
      overlays={overlays}
      sprites={currentStep.sprites}
      speaker={currentStep.speaker}
      italic={currentStep.italic}
      hideDialogue={currentStep.hideDialogue}
      text={currentStep.text}
      sceneActions={sceneActions}
      advanceLabel={canAdvance ? 'Далее' : undefined}
      onAdvance={canAdvance ? handleAdvance : undefined}
      logEntries={logEntries}
      topLeftSlot={sandboxSlot}
      stageOverlaySlot={stageOverlaySlot}
      preloaderOverlay={!actReady ? <GameActPreloader actId={4} onReady={handleActReady} /> : undefined}
    />
  );
}
