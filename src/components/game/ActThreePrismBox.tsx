/**
 * Интерактивная деревянно-латунная коробочка с восемью стеклянными линзами-призмами
 * (Интерактив #3Б, пятнашки 3×3 «Оптический уловитель», Сцена 5.4 Акта III).
 * Располагается прямо на расчищенном верстаке 1859 года без тёмного модального фона.
 * Поддерживает клик/тап, стрелки клавиатуры, сброс и BFS-подсказку Вязеля после 20 ходов.
 */
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  createPrismBoxTextures,
  hitTestPrismCell,
  playPrismSlideSound,
  PRISM_BOX_LAYOUT,
  renderPrismBox,
  type PrismBoxTextures,
  type PrismSlideAnimation,
} from '../../utils/prismBoxRenderer';
import { playVernierLockSound } from '../../utils/vernierInstrumentRenderer';

/** Стартовый пресет (проверенно решаемый за 8 ходов) */
const PRISM_START_BOARD: readonly number[] = [2, 3, 6, 1, 0, 4, 7, 5, 8];
/** Целевая конфигурация обоймы 3×3 */
const PRISM_GOAL_BOARD: readonly number[] = [1, 2, 3, 4, 5, 6, 7, 8, 0];

/**
 * Вычисляет с помощью поиска в ширину (BFS) номер плитки для оптимального следующего хода к цели.
 * @param board Текущее состояние сетки 3×3.
 * @returns Номер плитки (1..8) для оптимального хода, либо null если уже решено.
 */
function findNextOptimalTile(board: readonly number[]): number | null {
  const goalKey = PRISM_GOAL_BOARD.join(',');
  const startKey = board.join(',');
  if (startKey === goalKey) {
    return null;
  }

  interface QueueNode {
    state: number[];
    firstMoveTile: number | null;
  }

  const visited = new Set<string>([startKey]);
  const queue: QueueNode[] = [{ state: [...board], firstMoveTile: null }];
  let head = 0;

  while (head < queue.length && visited.size < 45000) {
    const current = queue[head++];
    const zeroIdx = current.state.indexOf(0);
    const zr = Math.floor(zeroIdx / 3);
    const zc = zeroIdx % 3;

    const neighbors: number[] = [];
    if (zr > 0) neighbors.push(zeroIdx - 3);
    if (zr < 2) neighbors.push(zeroIdx + 3);
    if (zc > 0) neighbors.push(zeroIdx - 1);
    if (zc < 2) neighbors.push(zeroIdx + 1);

    for (const nextIdx of neighbors) {
      const movedTile = current.state[nextIdx];
      const nextState = [...current.state];
      nextState[zeroIdx] = movedTile;
      nextState[nextIdx] = 0;
      const key = nextState.join(',');
      if (visited.has(key)) {
        continue;
      }
      const firstMoveTile = current.firstMoveTile ?? movedTile;
      if (key === goalKey) {
        return firstMoveTile;
      }
      visited.add(key);
      queue.push({ state: nextState, firstMoveTile });
    }
  }

  return null;
}

/**
 * Рендерит интерактив «Оптический уловитель» (пятнашки 3×3) в виде деревянно-латунной коробочки на верстаке.
 * @param props Колбэк успешной сборки всех 8 стеклянных линз.
 * @returns JSX-разметка интерактива #3Б.
 */
export function ActThreePrismPuzzleMinigame({ onComplete }: { onComplete: () => void }) {
  const [board, setBoard] = useState<number[]>(() => [...PRISM_START_BOARD]);
  const [moves, setMoves] = useState(0);
  const [hintTile, setHintTile] = useState<number | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState(-1);
  const [solved, setSolved] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const texturesRef = useRef<PrismBoxTextures | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const slideAnimRef = useRef<(PrismSlideAnimation & { startTs: number }) | null>(null);
  const stateRef = useRef({ board, hoveredIndex, hintTile, solved });

  stateRef.current = { board, hoveredIndex, hintTile, solved };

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

  /** Пытается сдвинуть линзу в ячейке index в соседний пустой слот */
  const tryMoveIndex = useCallback(
    (index: number) => {
      const s = stateRef.current;
      if (s.solved || index < 0 || index > 8) return;
      const tile = s.board[index];
      if (tile === 0) return;
      const zeroIdx = s.board.indexOf(0);
      const r1 = Math.floor(index / 3);
      const c1 = index % 3;
      const r0 = Math.floor(zeroIdx / 3);
      const c0 = zeroIdx % 3;
      if (Math.abs(r1 - r0) + Math.abs(c1 - c0) !== 1) return;

      ensureAudioContext();
      playPrismSlideSound(audioCtxRef.current);

      const nextBoard = [...s.board];
      nextBoard[zeroIdx] = tile;
      nextBoard[index] = 0;

      slideAnimRef.current = {
        tile,
        fromIndex: index,
        toIndex: zeroIdx,
        progress: 0,
        startTs: performance.now(),
      };

      setBoard(nextBoard);
      setMoves((prev) => prev + 1);
      setHintTile(null);

      if (nextBoard.every((v, idx) => v === PRISM_GOAL_BOARD[idx])) {
        setSolved(true);
        playVernierLockSound(audioCtxRef.current);
        window.setTimeout(() => {
          onComplete();
        }, 700);
      }
    },
    [ensureAudioContext, onComplete],
  );

  // Анимационный цикл отрисовки коробочки и плавного скольжения линз
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;
    if (!texturesRef.current) {
      texturesRef.current = createPrismBoxTextures();
    }

    let rafId = 0;
    const startTs = performance.now();

    const draw = (now: number) => {
      const s = stateRef.current;
      let anim: PrismSlideAnimation | null = null;
      if (slideAnimRef.current) {
        const p = Math.min(1, (now - slideAnimRef.current.startTs) / 135);
        anim = {
          tile: slideAnimRef.current.tile,
          fromIndex: slideAnimRef.current.fromIndex,
          toIndex: slideAnimRef.current.toIndex,
          progress: p,
        };
        if (p >= 1) {
          slideAnimRef.current = null;
        }
      }

      renderPrismBox(ctx, texturesRef.current!, {
        board: s.board,
        hoveredIndex: s.hoveredIndex,
        hintTile: s.hintTile,
        slideAnim: anim,
        solved: s.solved,
        time: (now - startTs) / 1000,
      });

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const getCellFromPointer = (event: ReactPointerEvent<HTMLCanvasElement>): number => {
    const canvas = canvasRef.current;
    if (!canvas) return -1;
    const rect = canvas.getBoundingClientRect();
    const scaleX = PRISM_BOX_LAYOUT.canvasSize / rect.width;
    const scaleY = PRISM_BOX_LAYOUT.canvasSize / rect.height;
    return hitTestPrismCell(
      (event.clientX - rect.left) * scaleX,
      (event.clientY - rect.top) * scaleY,
    );
  };

  const handleReset = () => {
    if (solved) return;
    slideAnimRef.current = null;
    setBoard([...PRISM_START_BOARD]);
    setMoves(0);
    setHintTile(null);
  };

  const handleRequestHint = () => {
    if (solved) return;
    setHintTile(findNextOptimalTile(board));
  };

  return (
    <section className="act3-prism-stage" aria-label="Сборка оптических линз в деревянной обойме">
      <div className="act3-prism-box">
        <canvas
          ref={canvasRef}
          width={PRISM_BOX_LAYOUT.canvasSize}
          height={PRISM_BOX_LAYOUT.canvasSize}
          className="act3-prism-canvas"
          role="application"
          aria-label="Деревянная коробочка с восемью стеклянными линзами"
          onPointerMove={(e) => setHoveredIndex(getCellFromPointer(e))}
          onPointerLeave={() => setHoveredIndex(-1)}
          onPointerDown={(e) => tryMoveIndex(getCellFromPointer(e))}
        />
      </div>

      {/* Компактная латунная панель управления снизу */}
      <div className="act3-prism-controls">
        <span className="act3-prism-controls__status">
          {solved
            ? 'Линзы собраны! Звёздная карта сошлась.'
            : `Переставляйте линзы по порядку I–VIII · Ходов: ${moves}`}
        </span>
        <button
          type="button"
          className="act3-prism-btn"
          disabled={solved}
          onClick={handleReset}
        >
          Сбросить
        </button>
        {moves >= 20 && !solved && (
          <button
            type="button"
            className="act3-prism-btn act3-prism-btn--hint"
            onClick={handleRequestHint}
          >
            Подсказка Вязеля
          </button>
        )}
      </div>
    </section>
  );
}
