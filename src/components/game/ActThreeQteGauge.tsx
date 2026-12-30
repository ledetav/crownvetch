/**
 * Интерактивный латунно-стеклянный QTE-медальон перехвата
 * для Интерактивов #4А («Поймать окуляр!») и #4Б («Перехватить кассету!») Акта III.
 * Располагается прямо поверх сцены без затемняющей модальной рамки.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { createQteBrassTexture, renderQteGauge } from '../../utils/qteGaugeRenderer';
import {
  playVernierLockSound,
  playVernierTickSound,
} from '../../utils/vernierInstrumentRenderer';

/** Длительность QTE-таймера (3.5 секунды) */
const QTE_DURATION_MS = 3500;
/** Количество быстрых нажатий для успешного перехвата */
const QTE_REQUIRED_HITS = 10;

/**
 * Рендерит QTE-медальон быстрого перехвата (#4А и #4Б).
 * @param props Заголовок действия и колбэк исхода (поймано / упущено).
 * @returns JSX-разметка QTE-оверлея.
 */
export function ActThreeQteOverlay({
  label,
  onResolve,
}: {
  label: string;
  onResolve: (caught: boolean) => void;
}) {
  const [hits, setHits] = useState(0);
  const [remainingMs, setRemainingMs] = useState(QTE_DURATION_MS);
  const [resolved, setResolved] = useState<boolean | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const texRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const pulseRef = useRef(0);
  const hitsRef = useRef(0);
  const hoveredRef = useRef(false);
  const resolvedRef = useRef<boolean | null>(null);
  const onResolveRef = useRef(onResolve);

  useEffect(() => {
    onResolveRef.current = onResolve;
  }, [onResolve]);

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

  const triggerHit = useCallback(() => {
    if (resolvedRef.current !== null) return;
    ensureAudioContext();
    const next = hitsRef.current + 1;
    hitsRef.current = next;
    pulseRef.current = 1;
    setHits(next);
    playVernierTickSound(audioCtxRef.current, 880 + (next / QTE_REQUIRED_HITS) * 520);

    if (next >= QTE_REQUIRED_HITS) {
      resolvedRef.current = true;
      setResolved(true);
      playVernierLockSound(audioCtxRef.current);
      window.setTimeout(() => onResolveRef.current(true), 240);
    }
  }, [ensureAudioContext]);

  // Клавиатурное управление (частое нажатие E или Пробела)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return;
      if (event.code === 'KeyE' || event.code === 'Space') {
        event.preventDefault();
        triggerHit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [triggerHit]);

  // Анимационный цикл обратного отсчёта и отрисовки латунного медальона
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;
    if (!texRef.current) {
      texRef.current = createQteBrassTexture(512);
    }

    let rafId = 0;
    const startTs = performance.now();
    let prevTs = startTs;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - prevTs) / 1000);
      prevTs = now;
      pulseRef.current = Math.max(0, pulseRef.current - dt * 6.5);

      const elapsed = now - startTs;
      const left = Math.max(0, QTE_DURATION_MS - elapsed);
      if (resolvedRef.current === null) {
        setRemainingMs(left);
        if (left <= 0) {
          resolvedRef.current = false;
          setResolved(false);
          window.setTimeout(() => onResolveRef.current(false), 180);
        }
      }

      renderQteGauge(ctx, texRef.current!, {
        timeRatio: left / QTE_DURATION_MS,
        hitRatio: hitsRef.current / QTE_REQUIRED_HITS,
        pulse: pulseRef.current,
        hovered: hoveredRef.current,
        resolved: resolvedRef.current,
        time: elapsed / 1000,
      });

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <section className="act3-qte-stage" aria-label={label}>
      <div className="act3-qte-mount">
        <canvas
          ref={canvasRef}
          width={640}
          height={640}
          className="act3-qte-canvas"
          role="button"
          tabIndex={0}
          aria-label={`${label} — нажимайте E или кликайте`}
          onPointerEnter={() => {
            hoveredRef.current = true;
          }}
          onPointerLeave={() => {
            hoveredRef.current = false;
          }}
          onPointerDown={(e) => {
            e.preventDefault();
            triggerHit();
          }}
        />
      </div>

      <div className="act3-prism-controls">
        <span className="act3-prism-controls__status">
          {resolved === true
            ? 'Перехвачено!'
            : `${label} · Быстро жмите E или кликайте (${hits}/${QTE_REQUIRED_HITS}) · ${(
                remainingMs / 1000
              ).toFixed(1)}с`}
        </span>
      </div>
    </section>
  );
}
