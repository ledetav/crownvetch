/**
 * Интерактивный круглый латунный нониус с тремя поворотными шкалами и сводящимися
 * стеклянными линзами в окуляре (Интерактив #3А, Сцена 5.3 Акта III).
 * Располагается прямо на чистом деревянном верстаке 1859 года без модальной рамки.
 * Поддерживает вращение колец перетаскиванием мыши/пальца, колёсиком и клавиатурой.
 */
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from 'react';
import {
  createVernierTextures,
  evaluateVernierAlignment,
  hitTestVernierRing,
  playVernierLockSound,
  playVernierTickSound,
  renderVernierInstrument,
  type VernierRingIndex,
  type VernierTextureSet,
} from '../../utils/vernierInstrumentRenderer';

/** Свойства интерактива калибровки латунного нониуса */
export interface ActThreeVernierMinigameProps {
  /** Колбэк завершения интерактива после сведения оптической оси и щелчка фиксатора */
  onComplete: () => void;
}

/** Ограничивает значение в заданном интервале */
function clampValue(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/** Нормализует циклическую величину в полуинтервал [0, period) */
function wrapValue(value: number, period: number): number {
  return ((value % period) + period) % period;
}

/**
 * Вычисляет кратчайшую разницу углов в радианах (в диапазоне [-PI, PI]).
 * @param current Текущий угол курсора относительно центра прибора.
 * @param previous Предыдущий угол курсора.
 * @returns Угловое смещение со знаком.
 */
function shortestAngleDelta(current: number, previous: number): number {
  let delta = current - previous;
  while (delta > Math.PI) delta -= Math.PI * 2;
  while (delta < -Math.PI) delta += Math.PI * 2;
  return delta;
}

/**
 * Рендерит интерактив калибровки круглого латунного нониуса прямо на верстаке (Сцена 5.3).
 * @param props Колбэк фиксации прибора при совпадении всех трёх колец и линз.
 * @returns JSX-разметка интерактива #3А.
 */
export function ActThreeVernierMinigame({ onComplete }: ActThreeVernierMinigameProps) {
  // Стартовое расстроенное положение трёх колец (цель: 44°, 45', +2° 15' = 135')
  const [deg, setDeg] = useState(41.8);
  const [min, setMin] = useState(12.0);
  const [refMin, setRefMin] = useState(42.0);
  const [hoveredRing, setHoveredRing] = useState<VernierRingIndex | -1>(-1);
  const [activeRing, setActiveRing] = useState<VernierRingIndex>(0);
  const [draggingRing, setDraggingRing] = useState<VernierRingIndex | -1>(-1);
  const [locked, setLocked] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const texturesRef = useRef<VernierTextureSet | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const lastAngleRef = useRef(0);
  const lastTickBucketRef = useRef<Record<VernierRingIndex, number>>({ 0: 0, 1: 0, 2: 0 });
  const stateRef = useRef({
    deg,
    min,
    refMin,
    hoveredRing,
    activeRing,
    draggingRing,
    locked,
  });

  stateRef.current = {
    deg,
    min,
    refMin,
    hoveredRing,
    activeRing,
    draggingRing,
    locked,
  };

  const alignment = evaluateVernierAlignment(deg, min, refMin);

  /** Безопасно инициализирует Web Audio контекст по первому действию пользователя */
  const ensureAudioContext = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') {
      return null;
    }
    if (!audioCtxRef.current) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtor) {
        try {
          audioCtxRef.current = new AudioCtor();
        } catch {
          return null;
        }
      }
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      void audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  }, []);

  /** Издаёт тактильный щелчок при переходе кольца через деление шкалы */
  const triggerTickIfCrossed = useCallback(
    (ring: VernierRingIndex, nextVal: number) => {
      const step = ring === 0 ? 0.25 : ring === 1 ? 2.5 : 7.5;
      const bucket = Math.floor(nextVal / step);
      if (bucket !== lastTickBucketRef.current[ring]) {
        lastTickBucketRef.current[ring] = bucket;
        const pitch = ring === 0 ? 960 : ring === 1 ? 1240 : 1480;
        playVernierTickSound(audioCtxRef.current, pitch);
      }
    },
    [],
  );

  /** Применяет угловое смещение (в радианах) к выбранному кольцу */
  const rotateRingByAngle = useCallback(
    (ring: VernierRingIndex, angleDeltaRad: number) => {
      if (stateRef.current.locked) {
        return;
      }
      if (ring === 0) {
        // Один полный оборот внешнего кольца = 12° (диапазон 39°..50°)
        setDeg((prev) => {
          const next = clampValue(prev - (angleDeltaRad / (Math.PI * 2)) * 12, 39.0, 50.0);
          triggerTickIfCrossed(0, next);
          return next;
        });
      } else if (ring === 1) {
        // Один полный оборот среднего кольца = 60 угловых минут
        setMin((prev) => {
          const next = wrapValue(prev - (angleDeltaRad / (Math.PI * 2)) * 60, 60);
          triggerTickIfCrossed(1, next);
          return next;
        });
      } else {
        // Один полный оборот внутреннего кольца = 240 угловых минут (+0°..+4°)
        setRefMin((prev) => {
          const next = wrapValue(prev - (angleDeltaRad / (Math.PI * 2)) * 240, 240);
          triggerTickIfCrossed(2, next);
          return next;
        });
      }
    },
    [triggerTickIfCrossed],
  );

  // Анимационный цикл отрисовки латунного прибора с лёгким свечным мерцанием
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return undefined;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return undefined;
    }
    if (!texturesRef.current) {
      texturesRef.current = createVernierTextures();
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    const startTs = performance.now();

    const drawFrame = (now: number) => {
      const s = stateRef.current;
      const elapsedSec = reducedMotion ? 0 : (now - startTs) / 1000;
      renderVernierInstrument(ctx, texturesRef.current!, {
        deg: s.deg,
        min: s.min,
        ref: s.refMin,
        hoveredRing: s.hoveredRing,
        activeRing: s.draggingRing !== -1 ? s.draggingRing : s.activeRing,
        time: elapsedSec,
        lockProgress: s.locked ? 1 : 0,
      });
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame(startTs);
    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(drawFrame);
    }

    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  // При reduced-motion перерисовываем кадр синхронно при каждом изменении колец
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || !texturesRef.current) {
      return;
    }
    renderVernierInstrument(ctx, texturesRef.current, {
      deg,
      min,
      ref: refMin,
      hoveredRing,
      activeRing: draggingRing !== -1 ? draggingRing : activeRing,
      time: 0,
      lockProgress: locked ? 1 : 0,
    });
  }, [activeRing, deg, draggingRing, hoveredRing, locked, min, refMin]);

  // Автоматическая фиксация прибора, когда все 3 кольца и линзы сведены в центр
  useEffect(() => {
    if (!alignment.allOk || locked) {
      return undefined;
    }
    const timer = window.setTimeout(() => {
      setLocked(true);
      setDraggingRing(-1);
      playVernierLockSound(audioCtxRef.current);
      // Даём игроку увидеть сфокусированную дифракционную звезду 650 мс перед переходом
      window.setTimeout(() => {
        onComplete();
      }, 650);
    }, 320);

    return () => window.clearTimeout(timer);
  }, [alignment.allOk, locked, onComplete]);

  // Клавиатурное управление: 1/2/3 или Tab переключают кольцо, стрелки вращают
  useEffect(() => {
    if (locked) {
      return undefined;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === '1') {
        setActiveRing(0);
      } else if (event.key === '2') {
        setActiveRing(1);
      } else if (event.key === '3') {
        setActiveRing(2);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        ensureAudioContext();
        rotateRingByAngle(stateRef.current.activeRing, 0.085);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        ensureAudioContext();
        rotateRingByAngle(stateRef.current.activeRing, -0.085);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [ensureAudioContext, locked, rotateRingByAngle]);

  /** Вычисляет угол и нормированный радиус точки курсора относительно центра холста */
  const getPointerPolar = (event: ReactPointerEvent<HTMLCanvasElement> | ReactWheelEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return { angle: 0, normDist: 2 };
    }
    const rect = canvas.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    const baseRadius = rect.width * 0.428;
    return {
      angle: Math.atan2(dy, dx),
      normDist: Math.hypot(dx, dy) / baseRadius,
    };
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (locked) {
      return;
    }
    const { angle, normDist } = getPointerPolar(event);
    const hit = hitTestVernierRing(normDist);
    if (hit === -1) {
      return;
    }
    ensureAudioContext();
    setActiveRing(hit);
    setDraggingRing(hit);
    lastAngleRef.current = angle;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const { angle, normDist } = getPointerPolar(event);
    if (draggingRing !== -1 && !locked) {
      const delta = shortestAngleDelta(angle, lastAngleRef.current);
      lastAngleRef.current = angle;
      rotateRingByAngle(draggingRing, delta);
      return;
    }
    const hit = hitTestVernierRing(normDist);
    if (hit !== hoveredRing) {
      setHoveredRing(hit);
    }
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (draggingRing !== -1) {
      setDraggingRing(-1);
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    }
  };

  const handleWheel = (event: ReactWheelEvent<HTMLCanvasElement>) => {
    if (locked) {
      return;
    }
    const { normDist } = getPointerPolar(event);
    const hit = hitTestVernierRing(normDist);
    const targetRing = hit !== -1 ? hit : activeRing;
    ensureAudioContext();
    setActiveRing(targetRing);
    const dir = event.deltaY > 0 ? -1 : 1;
    rotateRingByAngle(targetRing, dir * 0.06);
  };

  const displayDeg = Math.round(deg);
  const displayMin = Math.round(min) % 60;
  const refWholeDeg = Math.floor(refMin / 60);
  const refRemMin = Math.round(refMin % 60) % 60;

  return (
    <section className="act3-vernier-stage" aria-label="Калибровка латунного нониуса">
      {/* Состаренная рукописная памятка из дневника Вязеля на левом краю верстака */}
      <aside className="act3-vernier-memo">
        <span className="act3-vernier-memo__tag">Памятка из дневника Вязеля</span>
        <p className="act3-vernier-memo__line">Склонение: 42° 30&apos;</p>
        <p className="act3-vernier-memo__line">Рефракция: +2° 15&apos;</p>
        <div className="act3-vernier-memo__target">
          Выставить на кольцах:
          <br />
          <strong>44°</strong> · <strong>45&apos;</strong> · <strong>+2° 15&apos;</strong>
          <br />и свести линзы в окуляре
        </div>
      </aside>

      {/* Круглый латунный прибор прямо на деревянном верстаке */}
      <div className="act3-vernier-instrument">
        <canvas
          ref={canvasRef}
          width={1120}
          height={1120}
          className={`act3-vernier-canvas ${
            draggingRing !== -1
              ? 'act3-vernier-canvas--grabbing'
              : hoveredRing !== -1
                ? 'act3-vernier-canvas--grab'
                : ''
          }`}
          role="application"
          aria-label="Круглый латунный нониус с тремя поворотными кольцами и оптическим окуляром"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={() => setHoveredRing(-1)}
          onWheel={handleWheel}
        />
      </div>

      {/* Компактная латунно-тёмная табличка текущих показаний снизу */}
      <div className="act3-vernier-readout">
        <button
          type="button"
          className={`act3-vernier-metric ${
            alignment.degOk ? 'act3-vernier-metric--ok' : ''
          } ${activeRing === 0 && !locked ? 'act3-vernier-metric--active' : ''}`}
          onClick={() => setActiveRing(0)}
        >
          <span className="act3-vernier-metric__label">Градусы</span>
          <span className="act3-vernier-metric__value">{displayDeg}°</span>
        </button>

        <div className="act3-vernier-divider" aria-hidden="true" />

        <button
          type="button"
          className={`act3-vernier-metric ${
            alignment.minOk ? 'act3-vernier-metric--ok' : ''
          } ${activeRing === 1 && !locked ? 'act3-vernier-metric--active' : ''}`}
          onClick={() => setActiveRing(1)}
        >
          <span className="act3-vernier-metric__label">Минуты</span>
          <span className="act3-vernier-metric__value">
            {String(displayMin).padStart(2, '0')}&apos;
          </span>
        </button>

        <div className="act3-vernier-divider" aria-hidden="true" />

        <button
          type="button"
          className={`act3-vernier-metric ${
            alignment.refOk ? 'act3-vernier-metric--ok' : ''
          } ${activeRing === 2 && !locked ? 'act3-vernier-metric--active' : ''}`}
          onClick={() => setActiveRing(2)}
        >
          <span className="act3-vernier-metric__label">Рефракция</span>
          <span className="act3-vernier-metric__value">
            +{refWholeDeg}° {String(refRemMin).padStart(2, '0')}&apos;
          </span>
        </button>

        <div className="act3-vernier-divider" aria-hidden="true" />

        <span
          className={`act3-vernier-readout__status ${
            alignment.allOk || locked ? 'act3-vernier-readout__status--ok' : ''
          }`}
        >
          {locked || alignment.allOk
            ? 'Оптическая ось сведена! Прибор откалиброван.'
            : 'Вращайте кольца, сводя линзы в центр окуляра'}
        </span>
      </div>
    </section>
  );
}
