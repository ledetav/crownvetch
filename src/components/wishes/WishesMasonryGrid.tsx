/**
 * Плотная бесшовная кирпичная (masonry) сетка плиток поздравлений без пустых пространств.
 * Распределяет карточки по адаптивным колонкам (1..3 в зависимости от ширины экрана)
 * с помощью балансировщика высот (wishesMasonryLayout) и замера фактических естественных
 * высот плиток в DOM, благодаря чему все колонки стыкуются на единой горизонтальной линии
 * перед полноширинной плиткой (fullWidth) и футером — без единой пустой дыры по всей странице.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { WishCardImage, WishCardItem } from '../../data/wishesData';
import { resolveAssetUrl } from '../../utils/assetUrl';
import {
  distributeBalancedColumns,
  resolveWishesColumnCount,
  splitWishesIntoSegments,
} from '../../utils/wishesMasonryLayout';

/** Свойства плотной masonry-сетки поздравлений */
export interface WishesMasonryGridProps {
  /** Массив плиток поздравлений для укладки */
  items: WishCardItem[];
  /** Колбэк открытия полноразмерного просмотра изображения в лайтбоксе */
  onSelectImage: (image: WishCardImage, author?: string) => void;
}

/** Минимальное изменение высоты плитки (px), запускающее перебалансировку колонок */
const MEASURE_DELTA_THRESHOLD_PX = 3;

/**
 * Отрисовывает отдельную плитку поздравления (обычную или полноширинную на 3 колонки).
 * @param item Данные плитки поздравления.
 * @param onSelectImage Колбэк открытия изображения в лайтбоксе.
 * @param onImageLoaded Колбэк пересчёта высот после загрузки изображения.
 * @returns JSX-разметка карточки поздравления.
 */
function renderWishTile(
  item: WishCardItem,
  onSelectImage: (image: WishCardImage, author?: string) => void,
  onImageLoaded: () => void,
) {
  const paragraphs = item.text
    ? item.text
        .split(/\n\s*\n/)
        .map((chunk) => chunk.trim())
        .filter(Boolean)
    : [];
  const hasHeader = Boolean(item.author || item.meta);
  const hasBody = hasHeader || paragraphs.length > 0;
  // Текстовые плитки без картинок мягко поглощают микроскопический остаток разницы высот колонок (1–4px)
  const isFlexible = !item.fullWidth && !item.image;
  const tileClassName = item.fullWidth
    ? 'wish-tile wish-tile--full'
    : isFlexible
      ? 'wish-tile wish-tile--flexible'
      : 'wish-tile';

  return (
    <article
      key={item.id}
      className={tileClassName}
      data-wish-id={item.id}
      role="listitem"
    >
      {item.image && (
        <button
          type="button"
          className="wish-tile__media-btn"
          onClick={() => onSelectImage(item.image!, item.author)}
          aria-label={
            item.author
              ? `Открыть изображение от «${item.author}» в полном размере`
              : `Открыть изображение «${item.image.alt}» в полном размере`
          }
        >
          <img
            src={resolveAssetUrl(item.image.src)}
            alt={item.image.alt}
            width={item.image.width}
            height={item.image.height}
            loading="lazy"
            decoding="async"
            className="wish-tile__img"
            onLoad={onImageLoaded}
          />
        </button>
      )}

      {hasBody && (
        <div className="wish-tile__body">
          {hasHeader && (
            <header className="wish-tile__header">
              {item.author && <h2 className="wish-tile__author">{item.author}</h2>}
              {item.meta && (
                <>
                  {item.author && (
                    <span className="wish-tile__sep" aria-hidden="true">
                      ·
                    </span>
                  )}
                  <span className="wish-tile__meta">{item.meta}</span>
                </>
              )}
            </header>
          )}

          {paragraphs.length > 0 && (
            <div className="wish-tile__text">
              {paragraphs.map((paragraph, pIdx) => (
                <p key={`${item.id}-p-${pIdx}`}>{paragraph}</p>
              ))}
            </div>
          )}
        </div>
      )}
    </article>
  );
}

/**
 * Отрисовывает плотную адаптивную masonry-сетку плиток поздравлений с тонкой 1px обводкой,
 * нулевым радиусом скругления, ровным стыком всех колонок и полноширинными карточками без дыр.
 * @param props Массив поздравлений и обработчик клика по картинке.
 * @returns JSX-разметка плотной плиточной стены поздравлений.
 */
export function WishesMasonryGrid({ items, onSelectImage }: WishesMasonryGridProps) {
  const wallRef = useRef<HTMLDivElement | null>(null);
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window === 'undefined' ? 1280 : window.innerWidth,
  );
  const [containerWidth, setContainerWidth] = useState<number>(() =>
    typeof window === 'undefined' ? 1144 : Math.min(1144, window.innerWidth - 36),
  );
  const [measuredHeights, setMeasuredHeights] = useState<Record<string, number>>({});

  /**
   * Измеряет естественную (не зависящую от flex-grow) высоту каждой обычной плитки в DOM,
   * чтобы перебалансировать колонки по фактическому рендеру шрифтов и пропорций изображений.
   */
  const measureNaturalTileHeights = useCallback(() => {
    const wallNode = wallRef.current;
    if (!wallNode) {
      return;
    }

    const tileNodes = wallNode.querySelectorAll<HTMLElement>(
      '.wishes-masonry .wish-tile[data-wish-id]',
    );
    if (tileNodes.length === 0) {
      return;
    }

    const nextMeasured: Record<string, number> = {};
    tileNodes.forEach((tile) => {
      const id = tile.dataset.wishId;
      if (!id) {
        return;
      }
      const mediaBtn = tile.querySelector<HTMLElement>('.wish-tile__media-btn');
      const body = tile.querySelector<HTMLElement>('.wish-tile__body');
      // Складываем естественные высоты медиа и текста (без растяжения самой карточки flex-grow)
      const naturalHeight =
        (mediaBtn ? mediaBtn.getBoundingClientRect().height : 0) +
        (body ? body.getBoundingClientRect().height : 0) +
        1;
      if (naturalHeight > 20) {
        nextMeasured[id] = Math.round(naturalHeight);
      }
    });

    setMeasuredHeights((prev) => {
      const prevKeys = Object.keys(prev);
      const nextKeys = Object.keys(nextMeasured);
      let changed = prevKeys.length !== nextKeys.length;
      if (!changed) {
        for (const key of nextKeys) {
          if (Math.abs((prev[key] ?? 0) - nextMeasured[key]) >= MEASURE_DELTA_THRESHOLD_PX) {
            changed = true;
            break;
          }
        }
      }
      return changed ? nextMeasured : prev;
    });
  }, []);

  // Отслеживаем изменение ширины окна и контейнера стены для адаптивного перестроения колонок
  useEffect(() => {
    const handleResize = () => {
      setViewportWidth(window.innerWidth);
    };

    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const wallNode = wallRef.current;
    if (!wallNode || typeof ResizeObserver === 'undefined') {
      return undefined;
    }

    const updateWidth = () => {
      const nextW = Math.round(wallNode.getBoundingClientRect().width);
      if (nextW > 0) {
        setContainerWidth((prev) => (Math.abs(prev - nextW) >= 2 ? nextW : prev));
      }
    };

    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(wallNode);
    return () => observer.disconnect();
  }, []);

  const columnCount = resolveWishesColumnCount(viewportWidth);
  const segments = useMemo(() => splitWishesIntoSegments(items), [items]);

  // После рендера и загрузки веб-шрифтов снимаем точные естественные высоты карточек
  useLayoutEffect(() => {
    if (columnCount <= 1) {
      return undefined;
    }
    const rafId = requestAnimationFrame(measureNaturalTileHeights);
    let cancelled = false;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!cancelled) {
          measureNaturalTileHeights();
        }
      });
    }
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [columnCount, containerWidth, items, measureNaturalTileHeights]);

  return (
    <div ref={wallRef} className="wishes-wall" role="list" aria-label="Стена поздравлений">
      {segments.map((segment, segIndex) => {
        if (segment.type === 'full') {
          return renderWishTile(segment.item, onSelectImage, measureNaturalTileHeights);
        }

        const columns = distributeBalancedColumns(
          segment.items,
          columnCount,
          containerWidth,
          measuredHeights,
        );
        return (
          <div
            key={`masonry-seg-${segIndex}`}
            className="wishes-masonry"
            style={{ gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))` }}
          >
            {columns.map((columnItems, colIndex) => (
              <div key={`col-${segIndex}-${colIndex}`} className="wishes-masonry__col">
                {columnItems.map((item) =>
                  renderWishTile(item, onSelectImage, measureNaturalTileHeights),
                )}
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
