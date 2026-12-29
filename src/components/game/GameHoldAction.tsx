/**
 * Универсальный круглый контрол удержания действия (клавиши E / Пробел или длительное зажатие указателя/тапа).
 * На десктопе отображает крупную литеру [E] на тактильной круглой подложке, а на телефонах автоматически
 * заменяет её на [HOLD]. При первом нажатии по окружности кнопки проявляется круговой прогресс-бар,
 * делая механику удержания интуитивной без лишнего визуального шума до взаимодействия.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { useIsTouchInput } from '../../hooks/useIsTouchInput';

/** Радиус SVG-кольца кругового прогресса удержания */
const RING_RADIUS = 40;
/** Длина окружности кругового прогресса удержания */
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

/** Координаты необязательной дополнительной невидимой зоны зажатия прямо поверх объекта на сцене */
export interface HoldTargetZone {
  /** Отступ слева в процентах ширины 16:9 кадра */
  x: number;
  /** Отступ сверху в процентах высоты 16:9 кадра */
  y: number;
  /** Ширина зоны в процентах */
  width: number;
  /** Высота зоны в процентах */
  height: number;
  /** Доступная подпись зоны */
  ariaLabel: string;
}

/** Свойства контрола удержания действия */
export interface GameHoldActionProps {
  /** Основная подпись кнопки/действия (например, «Отодвинуть сундук») */
  label: string;
  /** Короткая подсказка управления для доступности (aria-label) */
  hint: string;
  /** Горизонтальная координата центра кнопки в процентах ширины 16:9 кадра */
  x: number;
  /** Вертикальная координата центра кнопки в процентах высоты 16:9 кадра */
  y: number;
  /** Длительность полного удержания в миллисекундах (по умолчанию 1100 мс) */
  durationMs?: number;
  /** Заблокирован ли контрол (например, пока проигрывается финальный отклик перехода) */
  disabled?: boolean;
  /** Необязательная невидимая зона зажатия поверх самого объекта на 16:9 фоне */
  targetZone?: HoldTargetZone;
  /** Необязательный колбэк прогресса удержания (0–1) для живой анимации объекта на фоне */
  onProgressChange?: (progress: number) => void;
  /** Колбэк завершения удержания при достижении 100% */
  onComplete: () => void;
}

/**
 * Рендерит круглую кнопку [E] / [HOLD] с кольцевым прогресс-баром, появляющимся при первом нажатии,
 * а также необязательную невидимую зону зажатия прямо поверх подсвеченного объекта.
 * @param props Подписи, позиция, длительность удержания и обработчики.
 * @returns JSX-разметка интерактивного слоя удержания.
 */
export function GameHoldAction({
  label,
  hint,
  x,
  y,
  durationMs = 1100,
  disabled = false,
  targetZone,
  onProgressChange,
  onComplete,
}: GameHoldActionProps) {
  const isTouchInput = useIsTouchInput();
  const [progress, setProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  /** Показываем ли круговой трек прогресса (активируется при первом нажатии) */
  const [ringRevealed, setRingRevealed] = useState(false);
  /** Короткая подсказка «Удерживайте», если игрок нажал и сразу отпустил кнопку */
  const [showHoldNudge, setShowHoldNudge] = useState(false);

  const isHoldingRef = useRef(false);
  const progressRef = useRef(0);
  const completedRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number | null>(null);
  const nudgeTimerRef = useRef<number | null>(null);

  const onCompleteRef = useRef(onComplete);
  const onProgressChangeRef = useRef(onProgressChange);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    onProgressChangeRef.current = onProgressChange;
  }, [onProgressChange]);

  /** Сбрасывает таймер короткой подсказки «Удерживайте» */
  const clearNudgeTimer = useCallback(() => {
    if (nudgeTimerRef.current !== null) {
      window.clearTimeout(nudgeTimerRef.current);
      nudgeTimerRef.current = null;
    }
  }, []);

  /** Запускает или поддерживает цикл requestAnimationFrame для плавного набора и спада прогресса */
  const ensureLoop = useCallback(() => {
    if (rafRef.current !== null) {
      return;
    }

    lastFrameRef.current = null;

    const step = (timestamp: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = timestamp;
      }
      const deltaMs = Math.min(80, timestamp - lastFrameRef.current);
      lastFrameRef.current = timestamp;

      let next = progressRef.current;
      if (isHoldingRef.current && !completedRef.current) {
        next = Math.min(1, next + deltaMs / durationMs);
      } else if (!completedRef.current) {
        // При раннем отпускании плавно откатываем прогресс обратно к нулю
        next = Math.max(0, next - deltaMs / 520);
      }

      progressRef.current = next;
      setProgress(next);
      onProgressChangeRef.current?.(next);

      if (next >= 1 && !completedRef.current) {
        completedRef.current = true;
        isHoldingRef.current = false;
        setIsHolding(false);
        setShowHoldNudge(false);
        clearNudgeTimer();
        rafRef.current = null;
        onCompleteRef.current();
        return;
      }

      if (isHoldingRef.current || next > 0) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(step);
  }, [clearNudgeTimer, durationMs]);

  const startHold = useCallback(() => {
    if (disabled || completedRef.current) {
      return;
    }
    clearNudgeTimer();
    setShowHoldNudge(false);
    setRingRevealed(true);
    isHoldingRef.current = true;
    setIsHolding(true);
    ensureLoop();
  }, [clearNudgeTimer, disabled, ensureLoop]);

  const stopHold = useCallback(() => {
    if (!isHoldingRef.current) {
      return;
    }
    isHoldingRef.current = false;
    setIsHolding(false);

    // Если игрок коротко кликнул и отпустил до заполнения, оставляем кольцо видимым и кратко подсказываем
    if (!completedRef.current && progressRef.current < 1) {
      setShowHoldNudge(true);
      clearNudgeTimer();
      nudgeTimerRef.current = window.setTimeout(() => {
        setShowHoldNudge(false);
        nudgeTimerRef.current = null;
      }, 1900);
    }

    ensureLoop();
  }, [clearNudgeTimer, ensureLoop]);

  // Физическое удержание клавиш KeyE / Space (работает одинаково в RU и EN раскладках)
  useEffect(() => {
    if (disabled) {
      return undefined;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        (event.code !== 'KeyE' && event.code !== 'Space') ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey
      ) {
        return;
      }
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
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

    const handleBlur = () => {
      stopHold();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, [disabled, startHold, stopHold]);

  // Очищаем анимацию и таймеры при размонтировании
  useEffect(() => {
    return () => {
      clearNudgeTimer();
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [clearNudgeTimer]);

  const handlePointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (disabled || event.button > 0) {
      return;
    }
    event.preventDefault();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    startHold();
  };

  const handlePointerEnd = () => {
    stopHold();
  };

  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - progress);
  const showRing = ringRevealed || isHolding || progress > 0 || disabled;

  return (
    <div className="game-hold-layer" role="group" aria-label={label}>
      {/* Невидимая область зажатия прямо поверх самого подсвеченного объекта (без рамки) */}
      {targetZone && !disabled && (
        <button
          type="button"
          className="game-hold-target"
          style={{
            left: `${targetZone.x}%`,
            top: `${targetZone.y}%`,
            width: `${targetZone.width}%`,
            height: `${targetZone.height}%`,
          }}
          aria-label={targetZone.ariaLabel}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onPointerLeave={handlePointerEnd}
          onContextMenu={(event) => event.preventDefault()}
        />
      )}

      {/* Круглая кнопка удержания с крупной литерой E (или HOLD на телефоне) и проявляющимся круговым прогрессом */}
      <button
        type="button"
        className={`game-hold-radial ${isHolding ? 'game-hold-radial--holding' : ''} ${
          showRing ? 'game-hold-radial--ring-visible' : ''
        } ${showHoldNudge ? 'game-hold-radial--nudge' : ''} ${
          disabled ? 'game-hold-radial--done' : ''
        }`}
        style={{
          left: `${x}%`,
          top: `${y}%`,
        }}
        disabled={disabled}
        aria-label={`${label} — ${hint}`}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onPointerLeave={handlePointerEnd}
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
          {disabled ? 'Готово' : showHoldNudge ? 'Удерживайте' : label}
        </span>
      </button>
    </div>
  );
}
