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

// Интерактивы #3А (круглый нониус) и #3Б (деревянно-латунная коробочка линз) вынесены в отдельные модули
export { ActThreeVernierMinigame } from './ActThreeVernierDial';
export { ActThreePrismPuzzleMinigame } from './ActThreePrismBox';

// ============================================================================
// ИНТЕРАКТИВ #3В — Закручивание прижимного винта по кругу (3 оборота + E)
// ============================================================================

/** Требуемый суммарный угол поворота по часовой стрелке: 3 полных оборота = 1080° */
const SCREW_TARGET_DEGREES = 1080;

/**
 * Рендерит интерактив закручивания латунного прижимного винта по кругу (Сцена 5.5).
 * Прогресс не сбрасывается при отпускании; также работает фоллбэк удержанием клавиши E.
 * @param props Колбэк полной затяжки винта.
 * @returns JSX-разметка интерактива #3В.
 */
export function ActThreeScrewMinigame({ onComplete }: { onComplete: () => void }) {
  const [angleDeg, setAngleDeg] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [holdingKey, setHoldingKey] = useState(false);

  const wheelRef = useRef<HTMLDivElement | null>(null);
  const lastPointerAngleRef = useRef<number | null>(null);
  const angleRef = useRef(0);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const addRotation = useCallback((deltaDeg: number) => {
    if (completedRef.current || deltaDeg <= 0) {
      return;
    }
    const next = Math.min(SCREW_TARGET_DEGREES, angleRef.current + deltaDeg);
    angleRef.current = next;
    setAngleDeg(next);
    if (next >= SCREW_TARGET_DEGREES && !completedRef.current) {
      completedRef.current = true;
      setDragging(false);
      setHoldingKey(false);
      window.setTimeout(() => onCompleteRef.current(), 260);
    }
  }, []);

  /** Вычисляет полярный угол указателя относительно центра винта */
  const getPointerAngle = (clientX: number, clientY: number): number | null => {
    const rect = wheelRef.current?.getBoundingClientRect();
    if (!rect) {
      return null;
    }
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
  };

  // Фоллбэк для клавиатуры / тачпада: удержание клавиши E плавно вращает винт по часовой стрелке
  useEffect(() => {
    let rafId: number | null = null;
    let lastTs: number | null = null;

    const stepKeyHold = (ts: number) => {
      if (lastTs === null) {
        lastTs = ts;
      }
      const dt = Math.min(80, ts - lastTs);
      lastTs = ts;
      addRotation((dt / 1000) * 420);
      if (!completedRef.current) {
        rafId = requestAnimationFrame(stepKeyHold);
      }
    };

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
      if (rafId === null && !completedRef.current) {
        setHoldingKey(true);
        lastTs = null;
        rafId = requestAnimationFrame(stepKeyHold);
      }
    };

    const stopKeyHold = () => {
      setHoldingKey(false);
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.code === 'KeyE' || event.code === 'Space') {
        stopKeyHold();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', stopKeyHold);
    return () => {
      stopKeyHold();
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', stopKeyHold);
    };
  }, [addRotation]);

  const progress = Math.min(1, angleDeg / SCREW_TARGET_DEGREES);
  const circumference = 2 * Math.PI * 102;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <section className="act3-minigame-card act3-screw" aria-label="Затяжка прижимного винта">
      <div className="act3-minigame-card__memo">
        <span className="act3-minigame-card__tag">Прижимной винт оптической кассеты</span>
        <p className="act3-minigame-card__formula">
          Ведите курсором по часовой стрелке (3 оборота) или удерживайте клавишу <strong>E</strong> ·{' '}
          <strong>{Math.round(progress * 100)}%</strong>
        </p>
      </div>

      <div
        ref={wheelRef}
        className={`act3-screw__dial ${dragging || holdingKey ? 'act3-screw__dial--active' : ''}`}
        onPointerDown={(event) => {
          if (completedRef.current || event.button > 0) {
            return;
          }
          event.preventDefault();
          event.currentTarget.setPointerCapture?.(event.pointerId);
          setDragging(true);
          lastPointerAngleRef.current = getPointerAngle(event.clientX, event.clientY);
        }}
        onPointerMove={(event) => {
          if (!dragging || completedRef.current) {
            return;
          }
          const currentAngle = getPointerAngle(event.clientX, event.clientY);
          if (currentAngle === null || lastPointerAngleRef.current === null) {
            lastPointerAngleRef.current = currentAngle;
            return;
          }
          let diff = currentAngle - lastPointerAngleRef.current;
          if (diff < -180) {
            diff += 360;
          } else if (diff > 180) {
            diff -= 360;
          }
          lastPointerAngleRef.current = currentAngle;
          if (diff > 0 && diff < 90) {
            addRotation(diff);
          }
        }}
        onPointerUp={() => {
          setDragging(false);
          lastPointerAngleRef.current = null;
        }}
        onPointerCancel={() => {
          setDragging(false);
          lastPointerAngleRef.current = null;
        }}
      >
        <svg className="act3-screw__svg" viewBox="0 0 240 240" aria-hidden="true">
          <circle cx="120" cy="120" r="102" fill="none" stroke="rgba(234,226,208,0.16)" strokeWidth="10" />
          <circle
            cx="120"
            cy="120"
            r="102"
            fill="none"
            stroke="#e8be67"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            transform="rotate(-90 120 120)"
          />
          {/* Стрелка-подсказка по часовой стрелке */}
          <path
            d="M120 34 A86 86 0 0 1 194 76"
            fill="none"
            stroke="rgba(120, 200, 216, 0.72)"
            strokeWidth="2.5"
            strokeDasharray="6 4"
          />
          <polygon points="198,82 184,78 195,66" fill="#78c8d8" />
          {/* Вращающаяся латунная головка винта */}
          <g transform={`rotate(${angleDeg} 120 120)`}>
            <circle cx="120" cy="120" r="68" fill="#8b6931" stroke="#e4bc69" strokeWidth="5" />
            <circle cx="120" cy="120" r="56" fill="#6f5223" stroke="#b99047" strokeWidth="2" />
            <rect x="64" y="111" width="112" height="18" rx="4" fill="#2d200e" />
            <circle cx="120" cy="78" r="5" fill="#f5dda4" />
          </g>
        </svg>
      </div>
    </section>
  );
}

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
