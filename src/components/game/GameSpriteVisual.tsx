/**
 * Компонент отображения одного спрайта персонажа (слой z-index: 30) с плавным появлением
 * и мягким перетеканием (кросс-диссолвом) при смене эмоций в пределах одной сцены.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { getPreloadedAssetUrl } from '../../services/gameAssetPreloader';
import type { GameSpriteItem } from '../../types/game';

/** Длительность плавной смены эмоции спрайта (должна чуть превышать CSS-анимацию 240 мс) */
const SPRITE_SWAP_MS = 260;

/** Снимок уходящего PNG-спрайта для мягкого кросс-диссолва эмоций */
interface SpriteSnapshot {
  /** Разрешённый URL предыдущего спрайта */
  resolvedSrc: string;
  /** Текст alt предыдущего спрайта */
  alt: string;
  /** Было ли включено горизонтальное отзеркаливание */
  flipX: boolean;
}

/** Свойства компонента одного спрайта персонажа */
export interface GameSpriteVisualProps {
  /** Описание отображаемого спрайта персонажа */
  sprite: GameSpriteItem;
}

/**
 * Рендерит спрайт персонажа с плавным кросс-диссолвом при переключении эмоции.
 * @param props Данные спрайта (позиция, активность, путь к PNG и отзеркаливание).
 * @returns JSX-разметка спрайта персонажа.
 */
export function GameSpriteVisual({ sprite }: GameSpriteVisualProps) {
  const resolvedSrc = sprite.src ? getPreloadedAssetUrl(sprite.src) : undefined;
  const spriteAlt = sprite.moodLabel ? `${sprite.name} (${sprite.moodLabel})` : sprite.name;
  const flipX = Boolean(sprite.flipX);

  const [swapState, setSwapState] = useState<{
    outgoing: SpriteSnapshot | null;
    swapId: number;
  }>({
    outgoing: null,
    swapId: 0,
  });

  const latestRef = useRef<SpriteSnapshot | null>(null);

  useLayoutEffect(() => {
    if (!resolvedSrc) {
      latestRef.current = null;
      return;
    }

    const nextSnapshot: SpriteSnapshot = {
      resolvedSrc,
      alt: spriteAlt,
      flipX,
    };
    const previousSnapshot = latestRef.current;
    latestRef.current = nextSnapshot;

    // Мягко смешиваем только реальную смену эмоции одного персонажа
    if (previousSnapshot && previousSnapshot.resolvedSrc !== resolvedSrc) {
      setSwapState((prev) => ({
        outgoing: previousSnapshot,
        swapId: prev.swapId + 1,
      }));
    }
  }, [resolvedSrc, spriteAlt, flipX]);

  // Очищаем уходящий слой после завершения плавной смены эмоции
  useEffect(() => {
    if (!swapState.outgoing) {
      return undefined;
    }

    const activeSwapId = swapState.swapId;
    const timerId = window.setTimeout(() => {
      setSwapState((prev) =>
        prev.swapId === activeSwapId ? { ...prev, outgoing: null } : prev,
      );
    }, SPRITE_SWAP_MS);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [swapState.outgoing, swapState.swapId]);

  return (
    <div
      className={`game-sprite game-sprite--${sprite.position} ${
        sprite.active ? 'game-sprite--active' : 'game-sprite--dimmed'
      }`}
    >
      {resolvedSrc ? (
        <div className="game-sprite__frame">
          {swapState.outgoing && (
            <img
              key={`sprite-out-${swapState.swapId}`}
              src={swapState.outgoing.resolvedSrc}
              alt=""
              aria-hidden="true"
              className={`game-sprite__image game-sprite__image--outgoing ${
                swapState.outgoing.flipX ? 'game-sprite__image--flipped' : ''
              }`}
              decoding="sync"
              loading="eager"
              draggable={false}
            />
          )}

          <img
            key={`sprite-in-${resolvedSrc}`}
            src={resolvedSrc}
            alt={spriteAlt}
            className={`game-sprite__image ${
              flipX ? 'game-sprite__image--flipped' : ''
            } ${swapState.outgoing ? 'game-sprite__image--entering' : ''}`}
            decoding="sync"
            loading="eager"
            draggable={false}
          />
        </div>
      ) : (
        <div className="game-sprite__placeholder" aria-label={sprite.name}>
          <span className="game-sprite__placeholder-role">Спрайт · z-30</span>
          <span className="game-sprite__placeholder-name">{sprite.name}</span>
          {sprite.moodLabel && (
            <span className="game-sprite__placeholder-mood">{sprite.moodLabel}</span>
          )}
        </div>
      )}
    </div>
  );
}
