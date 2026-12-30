/**
 * Набор интерактивных мини-игр Акта III:
 * - #3А (Сцена 5.3): латунный нониус («42° 30' + 2° 15' → 44° 45'», допуск ±5');
 * - #3Б (Сцена 5.4): пятнашки 3×3 «Оптический уловитель» со стартовым пресетом [2,3,6,1,0,4,7,5,8],
 *   сбросом и BFS-подсказкой Вязеля после 20 ходов;
 * - #3В (Сцена 5.5): закручивание прижимного винта по кругу (3 полных оборота по часовой стрелке)
 *   + фоллбэк удержанием клавиши E;
 * - #4А / #4Б (Сцены 6 и 8.1): QTE-перехват (таймер 3.5 сек, частое нажатие E / клик);
 * - #5А (Сцена 10): «Чернильная черта» — проведение зажатым курсором/пальцем поперёк мокрой строки.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { DiaryInkblotGraphic } from './DiaryInkblotGraphic';

// Интерактивы #3А (нониус), #3Б (коробочка линз) и #3В (прижимной винт) вынесены в отдельные модули
export { ActThreeVernierMinigame } from './ActThreeVernierDial';
export { ActThreePrismPuzzleMinigame } from './ActThreePrismBox';
export { ActThreeScrewMinigame } from './ActThreeScrewDial';

// ============================================================================
// ИНТЕРАКТИВЫ #4А / #4Б — QTE-перехват (окуляр в Сцене 6 и кассета в Сцене 8.1)
// ============================================================================

/** Свойства универсального QTE-перехвата с таймером и быстрым нажатием E / клик */
export interface ActThreeQteOverlayProps {
  /** Заголовок действия («Поймать окуляр!» или «Перехватить кассету!») */
  label: string;
  /** Длительность таймера QTE в миллисекундах (по умолчанию 3600 мс) */
  durationMs?: number;
  /** Сколько быстрых нажатий нужно для перехвата (по умолчанию 7) */
  targetPresses?: number;
  /** Колбэк завершения QTE с флагом успеха (true = поймал, false = упустил) */
  onResolve: (caught: boolean) => void;
}

/**
 * Рендерит полосу таймера QTE и кнопку быстрого нажатия E / клик.
 * @param props Заголовок, таймер, порог нажатий и колбэк исхода.
 * @returns JSX-разметка QTE-интерактива #4А или #4Б.
 */
export function ActThreeQteOverlay({
  label,
  durationMs = 3600,
  targetPresses = 7,
  onResolve,
}: ActThreeQteOverlayProps) {
  const [presses, setPresses] = useState(0);
  const [timeRatio, setTimeRatio] = useState(1);
  const resolvedRef = useRef(false);
  const onResolveRef = useRef(onResolve);

  useEffect(() => {
    onResolveRef.current = onResolve;
  }, [onResolve]);

  const registerPress = useCallback(() => {
    if (resolvedRef.current) {
      return;
    }
    setPresses((prev) => {
      const next = prev + 1;
      if (next >= targetPresses && !resolvedRef.current) {
        resolvedRef.current = true;
        window.setTimeout(() => onResolveRef.current(true), 140);
      }
      return next;
    });
  }, [targetPresses]);

  // Отсчёт таймера QTE
  useEffect(() => {
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      if (resolvedRef.current) {
        return;
      }
      const remaining = Math.max(0, 1 - (now - start) / durationMs);
      setTimeRatio(remaining);
      if (remaining <= 0) {
        resolvedRef.current = true;
        onResolveRef.current(false);
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [durationMs]);

  // Быстрое нажатие клавиши KeyE или Space
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.repeat ||
        (event.code !== 'KeyE' && event.code !== 'Space') ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey
      ) {
        return;
      }
      event.preventDefault();
      registerPress();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [registerPress]);

  const chargePercent = Math.min(100, Math.round((presses / targetPresses) * 100));

  return (
    <section className="act3-qte" role="alertdialog" aria-label={label}>
      <div className="act3-qte__timer-track" aria-hidden="true">
        <div className="act3-qte__timer-fill" style={{ transform: `scaleX(${timeRatio})` }} />
      </div>

      <button type="button" className="act3-qte__btn" onClick={registerPress}>
        <span className="game-hold-btn__key" aria-hidden="true">
          E
        </span>
        <span className="act3-qte__copy">
          <span className="act3-qte__label">{label}</span>
          <span className="act3-qte__hint">Нажимайте быстро E или кликайте · {chargePercent}%</span>
        </span>
      </button>

      <div className="act3-qte__charge-track" aria-hidden="true">
        <div
          className="act3-qte__charge-fill"
          style={{ width: `${chargePercent}%` }}
        />
      </div>
    </section>
  );
}

// ============================================================================
// ИНТЕРАКТИВ #5А — «Чернильная черта» (Сцена 10)
// ============================================================================

/**
 * Рендерит интерактив проведения зажатым курсором/пальцем поперёк мокрой строки в дневнике
 * (плюс доступный фоллбэк кнопкой/клавишей E).
 * @param props Колбэк завершения размазывания чернил.
 * @returns JSX-разметка интерактива #5А.
 */
export function ActThreeInkSmudgeMinigame({ onComplete }: { onComplete: () => void }) {
  const [coverage, setCoverage] = useState(0);
  const [drawing, setDrawing] = useState(false);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const maxRatioRef = useRef(0);
  const completedRef = useRef(false);

  const commitCoverage = useCallback(
    (ratio: number) => {
      if (completedRef.current) {
        return;
      }
      const next = Math.max(maxRatioRef.current, Math.min(1, ratio));
      maxRatioRef.current = next;
      setCoverage(next);
      if (next >= 0.88 && !completedRef.current) {
        completedRef.current = true;
        setCoverage(1);
        window.setTimeout(() => onComplete(), 280);
      }
    },
    [onComplete],
  );

  const updateFromPointer = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) {
      return;
    }
    const ratio = (clientX - rect.left) / rect.width;
    commitCoverage(ratio);
  };

  return (
    <section className="act3-minigame-card act3-smudge" aria-label="Чернильная черта поверх мокрой строки">
      <div className="act3-minigame-card__memo">
        <span className="act3-minigame-card__tag">Чернильная черта · 25 ноября 1859</span>
        <p className="act3-minigame-card__formula">
          Проведите зажатым курсором или пальцем слева направо поперёк мокрой строки в дневнике
        </p>
      </div>

      <div
        ref={trackRef}
        className={`act3-smudge__strip ${drawing ? 'act3-smudge__strip--drawing' : ''}`}
        onPointerDown={(event) => {
          if (event.button > 0) {
            return;
          }
          event.preventDefault();
          event.currentTarget.setPointerCapture?.(event.pointerId);
          setDrawing(true);
          updateFromPointer(event.clientX);
        }}
        onPointerMove={(event) => {
          if (!drawing) {
            return;
          }
          updateFromPointer(event.clientX);
        }}
        onPointerUp={() => setDrawing(false)}
        onPointerCancel={() => setDrawing(false)}
      >
        <span className="act3-smudge__line-text">Сегодня я наконец-то смогу завершить—</span>
        <span
          className="act3-smudge__ink"
          style={{ clipPath: `inset(0 ${Math.max(0, Math.round((1 - coverage) * 100))}% 0 0)` }}
          aria-hidden="true"
        >
          <DiaryInkblotGraphic className="act3-smudge__ink-graphic" />
        </span>
      </div>

      <button
        type="button"
        className="act-diary-nav-btn"
        onClick={() => commitCoverage(1)}
      >
        Перечеркнуть строку (клавиатура)
      </button>
    </section>
  );
}
