/**
 * Универсальный контрол удержания действия (клавиши E / Пробел или длительное зажатие указателя/тапа)
 * для физических действий Акта I (сдвиг тяжёлого сундука в Сцене 6.1, установка ведра в Сцене 6.3).
 * Поддерживает работу по физическим клавишам KeyE / Space независимо от раскладки (RU/EN) и сенсорное удержание.
 */
import { useCallback, useEffect, useRef, useState } from 'react';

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
  /** Короткая подсказка управления (например, «Удерживайте E или зажмите сундук») */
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
 * Рендерит кнопку удержания (и опциональную невидимую зону зажатия поверх объекта) с плавной полосой заполнения.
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
  const [progress, setProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);

  const isHoldingRef = useRef(false);
  const progressRef = useRef(0);
  const completedRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number | null>(null);

  const onCompleteRef = useRef(onComplete);
  const onProgressChangeRef = useRef(onProgressChange);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    onProgressChangeRef.current = onProgressChange;
  }, [onProgressChange]);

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
  }, [durationMs]);

  const startHold = useCallback(() => {
    if (disabled || completedRef.current) {
      return;
    }
    isHoldingRef.current = true;
    setIsHolding(true);
    ensureLoop();
  }, [disabled, ensureLoop]);

  const stopHold = useCallback(() => {
    if (!isHoldingRef.current) {
      return;
    }
    isHoldingRef.current = false;
    setIsHolding(false);
    ensureLoop();
  }, [ensureLoop]);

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

  // Очищаем анимацию при размонтировании
  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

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

  const progressPercent = Math.round(progress * 100);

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

      {/* Интерактивная кнопка удержания с клавишей [E] и прогресс-баром */}
      <button
        type="button"
        className={`game-hold-btn ${isHolding ? 'game-hold-btn--holding' : ''} ${
          disabled ? 'game-hold-btn--done' : ''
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
            <span className="game-hold-btn__label">{label}</span>
            <span className="game-hold-btn__hint">
              {disabled ? 'Готово' : isHolding ? `Удерживайте… ${progressPercent}%` : hint}
            </span>
          </span>
        </span>
      </button>
    </div>
  );
}
