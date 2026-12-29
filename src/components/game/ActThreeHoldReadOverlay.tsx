/**
 * Интерактив #1 Акта III (Сцена 3): круглое удержание «Удерживать, чтобы вчитаться».
 * На десктопе отображает крупную кнопку [E], на сенсорных устройствах автоматически подменяет её на [HOLD];
 * при первом нажатии вокруг кнопки проявляется круговой прогресс-бар стабилизации канала.
 * По мере заполнения передаёт прогресс (0..1) для снятия радиального размытия со страниц дневника;
 * при раннем отпускании откатывает шкалу и выводит короткий окрик Лу Гуана «Не отпускай».
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { useIsTouchInput } from '../../hooks/useIsTouchInput';

/** Радиус SVG-кольца кругового прогресса удержания */
const RING_RADIUS = 40;
/** Длина окружности кругового прогресса удержания */
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

/** Свойства интерактива удержания Сцены 3 Акта III */
export interface ActThreeHoldReadOverlayProps {
  /** Колбэк текущего прогресса удержания (0..1) для синхронного снятия размытия */
  onProgressChange: (progress: number) => void;
  /** Колбэк состояния раннего отпускания кнопки (показывает/скрывает реплику Лу Гуана на сцене) */
  onEarlyReleaseChange?: (releasedEarly: boolean) => void;
  /** Колбэк успешной стабилизации канала при достижении 100% */
  onComplete: () => void;
}

/** Длительность полного удержания для стабилизации канала (мс) */
const HOLD_READ_DURATION_MS = 2200;

/**
 * Рендерит круглую кнопку удержания [E] / [HOLD] с кольцевым прогресс-баром
 * и реплику Лу Гуана при раннем срыве фокусировки.
 * @param props Обработчики прогресса и завершения удержания.
 * @returns JSX-разметка интерактива #1 Акта III.
 */
export function ActThreeHoldReadOverlay({
  onProgressChange,
  onEarlyReleaseChange,
  onComplete,
}: ActThreeHoldReadOverlayProps) {
  const isTouchInput = useIsTouchInput();
  const [progress, setProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  /** Проявляем круговой прогресс-бар начиная с первого нажатия */
  const [ringRevealed, setRingRevealed] = useState(false);
  const [releasedEarly, setReleasedEarly] = useState(false);

  const isHoldingRef = useRef(false);
  const progressRef = useRef(0);
  const completedRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number | null>(null);
  const onProgressRef = useRef(onProgressChange);
  const onEarlyReleaseRef = useRef(onEarlyReleaseChange);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onProgressRef.current = onProgressChange;
  }, [onProgressChange]);

  useEffect(() => {
    onEarlyReleaseRef.current = onEarlyReleaseChange;
  }, [onEarlyReleaseChange]);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  /** Запускает или поддерживает цикл requestAnimationFrame для плавного набора и отката прогресса */
  const ensureLoop = useCallback(() => {
    if (rafRef.current !== null) {
      return;
    }
    lastFrameRef.current = null;

    const tick = (timestamp: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = timestamp;
      }
      const deltaMs = Math.min(80, timestamp - lastFrameRef.current);
      lastFrameRef.current = timestamp;

      let next = progressRef.current;
      if (isHoldingRef.current && !completedRef.current) {
        next = Math.min(1, next + deltaMs / HOLD_READ_DURATION_MS);
      } else if (!completedRef.current) {
        // При раннем отпускании шкала плавно откатывается назад
        next = Math.max(0, next - deltaMs / 700);
      }

      progressRef.current = next;
      setProgress(next);
      onProgressRef.current(next);

      if (next >= 1 && !completedRef.current) {
        completedRef.current = true;
        isHoldingRef.current = false;
        setIsHolding(false);
        setReleasedEarly(false);
        onEarlyReleaseRef.current?.(false);
        rafRef.current = null;
        onCompleteRef.current();
        return;
      }

      if (isHoldingRef.current || next > 0) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const startHold = useCallback(() => {
    if (completedRef.current) {
      return;
    }
    setRingRevealed(true);
    isHoldingRef.current = true;
    setIsHolding(true);
    setReleasedEarly(false);
    onEarlyReleaseRef.current?.(false);
    ensureLoop();
  }, [ensureLoop]);

  const stopHold = useCallback(() => {
    if (!isHoldingRef.current) {
      return;
    }
    isHoldingRef.current = false;
    setIsHolding(false);
    // Если отпустили кнопку раньше 100%, сообщаем сцене вывести спрайт и реплику Лу Гуана
    if (!completedRef.current && progressRef.current > 0.03) {
      setReleasedEarly(true);
      onEarlyReleaseRef.current?.(true);
    }
    ensureLoop();
  }, [ensureLoop]);

  // Дублируем удержание клавишами KeyE и Space в любой раскладке
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        (event.code !== 'KeyE' && event.code !== 'Space') ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey
      ) {
        return;
      }
      event.preventDefault();
      if (!isHoldingRef.current) {
        startHold();
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.code !== 'KeyE' && event.code !== 'Space') {
        return;
      }
      event.preventDefault();
      stopHold();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', stopHold);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', stopHold);
    };
  }, [startHold, stopHold]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - progress);
  const showRing = ringRevealed || isHolding || progress > 0;

  return (
    <div className="act3-hold-read" role="region" aria-label="Стабилизация канала через чтение дневника">
      <button
        type="button"
        className={`game-hold-radial act3-hold-read__btn ${
          isHolding ? 'game-hold-radial--holding' : ''
        } ${showRing ? 'game-hold-radial--ring-visible' : ''} ${
          releasedEarly ? 'game-hold-radial--nudge' : ''
        }`}
        style={{ left: '50%', top: '50%' }}
        aria-label="Удерживать, чтобы вчитаться в дневник"
        onPointerDown={(event) => {
          if (event.button > 0) {
            return;
          }
          event.preventDefault();
          event.currentTarget.setPointerCapture?.(event.pointerId);
          startHold();
        }}
        onPointerUp={stopHold}
        onPointerCancel={stopHold}
        onPointerLeave={stopHold}
        onContextMenu={(event) => event.preventDefault()}
      >
        <span className="game-hold-radial__dial" aria-hidden="true">
          <svg className="game-hold-radial__ring" viewBox="0 0 92 92">
            <circle
              className="game-hold-radial__ring-bg"
              cx="46"
              cy="46"
              r={RING_RADIUS}
            />
            <circle
              className="game-hold-radial__ring-arc"
              cx="46"
              cy="46"
              r={RING_RADIUS}
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={strokeDashoffset}
            />
          </svg>
          <span className="game-hold-radial__badge">
            <span
              className={`game-hold-radial__key ${
                isTouchInput ? 'game-hold-radial__key--touch' : ''
              }`}
            >
              {isTouchInput ? 'HOLD' : 'E'}
            </span>
          </span>
        </span>
        <span className="game-hold-radial__label">
          {isHolding ? 'Вчитаться…' : 'Удерживать, чтобы вчитаться'}
        </span>
      </button>
    </div>
  );
}
