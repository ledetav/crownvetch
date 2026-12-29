/**
 * Интерактив #1 Акта III (Сцена 3): долгое нажатие «Удерживать, чтобы вчитаться».
 * Поддерживает удержание клавиши E / Space (в любой раскладке) или зажатие указателя/тапа.
 * По мере заполнения передаёт прогресс (0..1) для снятия радиального размытия со страниц дневника;
 * при раннем отпускании откатывает шкалу и выводит короткий окрик Лу Гуана «Не отпускай».
 */
import { useCallback, useEffect, useRef, useState } from 'react';

/** Свойства интерактива удержания Сцены 3 Акта III */
export interface ActThreeHoldReadOverlayProps {
  /** Колбэк текущего прогресса удержания (0..1) для синхронного снятия размытия */
  onProgressChange: (progress: number) => void;
  /** Колбэк успешной стабилизации канала при достижении 100% */
  onComplete: () => void;
}

/** Длительность полного удержания для стабилизации канала (мс) */
const HOLD_READ_DURATION_MS = 2200;

/**
 * Рендерит кнопку удержания «Удерживать, чтобы вчитаться» и реплику Лу Гуана при раннем срыве.
 * @param props Обработчики прогресса и завершения удержания.
 * @returns JSX-разметка интерактива #1 Акта III.
 */
export function ActThreeHoldReadOverlay({
  onProgressChange,
  onComplete,
}: ActThreeHoldReadOverlayProps) {
  const [progress, setProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [warningText, setWarningText] = useState<string | null>(null);

  const isHoldingRef = useRef(false);
  const progressRef = useRef(0);
  const completedRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number | null>(null);
  const onProgressRef = useRef(onProgressChange);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onProgressRef.current = onProgressChange;
  }, [onProgressChange]);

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
        setWarningText(null);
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
    isHoldingRef.current = true;
    setIsHolding(true);
    setWarningText(null);
    ensureLoop();
  }, [ensureLoop]);

  const stopHold = useCallback(() => {
    if (!isHoldingRef.current) {
      return;
    }
    isHoldingRef.current = false;
    setIsHolding(false);
    // Если отпустили кнопку раньше 100%, Лу Гуан коротко осаживает
    if (!completedRef.current && progressRef.current > 0.06) {
      setWarningText('Лу Гуан: «Не отпускай!»');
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

  const progressPercent = Math.round(progress * 100);

  return (
    <div className="act3-hold-read" role="region" aria-label="Стабилизация канала через чтение дневника">
      {warningText && (
        <div className="act3-hold-read__warning" role="alert">
          {warningText}
        </div>
      )}

      <button
        type="button"
        className={`game-hold-btn act3-hold-read__btn ${isHolding ? 'game-hold-btn--holding' : ''}`}
        style={{ left: '50%', top: '82%' }}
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
        <span
          className="game-hold-btn__fill"
          style={{ transform: `scaleX(${progress})` }}
          aria-hidden="true"
        />
        <span className="game-hold-btn__content">
          <span className="game-hold-btn__key" aria-hidden="true">
            E
          </span>
          <span className="game-hold-btn__copy">
            <span className="game-hold-btn__label">Удерживать, чтобы вчитаться</span>
            <span className="game-hold-btn__hint">
              {isHolding
                ? `Фокусировка канала… ${progressPercent}%`
                : 'Зажмите E / Пробел или удерживайте кнопку'}
            </span>
          </span>
        </span>
      </button>
    </div>
  );
}
