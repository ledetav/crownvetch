/**
 * Интерактивный латунный прижимной винт на корпусе оптической кассеты
 * (Интерактив #3В, Сцена 5.5 Акта III: 3 полных оборота по часовой стрелке + удержание E).
 * Располагается прямо на расчищенном верстаке 1859 года без затемняющей модальной рамки.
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
  createScrewTextures,
  renderClampingScrew,
  type ScrewTextureSet,
} from '../../utils/screwRenderer';
import {
  playVernierLockSound,
  playVernierTickSound,
} from '../../utils/vernierInstrumentRenderer';

/** Требуемый суммарный угол поворота по часовой стрелке: 3 полных оборота = 1080° */
const SCREW_TARGET_DEGREES = 1080;

/**
 * Рендерит интерактив закручивания латунного прижимного винта прямо на верстаке (Сцена 5.5).
 * @param props Колбэк полной затяжки винта.
 * @returns JSX-разметка интерактива #3В.
 */
export function ActThreeScrewMinigame({ onComplete }: { onComplete: () => void }) {
  const [angleDeg, setAngleDeg] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [locked, setLocked] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const texturesRef = useRef<ScrewTextureSet | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const lastAngleRadRef = useRef<number | null>(null);
  const lastTickStepRef = useRef(0);
  const holdKeyRef = useRef(false);
  const stateRef = useRef({ angleDeg, hovered, dragging, locked });

  stateRef.current = { angleDeg, hovered, dragging, locked };

  const ensureAudioContext = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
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

  /** Добавляет положительный поворот по часовой стрелке и издаёт металлический щелчок */
  const advanceScrew = useCallback((deltaDeg: number) => {
    if (deltaDeg <= 0 || stateRef.current.locked) return;
    setAngleDeg((prev) => {
      const next = Math.min(SCREW_TARGET_DEGREES, prev + deltaDeg);
      const step = Math.floor(next / 30);
      if (step !== lastTickStepRef.current) {
        lastTickStepRef.current = step;
        playVernierTickSound(audioCtxRef.current, 740 + (next / SCREW_TARGET_DEGREES) * 320);
      }
      return next;
    });
  }, []);

  // Фиксация винта при достижении 3 полных оборотов (1080°)
  useEffect(() => {
    if (angleDeg < SCREW_TARGET_DEGREES || locked) return undefined;
    const timer = window.setTimeout(() => {
      setLocked(true);
      setDragging(false);
      holdKeyRef.current = false;
      playVernierLockSound(audioCtxRef.current);
      window.setTimeout(() => {
        onComplete();
      }, 600);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [angleDeg, locked, onComplete]);

  // Фоллбэк затяжки винта удержанием клавиши E или Пробела
  useEffect(() => {
    if (locked) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code === 'KeyE' || event.code === 'Space') {
        event.preventDefault();
        ensureAudioContext();
        holdKeyRef.current = true;
        setDragging(true);
      }
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.code === 'KeyE' || event.code === 'Space') {
        holdKeyRef.current = false;
        setDragging(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [ensureAudioContext, locked]);

  // Анимационный цикл отрисовки + плавное закручивание при удержании E
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;
    if (!texturesRef.current) {
      texturesRef.current = createScrewTextures();
    }

    let rafId = 0;
    const startTs = performance.now();
    let prevTs = startTs;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - prevTs) / 1000);
      prevTs = now;

      if (holdKeyRef.current && !stateRef.current.locked) {
        advanceScrew(dt * 360);
      }

      const s = stateRef.current;
      renderClampingScrew(ctx, texturesRef.current!, {
        angleDeg: s.angleDeg,
        targetDeg: SCREW_TARGET_DEGREES,
        hovered: s.hovered,
        dragging: s.dragging,
        locked: s.locked,
        time: (now - startTs) / 1000,
      });

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [advanceScrew]);

  const getPointerAngle = (event: ReactPointerEvent<HTMLCanvasElement>): number => {
    const canvas = canvasRef.current;
    if (!canvas) return 0;
    const rect = canvas.getBoundingClientRect();
    return Math.atan2(
      event.clientY - (rect.top + rect.height / 2),
      event.clientX - (rect.left + rect.width / 2),
    );
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (locked) return;
    ensureAudioContext();
    lastAngleRadRef.current = getPointerAngle(event);
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!dragging || locked || lastAngleRadRef.current === null) return;
    const currentRad = getPointerAngle(event);
    let deltaRad = currentRad - lastAngleRadRef.current;
    if (deltaRad > Math.PI) deltaRad -= Math.PI * 2;
    if (deltaRad < -Math.PI) deltaRad += Math.PI * 2;
    lastAngleRadRef.current = currentRad;
    if (deltaRad > 0) {
      advanceScrew((deltaRad * 180) / Math.PI);
    }
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    setDragging(false);
    lastAngleRadRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handleWheel = (event: ReactWheelEvent<HTMLCanvasElement>) => {
    if (locked) return;
    ensureAudioContext();
    if (event.deltaY !== 0) {
      advanceScrew(24);
    }
  };

  const turns = (angleDeg / 360).toFixed(1);

  return (
    <section className="act3-screw-stage" aria-label="Закручивание прижимного винта кассеты">
      <div className="act3-screw-mount">
        <canvas
          ref={canvasRef}
          width={920}
          height={920}
          className={`act3-screw-canvas ${dragging ? 'act3-screw-canvas--grabbing' : ''}`}
          role="application"
          aria-label="Латунный прижимной винт оптической кассеты"
          onPointerEnter={() => setHovered(true)}
          onPointerLeave={() => setHovered(false)}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onWheel={handleWheel}
        />
      </div>

      {/* Компактная плашка состояния снизу */}
      <div className="act3-prism-controls">
        <span className="act3-prism-controls__status">
          {locked
            ? 'Прижимной винт затянут намертво!'
            : `Вращайте винт по часовой стрелке или зажмите E · Оборотов: ${turns} / 3.0`}
        </span>
        <button
          type="button"
          className="act3-prism-btn"
          disabled={locked}
          onPointerDown={() => {
            ensureAudioContext();
            holdKeyRef.current = true;
            setDragging(true);
          }}
          onPointerUp={() => {
            holdKeyRef.current = false;
            setDragging(false);
          }}
          onPointerLeave={() => {
            holdKeyRef.current = false;
            setDragging(false);
          }}
          onPointerCancel={() => {
            holdKeyRef.current = false;
            setDragging(false);
          }}
        >
          Крутить (E)
        </button>
      </div>
    </section>
  );
}
