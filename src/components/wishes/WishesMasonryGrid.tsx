/**
 * Плотная кирпичная (masonry) сетка плиток поздравлений без пустых пространств.
 * Распределяет карточки по адаптивным колонкам (1..3 в зависимости от ширины экрана)
 * по алгоритму «в самую короткую колонку», используя точные пропорции сжатых изображений
 * и объём текста, благодаря чему высота каждой плитки строго соответствует её содержимому,
 * а между плитками нет пустых дыр и скруглений — только тонкая 1px обводка.
 */
import { useEffect, useMemo, useState } from 'react';
import type { WishCardImage, WishCardItem } from '../../data/wishesData';
import { resolveAssetUrl } from '../../utils/assetUrl';

/** Свойства плотной masonry-сетки поздравлений */
export interface WishesMasonryGridProps {
  /** Массив плиток поздравлений для укладки */
  items: WishCardItem[];
  /** Колбэк открытия полноразмерного просмотра изображения в лайтбоксе */
  onSelectImage: (image: WishCardImage, author?: string) => void;
}

/**
 * Вычисляет число колонок сетки в зависимости от ширины окна браузера (максимум 3 колонки).
 * @param viewportWidth Текущая ширина окна в пикселях.
 * @returns Количество колонок от 1 до 3.
 */
function resolveColumnCount(viewportWidth: number): number {
  if (viewportWidth >= 900) {
    return 3;
  }
  if (viewportWidth >= 580) {
    return 2;
  }
  return 1;
}

/**
 * Оценивает относительную высоту одной плитки для равномерной балансировки колонок
 * без пустых вертикальных «хвостов» на нижней границе сетки.
 * @param item Данные плитки поздравления.
 * @param columnWidthPx Примерная ширина одной колонки в пикселях.
 * @returns Расчётная высота плитки в пикселях.
 */
function estimateTileHeight(item: WishCardItem, columnWidthPx: number): number {
  let height = 0;

  if (item.image && item.image.width > 0) {
    height += columnWidthPx * (item.image.height / item.image.width);
  }

  if (item.author || item.text) {
    // Внутренние вертикальные отступы текстового блока
    height += 32;
  }

  if (item.author) {
    height += 24;
  }

  if (item.text) {
    const charsPerLine = Math.max(22, Math.floor((columnWidthPx - 32) / 8.2));
    const paragraphs = item.text.split(/\n+/);
    let lineCount = 0;
    for (const paragraph of paragraphs) {
      lineCount += Math.max(1, Math.ceil(paragraph.trim().length / charsPerLine));
    }
    height += lineCount * 22 + Math.max(0, paragraphs.length - 1) * 10;
  }

  return Math.max(64, height);
}

/** Сегмент разметки стены поздравлений: группа masonry-колонок или одиночный блок на всю ширину */
type WishesGridSegment =
  | { type: 'masonry'; items: WishCardItem[] }
  | { type: 'full'; item: WishCardItem };

/**
 * Разбивает список поздравлений на чередующиеся сегменты обычной masonry-сетки
 * и полноширинных карточек (растягивающихся на все колонки сетки).
 * @param items Исходный список плиток поздравлений.
 * @returns Упорядоченный массив сегментов для рендера.
 */
function splitIntoGridSegments(items: WishCardItem[]): WishesGridSegment[] {
  const segments: WishesGridSegment[] = [];
  let currentMasonry: WishCardItem[] = [];

  for (const item of items) {
    if (item.fullWidth) {
      if (currentMasonry.length > 0) {
        segments.push({ type: 'masonry', items: currentMasonry });
        currentMasonry = [];
      }
      segments.push({ type: 'full', item });
    } else {
      currentMasonry.push(item);
    }
  }

  if (currentMasonry.length > 0) {
    segments.push({ type: 'masonry', items: currentMasonry });
  }

  return segments;
}

/**
 * Распределяет обычные плитки в самую короткую на текущий момент колонку.
 * @param items Массив плиток для укладки в колонки.
 * @param columnCount Текущее число колонок (1..3).
 * @param viewportWidth Ширина окна браузера в пикселях.
 * @returns Массив колонок с плитками.
 */
function distributeIntoColumns(
  items: WishCardItem[],
  columnCount: number,
  viewportWidth: number,
): WishCardItem[][] {
  const cols: WishCardItem[][] = Array.from({ length: columnCount }, () => []);
  const heights = new Array<number>(columnCount).fill(0);
  const gridWidth = Math.min(1180, viewportWidth);
  const approxColumnWidth = Math.max(260, Math.min(400, gridWidth / columnCount));

  for (const item of items) {
    let shortestIndex = 0;
    for (let i = 1; i < columnCount; i += 1) {
      if (heights[i] < heights[shortestIndex]) {
        shortestIndex = i;
      }
    }
    cols[shortestIndex].push(item);
    heights[shortestIndex] += estimateTileHeight(item, approxColumnWidth);
  }

  return cols;
}

/**
 * Отрисовывает отдельную плитку поздравления (обычную или полноширинную).
 * @param item Данные плитки поздравления.
 * @param onSelectImage Колбэк открытия изображения в лайтбоксе.
 * @returns JSX-разметка карточки поздравления.
 */
function renderWishTile(
  item: WishCardItem,
  onSelectImage: (image: WishCardImage, author?: string) => void,
) {
  const paragraphs = item.text
    ? item.text
        .split(/\n\s*\n/)
        .map((chunk) => chunk.trim())
        .filter(Boolean)
    : [];
  const hasHeader = Boolean(item.author || item.meta);
  const hasBody = hasHeader || paragraphs.length > 0;
  const tileClassName = item.fullWidth ? 'wish-tile wish-tile--full' : 'wish-tile';

  return (
    <article key={item.id} className={tileClassName} role="listitem">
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
 * нулевым радиусом скругления и поддержкой карточек на всю ширину трёх колонок.
 * @param props Массив поздравлений и обработчик клика по картинке.
 * @returns JSX-разметка плотной плиточной стены поздравлений.
 */
export function WishesMasonryGrid({ items, onSelectImage }: WishesMasonryGridProps) {
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window === 'undefined' ? 1280 : window.innerWidth,
  );

  // Отслеживаем изменение ширины окна для перестроения колонок без горизонтального скролла
  useEffect(() => {
    const handleResize = () => {
      setViewportWidth(window.innerWidth);
    };

    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const columnCount = resolveColumnCount(viewportWidth);

  const segments = useMemo(() => splitIntoGridSegments(items), [items]);

  return (
    <div className="wishes-wall" role="list" aria-label="Стена поздравлений">
      {segments.map((segment, segIndex) => {
        if (segment.type === 'full') {
          return renderWishTile(segment.item, onSelectImage);
        }

        const columns = distributeIntoColumns(segment.items, columnCount, viewportWidth);
        return (
          <div
            key={`masonry-seg-${segIndex}`}
            className="wishes-masonry"
            style={{ gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))` }}
          >
            {columns.map((columnItems, colIndex) => (
              <div key={`col-${segIndex}-${colIndex}`} className="wishes-masonry__col">
                {columnItems.map((item) => renderWishTile(item, onSelectImage))}
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
