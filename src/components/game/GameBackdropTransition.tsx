/**
 * Компонент плавного кроссфейда фоновых кадров (слой z-index: 10) и синхронного появления
 * оверлеев (слой z-index: 20) при переключении сцен или ракурсов в игровой рамке 16:9.
 * Удерживает предыдущий кадр снизу, пока новый кадр плавно проявляется поверх него,
 * исключая резкие скачки и провалы яркости при смене катсцен и локаций.
 */
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { GameHotspot, GameOverlayLayer } from '../../types/game';

/** Длительность плавного кроссфейда смены фонового кадра (должна чуть превышать CSS-анимацию 560 мс) */
const BACKDROP_TRANSITION_MS = 600;

/** Снимок фонового кадра для удержания уходящей сцены под входящей */
interface BackdropSnapshot {
  /** Стабильный ключ кадра/локации */
  key: string;
  /** URL фонового изображения 16:9 (если используется PNG/WebP) */
  src?: string;
  /** Текстовое описание фона для alt */
  alt: string;
  /** Кастомный фоновый узел (например, многослойный чердак или процедурный SVG-фон) */
  node?: ReactNode;
}

/** Состояние активного кроссфейда между уходящим и текущим кадром */
interface BackdropTransitionState {
  /** Предыдущий кадр, удерживаемый снизу на время проявления нового */
  outgoing: BackdropSnapshot | null;
  /** Счётчик завершённых/активных переходов для синхронной анимации нового кадра */
  transitionId: number;
}

/** Свойства компонента плавной смены фоновых кадров и оверлеев */
export interface GameBackdropTransitionProps {
  /** Стабильный ключ текущего кадра (если не передан — вычисляется автоматически из backgroundSrc) */
  backdropKey?: string;
  /** URL текущего 16:9 фонового изображения */
  backgroundSrc?: string;
  /** Описание текущего фона для атрибута alt */
  backgroundAlt: string;
  /** Кастомный фоновый узел вместо простого изображения */
  backgroundNode?: ReactNode;
  /** PNG-оверлеи состояний текущей сцены (z-index: 20) */
  overlays: GameOverlayLayer[];
  /** Кликабельные зоны предметов на сцене (z-index: 20) */
  hotspots: GameHotspot[];
}

/**
 * Рендерит содержимое одного фонового кадра (изображение 16:9 или кастомный узел).
 * @param snapshot Снимок данных кадра.
 * @returns JSX-разметка содержимого кадра.
 */
function renderBackdropContent(snapshot: BackdropSnapshot): ReactNode {
  if (snapshot.src) {
    return (
      <img
        src={snapshot.src}
        alt={snapshot.alt}
        className="game-bg-image"
        decoding="sync"
        loading="eager"
        draggable={false}
      />
    );
  }
  return snapshot.node ?? null;
}

/**
 * Управляет плавной сменой фоновых кадров (z-index: 10) и синхронным появлением оверлеев (z-index: 20).
 * На первом рендере (после прелоадера) кадр отображается сразу без лишнего затемнения;
 * при любой последующей смене ключа кадра предыдущий кадр удерживается снизу,
 * а новый мягко проявляется поверх него.
 * @param props Ключ кадра, источник фона, оверлеи и хотспоты текущей сцены.
 * @returns JSX-разметка слоёв фона и оверлеев.
 */
export function GameBackdropTransition({
  backdropKey,
  backgroundSrc,
  backgroundAlt,
  backgroundNode,
  overlays,
  hotspots,
}: GameBackdropTransitionProps) {
  const hasContent = Boolean(backgroundSrc || backgroundNode);
  const resolvedKey = hasContent
    ? backdropKey ?? (backgroundSrc ? `img:${backgroundSrc}` : 'node')
    : '';

  const [transition, setTransition] = useState<BackdropTransitionState>({
    outgoing: null,
    transitionId: 0,
  });

  // Храним последний отрендеренный кадр, чтобы при смене локации захватить его актуальное состояние
  const latestSnapshotRef = useRef<BackdropSnapshot | null>(null);

  useLayoutEffect(() => {
    if (!hasContent) {
      latestSnapshotRef.current = null;
      return;
    }

    const nextSnapshot: BackdropSnapshot = {
      key: resolvedKey,
      src: backgroundSrc,
      alt: backgroundAlt,
      node: backgroundNode,
    };

    const previousSnapshot = latestSnapshotRef.current;
    latestSnapshotRef.current = nextSnapshot;

    // Запускаем кроссфейд только при реальной смене кадра (не при первом показе и не при репликах внутри одной локации)
    if (previousSnapshot && previousSnapshot.key !== resolvedKey) {
      setTransition((prev) => ({
        outgoing: previousSnapshot,
        transitionId: prev.transitionId + 1,
      }));
    }
  }, [hasContent, resolvedKey, backgroundSrc, backgroundAlt, backgroundNode]);

  // После завершения CSS-кроссфейда убираем нижний уходящий кадр из DOM
  useEffect(() => {
    if (!transition.outgoing) {
      return undefined;
    }

    const activeTransitionId = transition.transitionId;
    const timerId = window.setTimeout(() => {
      setTransition((prev) =>
        prev.transitionId === activeTransitionId ? { ...prev, outgoing: null } : prev,
      );
    }, BACKDROP_TRANSITION_MS);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [transition.outgoing, transition.transitionId]);

  const isTransitioning = Boolean(transition.outgoing);
  const currentSnapshot: BackdropSnapshot = {
    key: resolvedKey,
    src: backgroundSrc,
    alt: backgroundAlt,
    node: backgroundNode,
  };

  return (
    <>
      {/* Слой 10: Базовый фон сцены или катсцена с плавным кроссфейдом между кадрами */}
      <div className="game-layer game-layer--bg">
        {transition.outgoing && (
          <div
            key={`outgoing-${transition.outgoing.key}-${transition.transitionId}`}
            className="game-bg-frame game-bg-frame--outgoing"
            aria-hidden="true"
          >
            {renderBackdropContent(transition.outgoing)}
          </div>
        )}

        {hasContent && (
          <div
            key={`active-${resolvedKey}`}
            className={`game-bg-frame game-bg-frame--active ${
              isTransitioning ? 'game-bg-frame--entering' : ''
            }`}
          >
            {renderBackdropContent(currentSnapshot)}
          </div>
        )}
      </div>

      {/* Слой 20: PNG-оверлеи состояний и кликабельные хотспоты предметов */}
      <div className="game-layer game-layer--overlays">
        <div
          key={resolvedKey || 'empty-overlays'}
          className={`game-overlays-scene ${
            isTransitioning ? 'game-overlays-scene--entering' : ''
          }`}
        >
          {overlays.map((overlay) => (
            <img
              key={overlay.id}
              src={overlay.src}
              alt={overlay.alt}
              aria-hidden={!overlay.visible || undefined}
              className={`game-overlay-image ${
                overlay.visible ? '' : 'game-overlay-image--hidden'
              } ${overlay.visible && overlay.highlighted ? 'game-overlay-image--highlighted' : ''}`}
              decoding="sync"
              loading="eager"
              draggable={false}
            />
          ))}
        </div>

        {hotspots.map((hotspot) => (
          <button
            key={hotspot.id}
            type="button"
            className="game-hotspot"
            style={{
              left: `${hotspot.x}%`,
              top: `${hotspot.y}%`,
              width: `${hotspot.width}%`,
              height: `${hotspot.height}%`,
            }}
            onClick={hotspot.onClick}
            aria-label={hotspot.label}
          >
            <span className="game-hotspot__pulse" aria-hidden="true" />
            {!hotspot.hideTooltip && <span className="game-hotspot__label">{hotspot.label}</span>}
          </button>
        ))}
      </div>
    </>
  );
}
