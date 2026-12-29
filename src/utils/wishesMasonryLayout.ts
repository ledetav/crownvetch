/**
 * Утилита расчёта плотной бесшовной раскладки masonry-колонок для страницы поздравлений (/wishes).
 * Решает две задачи:
 * 1) разбивает список плиток на чередующиеся сегменты многоколоночной сетки и полноширинных карточек (fullWidth);
 * 2) распределяет плитки по колонкам и выполняет локальную оптимизацию высот (переносы и парные обмены),
 *    сводя разброс высот между колонками к минимуму, чтобы на стыке с полноширинной плиткой
 *    и нижней границей страницы не возникало пустых дыр.
 */
import type { WishCardItem } from '../data/wishesData';

/** Сегмент разметки стены поздравлений: многоколоночный блок или одиночная карточка на всю ширину */
export type WishesGridSegment =
  | { type: 'masonry'; items: WishCardItem[] }
  | { type: 'full'; item: WishCardItem };

/** Порог разброса высот колонок (px), при котором дальнейшая перестановка не требуется */
const BALANCE_TARGET_SPREAD_PX = 14;

/** Максимальное число итераций локальной балансировки высот колонок */
const MAX_BALANCE_ITERATIONS = 28;

/**
 * Вычисляет число колонок сетки в зависимости от ширины окна браузера (максимум 3 колонки).
 * @param viewportWidth Текущая ширина окна в пикселях.
 * @returns Количество колонок от 1 до 3.
 */
export function resolveWishesColumnCount(viewportWidth: number): number {
  if (viewportWidth >= 900) {
    return 3;
  }
  if (viewportWidth >= 580) {
    return 2;
  }
  return 1;
}

/**
 * Разбивает список поздравлений на чередующиеся сегменты обычной masonry-сетки
 * и полноширинных карточек (растягивающихся на все колонки сетки).
 * @param items Исходный список плиток поздравлений.
 * @returns Упорядоченный массив сегментов для рендера.
 */
export function splitWishesIntoSegments(items: WishCardItem[]): WishesGridSegment[] {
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
 * Оценивает естественную высоту одной плитки в пикселях до первого DOM-измерения.
 * @param item Данные плитки поздравления.
 * @param columnWidthPx Примерная ширина одной колонки в пикселях.
 * @returns Расчётная высота плитки в пикселях.
 */
export function estimateWishTileHeight(item: WishCardItem, columnWidthPx: number): number {
  let height = 1;

  if (item.image && item.image.width > 0) {
    height += columnWidthPx * (item.image.height / item.image.width);
  }

  if (item.author || item.meta || item.text) {
    // Внутренние вертикальные отступы текстового блока (16px + 18px)
    height += 34;
  }

  if (item.author || item.meta) {
    height += 24;
  }

  if (item.text) {
    const charsPerLine = Math.max(20, Math.floor((columnWidthPx - 36) / 8.0));
    const paragraphs = item.text
      .split(/\n\s*\n/)
      .map((chunk) => chunk.trim())
      .filter(Boolean);

    let lineCount = 0;
    for (const paragraph of paragraphs) {
      const explicitLines = paragraph.split('\n');
      for (const line of explicitLines) {
        lineCount += Math.max(1, Math.ceil(line.trim().length / charsPerLine));
      }
    }
    height += lineCount * 22.6 + Math.max(0, paragraphs.length - 1) * 10;
  }

  return Math.max(64, height);
}

/**
 * Вычисляет разброс между самой высокой и самой короткой колонкой.
 * @param heights Текущие суммарные высоты колонок.
 * @returns Разница maxHeight - minHeight в пикселях.
 */
function computeHeightSpread(heights: number[]): number {
  let minH = Infinity;
  let maxH = -Infinity;
  for (let i = 0; i < heights.length; i += 1) {
    if (heights[i] < minH) {
      minH = heights[i];
    }
    if (heights[i] > maxH) {
      maxH = heights[i];
    }
  }
  return maxH - minH;
}

/**
 * Распределяет обычные плитки по колонкам и балансирует итоговые высоты колонок
 * с помощью локальных переносов и парных обменов, опираясь на измеренные DOM-высоты
 * (или на аналитическую оценку до первого замера).
 * @param items Массив обычных плиток одного masonry-сегмента.
 * @param columnCount Текущее число колонок (1..3).
 * @param containerWidthPx Ширина контейнера сетки в пикселях.
 * @param measuredHeights Карта фактически измеренных естественных высот плиток по их id.
 * @returns Сбалансированный массив колонок с плитками.
 */
export function distributeBalancedColumns(
  items: WishCardItem[],
  columnCount: number,
  containerWidthPx: number,
  measuredHeights?: Record<string, number>,
): WishCardItem[][] {
  if (columnCount <= 1) {
    return [items];
  }

  const cols: WishCardItem[][] = Array.from({ length: columnCount }, () => []);
  const heights = new Array<number>(columnCount).fill(0);
  const approxColumnWidth = Math.max(240, containerWidthPx / columnCount);

  const getHeight = (item: WishCardItem): number => {
    const measured = measuredHeights?.[item.id];
    if (typeof measured === 'number' && Number.isFinite(measured) && measured > 20) {
      return measured;
    }
    return estimateWishTileHeight(item, approxColumnWidth);
  };

  // Шаг 1: первичная укладка в самую короткую на текущий момент колонку с сохранением порядка сверху вниз
  for (const item of items) {
    let shortestIndex = 0;
    for (let i = 1; i < columnCount; i += 1) {
      if (heights[i] < heights[shortestIndex]) {
        shortestIndex = i;
      }
    }
    cols[shortestIndex].push(item);
    heights[shortestIndex] += getHeight(item);
  }

  // Шаг 2: локальная балансировка (перенос одной плитки или обмен пары плиток между самой высокой и самой короткой колонками)
  for (let iter = 0; iter < MAX_BALANCE_ITERATIONS; iter += 1) {
    const currentSpread = computeHeightSpread(heights);
    if (currentSpread <= BALANCE_TARGET_SPREAD_PX) {
      break;
    }

    let tallIdx = 0;
    let shortIdx = 0;
    for (let i = 1; i < columnCount; i += 1) {
      if (heights[i] > heights[tallIdx]) {
        tallIdx = i;
      }
      if (heights[i] < heights[shortIdx]) {
        shortIdx = i;
      }
    }

    if (tallIdx === shortIdx) {
      break;
    }

    let bestSpread = currentSpread;
    let bestAction:
      | { kind: 'move'; fromPos: number }
      | { kind: 'swap'; tallPos: number; shortPos: number }
      | null = null;

    const tallCol = cols[tallIdx];
    const shortCol = cols[shortIdx];

    // Вариант A: перенос одной плитки из самой высокой колонки в самую короткую (при наличии >= 2 плиток)
    if (tallCol.length > 1) {
      for (let i = 0; i < tallCol.length; i += 1) {
        const h = getHeight(tallCol[i]);
        const trial = heights.slice();
        trial[tallIdx] -= h;
        trial[shortIdx] += h;
        const spread = computeHeightSpread(trial);
        if (spread + 1 < bestSpread) {
          bestSpread = spread;
          bestAction = { kind: 'move', fromPos: i };
        }
      }
    }

    // Вариант B: парный обмен плиток между самой высокой и самой короткой колонками
    for (let i = 0; i < tallCol.length; i += 1) {
      const hTall = getHeight(tallCol[i]);
      for (let j = 0; j < shortCol.length; j += 1) {
        const hShort = getHeight(shortCol[j]);
        if (hTall <= hShort) {
          continue;
        }
        const delta = hTall - hShort;
        const trial = heights.slice();
        trial[tallIdx] -= delta;
        trial[shortIdx] += delta;
        const spread = computeHeightSpread(trial);
        if (spread + 1 < bestSpread) {
          bestSpread = spread;
          bestAction = { kind: 'swap', tallPos: i, shortPos: j };
        }
      }
    }

    if (!bestAction) {
      break;
    }

    if (bestAction.kind === 'move') {
      const [moved] = tallCol.splice(bestAction.fromPos, 1);
      const h = getHeight(moved);
      shortCol.push(moved);
      heights[tallIdx] -= h;
      heights[shortIdx] += h;
    } else {
      const tallItem = tallCol[bestAction.tallPos];
      const shortItem = shortCol[bestAction.shortPos];
      const delta = getHeight(tallItem) - getHeight(shortItem);
      tallCol[bestAction.tallPos] = shortItem;
      shortCol[bestAction.shortPos] = tallItem;
      heights[tallIdx] -= delta;
      heights[shortIdx] += delta;
    }
  }

  return cols;
}
