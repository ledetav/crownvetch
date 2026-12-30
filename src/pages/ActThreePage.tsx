/**
 * Страница интерактивного прототипа Акта III по маршруту /act-3.
 * Последовательно ведёт игрока через все 12 сцен Акта III (включая подшаги 5.1–5.5 и 8.1–8.2):
 * - переключения между фотоателье 2026 года и мансардой 1859 года с фильтром эпохи;
 * - HUD-плашка 12-часового таймера (скрыта в Сценах 1–3, появляется после дедукции #2 и доходит до 00:00);
 * - все интерактивы Акта III: #1 долгое чтение с радиальным размытием, #2 фонтейнская дедукция
 *   с выбором разворота дневника, #3А нониус, #3Б пятнашки 3×3, #3В закручивание винта по кругу,
 *   #4А/#4Б QTE-перехваты и #5А «Чернильная черта»;
 * - финальная белая вспышка в Сцене 12 и переход на Акт IV (/act-4);
 * - автосохранение в localStorage и сворачиваемая панель «Стенд · Акт III».
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ActThreeBackdrop } from '../components/game/ActThreeBackdrops';
import { ActThreeDeductionBoard } from '../components/game/ActThreeDeductionBoard';
import { ActThreeHoldReadOverlay } from '../components/game/ActThreeHoldReadOverlay';
import {
  ActThreeInkSmudgeMinigame,
  ActThreePrismPuzzleMinigame,
  ActThreeQteOverlay,
  ActThreeScrewMinigame,
  ActThreeVernierMinigame,
} from '../components/game/ActThreeWorkbenchMinigames';
import { GameActPreloader } from '../components/game/GameActPreloader';
import { GameHoldAction } from '../components/game/GameHoldAction';
import { GameStage } from '../components/game/GameStage';
import { GameWatchWidget } from '../components/game/GameWatchWidget';
import {
  ACT_THREE_STEPS,
  resolveInitialActThreeStep,
  type ActThreeStepId,
} from '../data/actThreeScript';
import { getLuGuangSpriteSrc } from '../data/gameCharacterSprites';
import { loadGameProgress, saveActThreeProgress } from '../services/gameProgressStore';
import type { GameLogEntry, GameSceneAction } from '../types/game';
import '../styles/gameStage.css';

/** Пауза после одиночного действия перед переходом к следующему шагу Акта III (мс) */
const ACT_THREE_ACTION_PAUSE_MS = 500;

/** Длительность финальной белой вспышки в Сцене 12 перед переходом к Акту IV (мс) */
const ACT_THREE_WHITEOUT_DURATION_MS = 1200;

/** Быстрые точки перехода для панели «Стенд · Акт III» */
const ACT_THREE_SANDBOX_JUMPS: Array<{ id: ActThreeStepId; label: string }> = [
  { id: 's1-01', label: 'Сц. 1' },
  { id: 's2-01', label: 'Сц. 2' },
  { id: 's3-01', label: 'Сц. 3' },
  { id: 's3-hold', label: '#1 Чтение' },
  { id: 's4-01', label: 'Сц. 4' },
  { id: 's4-deduction', label: '#2 Дедукция' },
  { id: 's5-1-01', label: 'Сц. 5.1' },
  { id: 's5-2-01', label: 'Сц. 5.2' },
  { id: 's5-3-minigame', label: '#3А Нониус' },
  { id: 's5-4-minigame', label: '#3Б Призмы' },
  { id: 's5-5-minigame', label: '#3В Винт' },
  { id: 's6-01', label: 'Сц. 6' },
  { id: 's6-qte', label: '#4А Окуляр' },
  { id: 's7-01', label: 'Сц. 7' },
  { id: 's8-1-qte', label: '#4Б Кассета' },
  { id: 's8-2-01', label: 'Сц. 8.2' },
  { id: 's9-01', label: 'Сц. 9' },
  { id: 's10-smudge', label: '#5А Черта' },
  { id: 's11-text', label: 'Сц. 11' },
  { id: 's12-text', label: 'Сц. 12' },
];

/**
 * Рендерит интерактивный прототип Акта III на маршруте /act-3.
 * @returns JSX-разметка страницы Акта III.
 */
export function ActThreePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const sceneQueryParam = searchParams.get('scene');

  const restoredActThree = useMemo(
    () => (sceneQueryParam ? null : loadGameProgress()?.actThree ?? null),
    [sceneQueryParam],
  );
  const initialStepId: ActThreeStepId = sceneQueryParam
    ? resolveInitialActThreeStep(sceneQueryParam)
    : restoredActThree?.stepId ?? 's1-01';

  const [actReady, setActReady] = useState(false);
  const [stepId, setStepId] = useState<ActThreeStepId>(initialStepId);
  const [holdReadProgress, setHoldReadProgress] = useState(0);
  const [holdReadEarlyRelease, setHoldReadEarlyRelease] = useState(false);
  const [sandboxOpen, setSandboxOpen] = useState(false);
  const [whiteoutActive, setWhiteoutActive] = useState(false);
  const [actionPending, setActionPending] = useState(false);

  const whiteoutTimerRef = useRef<number | null>(null);
  const actionTimerRef = useRef<number | null>(null);

  const [logEntries, setLogEntries] = useState<GameLogEntry[]>(() => {
    if (restoredActThree && restoredActThree.logEntries.length > 0) {
      return restoredActThree.logEntries;
    }
    const initialStep = ACT_THREE_STEPS[initialStepId];
    if (!initialStep.text.trim()) {
      return [];
    }
    return [
      {
        id: `act3-init-${initialStepId}`,
        mode: initialStep.mode,
        speaker: initialStep.speaker,
        italic: initialStep.italic,
        text: initialStep.text,
        time: initialStep.watch?.time,
      },
    ];
  });

  useEffect(() => {
    document.title = 'Акт III — ВЯЗЕЛЬ // ЛИН ВЭЙ';
  }, []);

  useEffect(() => {
    return () => {
      if (whiteoutTimerRef.current !== null) {
        window.clearTimeout(whiteoutTimerRef.current);
      }
      if (actionTimerRef.current !== null) {
        window.clearTimeout(actionTimerRef.current);
      }
    };
  }, []);

  // Автосохранение текущей точки остановки Акта III в localStorage
  useEffect(() => {
    if (sceneQueryParam) {
      return;
    }
    saveActThreeProgress({ stepId, logEntries });
  }, [sceneQueryParam, stepId, logEntries]);

  /** Снимает экран предзагрузки после подготовки ресурсов Акта III */
  const handleActReady = useCallback(() => {
    setActReady(true);
  }, []);

  /** Сбрасывает активные таймеры переходов и белой вспышки */
  const clearPendingTimers = useCallback(() => {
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

  /** Добавляет новую запись в историю диалогов Акта III */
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
          id: `act3-log-${Date.now()}-${prev.length}`,
          ...entry,
          text: trimmed,
        },
      ];
    });
  }, []);

  /** Переходит на указанный шаг сценария Акта III */
  const goToStep = useCallback(
    (targetStepId: ActThreeStepId) => {
      clearPendingTimers();
      setHoldReadProgress(0);
      setHoldReadEarlyRelease(false);
      const targetStep = ACT_THREE_STEPS[targetStepId];
      setStepId(targetStepId);
      if (targetStep.text.trim()) {
        appendLogEntry({
          mode: targetStep.mode,
          speaker: targetStep.speaker,
          italic: targetStep.italic,
          text: targetStep.text,
          time: targetStep.watch?.time,
        });
      }
    },
    [appendLogEntry, clearPendingTimers],
  );

  /** Запускает короткую паузу (0.5 с) после нажатия кнопки действия перед переходом */
  const scheduleStepAfterAction = useCallback(
    (targetStepId: ActThreeStepId) => {
      if (actionPending) {
        return;
      }
      setActionPending(true);
      actionTimerRef.current = window.setTimeout(() => {
        actionTimerRef.current = null;
        goToStep(targetStepId);
      }, ACT_THREE_ACTION_PAUSE_MS);
    },
    [actionPending, goToStep],
  );

  /** Запускает финальную ослепительно-белую вспышку в конце Сцены 12 и переводит игрока в Акт IV */
  const triggerActThreeWhiteoutToActFour = useCallback(() => {
    if (whiteoutActive) {
      return;
    }
    setWhiteoutActive(true);
    whiteoutTimerRef.current = window.setTimeout(() => {
      whiteoutTimerRef.current = null;
      navigate('/act-4');
    }, ACT_THREE_WHITEOUT_DURATION_MS);
  }, [navigate, whiteoutActive]);

  const currentStep = ACT_THREE_STEPS[stepId];

  /** Переход к следующему линейному шагу сценария или финальной вспышке на s12-final */
  const handleAdvance = useCallback(() => {
    if (stepId === 's12-final') {
      triggerActThreeWhiteoutToActFour();
      return;
    }
    if (currentStep.nextStepId) {
      goToStep(currentStep.nextStepId);
    }
  }, [currentStep.nextStepId, goToStep, stepId, triggerActThreeWhiteoutToActFour]);

  const handleCloseEyes = useCallback(() => {
    scheduleStepAfterAction('s2-01');
  }, [scheduleStepAfterAction]);

  const handleWriteDiary = useCallback(() => {
    scheduleStepAfterAction('s7-03');
  }, [scheduleStepAfterAction]);

  const handleSnatchPapers = useCallback(() => {
    scheduleStepAfterAction('s8-2-11');
  }, [scheduleStepAfterAction]);

  // Дублируем одиночные кликовые кнопки действий Сцен 1, 7 и 8.2 клавишами KeyE / Space
  useEffect(() => {
    const kind = currentStep.interactive;
    if (
      !actReady ||
      whiteoutActive ||
      actionPending ||
      (kind !== 'action-close-eyes' &&
        kind !== 'action-write-diary' &&
        kind !== 'action-snatch-papers')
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
      if (kind === 'action-close-eyes') {
        handleCloseEyes();
      } else if (kind === 'action-write-diary') {
        handleWriteDiary();
      } else {
        handleSnatchPapers();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    actReady,
    whiteoutActive,
    actionPending,
    currentStep.interactive,
    handleCloseEyes,
    handleWriteDiary,
    handleSnatchPapers,
  ]);

  // Позиционируемые кнопки одиночных действий поверх сцены (Сцена 1, Сцена 7, Сцена 8.2)
  const sceneActions: GameSceneAction[] = actionPending
    ? []
    : currentStep.interactive === 'action-close-eyes'
      ? [
          {
            id: 'act3-action-close-eyes',
            label: 'Зажмуриться',
            x: 50,
            y: 62,
            onSelect: handleCloseEyes,
          },
        ]
      : currentStep.interactive === 'action-write-diary'
        ? [
            {
              id: 'act3-action-write-diary',
              label: 'Положить дневник и записать',
              x: 50,
              y: 62,
              onSelect: handleWriteDiary,
            },
          ]
        : currentStep.interactive === 'action-snatch-papers'
          ? [
              {
                id: 'act3-action-snatch-papers',
                label: 'Выхватить бумаги из-под чернил!',
                x: 78,
                y: 28,
                onSelect: handleSnatchPapers,
              },
            ]
          : [];

  // Оверлеи поверх сцены (z-50): глитч-срыв Сцены 2, долгое удержание и финальная белая вспышка
  const stageOverlaySlot: ReactNode = (
    <>
      {currentStep.glitchEffect && (
        <div className="act3-glitch-overlay" aria-hidden="true" />
      )}

      {currentStep.interactive === 'hold-read' && (
        <ActThreeHoldReadOverlay
          onProgressChange={setHoldReadProgress}
          onEarlyReleaseChange={setHoldReadEarlyRelease}
          onComplete={() => goToStep('s3-02')}
        />
      )}

      {currentStep.interactive === 'hold-inspect-workbench' && (
        <GameHoldAction
          label="Осмотреть верстак"
          hint="Зажмите E / Пробел или удерживайте кнопку"
          x={50}
          y={68}
          durationMs={950}
          onComplete={() => goToStep('s5-2-01')}
        />
      )}

      {currentStep.interactive === 'hold-clear-workbench' && (
        <GameHoldAction
          label="Расчистить центр верстака"
          hint="Зажмите E / Пробел или удерживайте кнопку"
          x={50}
          y={68}
          durationMs={1050}
          onComplete={() => goToStep('s5-3-01')}
        />
      )}

      {whiteoutActive && <div className="act2-whiteout-overlay" aria-hidden="true" />}
    </>
  );

  // Интерактивные модалки мини-игр на слое z-60 (дедукция #2, нониус #3А, призмы #3Б, винт #3В, QTE #4А/#4Б, чернильная черта #5А)
  const interactiveModal: ReactNode =
    currentStep.interactive === 'deduction' ? (
      <ActThreeDeductionBoard onComplete={() => goToStep('s4-03')} />
    ) : currentStep.interactive === 'minigame-vernier' ? (
      <ActThreeVernierMinigame onComplete={() => goToStep('s5-3-02')} />
    ) : currentStep.interactive === 'minigame-prism' ? (
      <ActThreePrismPuzzleMinigame onComplete={() => goToStep('s5-4-02')} />
    ) : currentStep.interactive === 'minigame-screw' ? (
      <ActThreeScrewMinigame onComplete={() => goToStep('s5-5-02')} />
    ) : currentStep.interactive === 'qte-eyepiece' ? (
      <ActThreeQteOverlay
        label="Поймать окуляр!"
        onResolve={(caught) => goToStep(caught ? 's6-caught' : 's6-missed')}
      />
    ) : currentStep.interactive === 'qte-cassette' ? (
      <ActThreeQteOverlay
        label="Перехватить кассету!"
        onResolve={(caught) => goToStep(caught ? 's8-1-caught' : 's8-1-missed')}
      />
    ) : currentStep.interactive === 'minigame-ink-smudge' ? (
      <ActThreeInkSmudgeMinigame onComplete={() => goToStep('s10-02')} />
    ) : undefined;

  // Сворачиваемая панель «Стенд · Акт III» для мгновенного перехода к любой из 12 сцен и мини-игр
  const sandboxSlot = (
    <div className="act-sandbox-wrap">
      <button
        type="button"
        className={`act-sandbox-toggle ${sandboxOpen ? 'act-sandbox-toggle--open' : ''}`}
        aria-expanded={sandboxOpen}
        onClick={() => setSandboxOpen((prev) => !prev)}
      >
        <span>Стенд · Акт III</span>
        <span aria-hidden="true">{sandboxOpen ? '−' : '+'}</span>
      </button>

      {sandboxOpen && (
        <aside className="act-sandbox-panel" aria-label="Панель проверки прототипа Акта III">
          <div className="act-sandbox-group">
            <p className="act-sandbox-group__title">Сцены и интерактивы Акта III</p>
            <div className="act-sandbox-row">
              {ACT_THREE_SANDBOX_JUMPS.map((jump) => (
                <button
                  key={jump.id}
                  type="button"
                  className={`act-sandbox-btn ${stepId === jump.id ? 'act-sandbox-btn--active' : ''}`}
                  onClick={() => goToStep(jump.id)}
                >
                  {jump.label}
                </button>
              ))}
            </div>
          </div>

          <div className="act-sandbox-group">
            <p className="act-sandbox-group__title">Переходы между актами</p>
            <div className="act-sandbox-row">
              <button type="button" className="act-sandbox-btn" onClick={() => navigate('/act-2')}>
                ← Акт II
              </button>
              <button type="button" className="act-sandbox-btn" onClick={() => navigate('/act-4')}>
                → Акт IV
              </button>
            </div>
          </div>
        </aside>
      )}
    </div>
  );

  // Во время финальной белой вспышки в Сцене 12 таймер скрывается по сценарию
  const activeWatch = !whiteoutActive ? currentStep.watch : null;
  const canAdvance =
    !whiteoutActive &&
    !interactiveModal &&
    (Boolean(currentStep.nextStepId) || stepId === 's12-final');

  // При раннем отпускании кнопки удержания в Сцене 3 временно показываем обеспокоенного Лу Гуана и его реплику
  const showHoldEarlyWarning = stepId === 's3-hold' && holdReadEarlyRelease;
  const effectiveSprites = showHoldEarlyWarning
    ? [
        {
          id: 'luguang-act3-hold-warn',
          name: 'Лу Гуан',
          src: getLuGuangSpriteSrc('worried'),
          moodLabel: 'обеспокоенный',
          position: 'left' as const,
          active: true,
          flipX: true,
        },
      ]
    : currentStep.sprites;
  const effectiveSpeaker = showHoldEarlyWarning ? 'Лу Гуан' : currentStep.speaker;
  const effectiveText = showHoldEarlyWarning
    ? 'Не отпускайте. Вернитесь к строкам. Кажется, еще недостаточно..'
    : currentStep.text;
  const effectiveHideDialogue = showHoldEarlyWarning
    ? false
    : currentStep.hideDialogue || whiteoutActive;

  return (
    <GameStage
      mode={currentStep.mode}
      epoch={currentStep.epoch}
      backgroundKey={actReady ? `act3-${currentStep.backdrop}` : undefined}
      backgroundNode={
        actReady ? (
          <ActThreeBackdrop kind={currentStep.backdrop} holdReadProgress={holdReadProgress} />
        ) : undefined
      }
      sprites={effectiveSprites}
      speaker={effectiveSpeaker}
      speakerItalic={effectiveSpeaker === 'Чэн Сяоши' && Boolean(currentStep.italic)}
      italic={currentStep.italic}
      largeText={currentStep.largeText}
      textSide={currentStep.textSide}
      hideDialogue={effectiveHideDialogue}
      text={effectiveText}
      sceneActions={sceneActions}
      advanceLabel={canAdvance ? (stepId === 's12-final' ? 'К Акту IV' : 'Далее') : undefined}
      onAdvance={canAdvance ? handleAdvance : undefined}
      logEntries={logEntries}
      interactiveModal={interactiveModal}
      watchNode={activeWatch ? <GameWatchWidget watch={activeWatch} /> : undefined}
      topLeftSlot={sandboxSlot}
      stageOverlaySlot={stageOverlaySlot}
      preloaderOverlay={!actReady ? <GameActPreloader actId={3} onReady={handleActReady} /> : undefined}
    />
  );
}
