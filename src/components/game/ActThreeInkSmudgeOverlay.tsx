/**
 * Интерактив #5А «Чернильная черта» (Сцена 10 Акта III).
 * Позволяет провести зажатым курсором или пальцем прямо по открытому дневнику на верстаке,
 * оставляя живой текстурированный влажный чернильный мазок поперёк страницы (без тёмного модального окна).
 */
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';

/** Координаты направляющей линии мазка прямо по раскрытым страницам дневника (на холсте 1280×720) */
const SMEAR_START = { x: 430, y: 392 };
const SMEAR_END = { x: 805, y: 292 };

/**
 * Рендерит интерактив размазывания чернил прямо поверх раскрытой тетради на верстаке.
 * @param props Колбэк завершения размазывания.
 * @returns JSX-разметка интерактива #5А.
 */
export function ActThreeInkSmudgeMinigame({ onComplete }: { onComplete: () => void }) {
  const [coverage, setCoverage] = useState(0);
  const [drawing, setDrawing] = useState(false);
  const [done, setDone] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const maxCoverageRef = useRef(0);
  const doneRef = useRef(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  /** Рисует влажный текстурированный мазок чернил между двумя точками на холсте */
  const drawSmearSegment = useCallback(
    (from: { x: number; y: number }, to: { x: number; y: number }) => {
      const ctx = canvasRef.current?.getContext('2d');
      if (!ctx) return;

      const dist = Math.hypot(to.x - from.x, to.y - from.y);
      const steps = Math.max(1, Math.ceil(dist / 6));

      for (let i = 0; i <= steps; i += 1) {
        const t = i / steps;
        const x = from.x + (to.x - from.x) * t;
        const y = from.y + (to.y - from.y) * t;

        // Основной широкий мазок лапой с неровной кромкой
        const rx = 24 + Math.random() * 14;
        const ry = 13 + Math.random() * 8;
        const grad = ctx.createRadialGradient(x, y, 2, x, y, rx);
        grad.addColorStop(0, 'rgba(15, 10, 11, 0.72)');
        grad.addColorStop(0.65, 'rgba(28, 17, 13, 0.52)');
        grad.addColorStop(1, 'rgba(46, 28, 18, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, -0.26 + (Math.random() - 0.5) * 0.2, 0, Math.PI * 2);
        ctx.fill();

        // Тонкие полосы ворса/шерсти и мелкие брызги вдоль мазка
        for (let b = 0; b < 3; b += 1) {
          const ox = (Math.random() - 0.5) * 28;
          const oy = (Math.random() - 0.5) * 20;
          ctx.beginPath();
          ctx.arc(x + ox, y + oy, 1 + Math.random() * 2.6, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(22, 13, 10, ${(0.35 + Math.random() * 0.45).toFixed(2)})`;
          ctx.fill();
        }
      }
    },
    [],
  );

  const finishSmear = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    setDone(true);
    setCoverage(1);
    // Дорисовываем финальный уверенный штрих, если завершено с клавиатуры
    drawSmearSegment(SMEAR_START, SMEAR_END);
    window.setTimeout(() => {
      onCompleteRef.current();
    }, 380);
  }, [drawSmearSegment]);

  // Фоллбэк клавиатурой (E или Пробел)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (doneRef.current) return;
      if (event.code === 'KeyE' || event.code === 'Space') {
        event.preventDefault();
        finishSmear();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [finishSmear]);

  const toCanvasCoords = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  };

  /** Проекция текущей точки на направляющую линию поперёк тетради (0..1) */
  const updateCoverageFromPoint = (pt: { x: number; y: number }) => {
    const vx = SMEAR_END.x - SMEAR_START.x;
    const vy = SMEAR_END.y - SMEAR_START.y;
    const lenSq = vx * vx + vy * vy;
    const proj = ((pt.x - SMEAR_START.x) * vx + (pt.y - SMEAR_START.y) * vy) / lenSq;
    // Расстояние до линии мазка, чтобы засчитывалось именно проведение по тетради
    const clamped = Math.max(0, Math.min(1, proj));
    const closestX = SMEAR_START.x + vx * clamped;
    const closestY = SMEAR_START.y + vy * clamped;
    const perpDist = Math.hypot(pt.x - closestX, pt.y - closestY);
    if (perpDist > 135) return;

    const next = Math.max(maxCoverageRef.current, clamped);
    maxCoverageRef.current = next;
    setCoverage(next);
    if (next >= 0.78) {
      finishSmear();
    }
  };

  return (
    <section className="act3-ink-stage" aria-label="Проведите поперёк страницы дневника, чтобы размазать чернила">
      {/* Полупрозрачная направляющая стрелка прямо поперёк раскрытой тетради */}
      {!done && (
        <svg
          className="act3-ink-guide"
          viewBox="0 0 1280 720"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d={`M ${SMEAR_START.x} ${SMEAR_START.y} L ${SMEAR_END.x} ${SMEAR_END.y}`}
            fill="none"
            stroke="rgba(242, 212, 146, 0.72)"
            strokeWidth="4"
            strokeDasharray="12 10"
            strokeLinecap="round"
          />
          <circle cx={SMEAR_START.x} cy={SMEAR_START.y} r="9" fill="rgba(242, 212, 146, 0.85)" />
          <polygon
            points={`${SMEAR_END.x + 8},${SMEAR_END.y - 2} ${SMEAR_END.x - 16},${SMEAR_END.y - 10} ${SMEAR_END.x - 10},${SMEAR_END.y + 12}`}
            fill="rgba(242, 212, 146, 0.88)"
          />
        </svg>
      )}

      {/* Интерактивный 1280×720 холст для живого размазывания чернил прямо по тетради */}
      <canvas
        ref={canvasRef}
        width={1280}
        height={720}
        className={`act3-ink-canvas ${drawing ? 'act3-ink-canvas--drawing' : ''}`}
        onPointerDown={(event) => {
          if (doneRef.current || event.button > 0) return;
          event.preventDefault();
          event.currentTarget.setPointerCapture(event.pointerId);
          const pt = toCanvasCoords(event);
          lastPointRef.current = pt;
          setDrawing(true);
          drawSmearSegment(pt, pt);
          updateCoverageFromPoint(pt);
        }}
        onPointerMove={(event) => {
          if (!drawing || doneRef.current || !lastPointRef.current) return;
          const pt = toCanvasCoords(event);
          drawSmearSegment(lastPointRef.current, pt);
          lastPointRef.current = pt;
          updateCoverageFromPoint(pt);
        }}
        onPointerUp={(event) => {
          setDrawing(false);
          lastPointRef.current = null;
          if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
          }
        }}
        onPointerCancel={() => {
          setDrawing(false);
          lastPointRef.current = null;
        }}
      />

      {/* Компактная плашка-подсказка снизу */}
      <div className="act3-prism-controls">
        <span className="act3-prism-controls__status">
          {done
            ? 'Строка перечёркнута.'
            : `Проведите зажатым курсором поперёк страницы дневника (${Math.round(coverage * 100)}%)`}
        </span>
        <button
          type="button"
          className="act3-prism-btn"
          disabled={done}
          onClick={finishSmear}
        >
          Провести (E)
        </button>
      </div>
    </section>
  );
}
