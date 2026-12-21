/**
 * Экран предзагрузки акта (слой z-index: 90 поверх 16:9 игровой сцены).
 * Использует анимированные песочные часы со стартовой страницы отсчёта (ComingSoonHourglass)
 * и минималистичный прогресс-бар, отражающий реальный процент загрузки (0%..100%)
 * спрайтов, фонов и предметов целевого акта с выгрузкой неиспользуемых далее материалов.
 */
import { useEffect, useRef, useState } from 'react';
import type { GameActId } from '../../data/gameActAssets';
import { preloadActAssets } from '../../services/gameAssetPreloader';
import { ComingSoonHourglass } from '../comingSoon/ComingSoonHourglass';

/** Небольшая пауза на 100%, чтобы игрок видел полностью заполненную шкалу перед плавным исчезновением */
const COMPLETE_HOLD_MS = 220;

/** Длительность плавного растворения экрана предзагрузки (в миллисекундах) */
const FADE_OUT_MS = 320;

/** Свойства экрана предзагрузки акта */
export interface GameActPreloaderProps {
  /** Номер загружаемого акта (1..4) */
  actId: GameActId;
  /** Колбэк, вызываемый после завершения загрузки и плавного скрытия оверлея */
  onReady: () => void;
}

/**
 * Рендерит экран предзагрузки акта с песочными часами и чистым прогресс-баром от 0% до 100%.
 * @param props Идентификатор целевого акта и колбэк готовности.
 * @returns JSX-разметка экрана предзагрузки поверх 16:9 сцены.
 */
export function GameActPreloader({ actId, onReady }: GameActPreloaderProps) {
  const [percent, setPercent] = useState(0);
  const [fadingOut, setFadingOut] = useState(false);
  const onReadyRef = useRef(onReady);

  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  // Запускаем выгрузку ненужных материалов и дозагрузку ассетов текущего акта с реальным прогрессом 0..100%
  useEffect(() => {
    let cancelled = false;
    let holdTimer: number | null = null;
    let fadeTimer: number | null = null;

    setPercent(0);
    setFadingOut(false);

    void preloadActAssets(actId, (nextPercent) => {
      if (!cancelled) {
        setPercent(nextPercent);
      }
    }).then(() => {
      if (cancelled) {
        return;
      }
      setPercent(100);
      holdTimer = window.setTimeout(() => {
        if (cancelled) {
          return;
        }
        setFadingOut(true);
        fadeTimer = window.setTimeout(() => {
          if (!cancelled) {
            onReadyRef.current();
          }
        }, FADE_OUT_MS);
      }, COMPLETE_HOLD_MS);
    });

    return () => {
      cancelled = true;
      if (holdTimer !== null) {
        window.clearTimeout(holdTimer);
      }
      if (fadeTimer !== null) {
        window.clearTimeout(fadeTimer);
      }
    };
  }, [actId]);

  return (
    <div
      className={`game-preloader ${fadingOut ? 'game-preloader--fading' : ''}`}
      role="status"
      aria-live="polite"
      aria-label={`Загрузка: ${percent}%`}
    >
      <div className="game-preloader__inner">
        <div className="game-preloader__hourglass">
          <ComingSoonHourglass />
        </div>

        <div className="game-preloader__progress">
          <div
            className="game-preloader__track"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
          >
            <div
              className="game-preloader__fill"
              style={{ width: `${percent}%` }}
            />
          </div>
          <span className="game-preloader__percent">{percent}%</span>
        </div>
      </div>
    </div>
  );
}
