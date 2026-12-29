/**
 * Процедурный генератор плёночных текстур и зернистых туманов для сборной шапки crownvetch.
 * Создаёт предрасчитанные offscreen-текстуры один раз при загрузке:
 * - бесшовный тайл аналогового зерна фотолаборатории (без SVG feTurbulence и CPU-перерасчётов);
 * - объёмные зернистые облака тумана с ризографической/плёночной фактурой для слоёв под спрайтами,
 *   под полароидами, вокруг часов и на переднем плане;
 * - предзапечённые мягкие кольца воронки взамен тяжёлого CSS filter: blur(36px).
 */

/** Параметры одного процедурного зернистого облака тумана */
export interface GrainyMistStampOptions {
  /** Размер квадратной текстуры (px) */
  size: number;
  /** Основной RGB-оттенок тумана [r, g, b] */
  color: [number, number, number];
  /** Вторичный RGB-оттенок внутреннего ядра тумана [r, g, b] */
  accentColor?: [number, number, number];
  /** Интенсивность зернистой фактуры в облаке (0..1) */
  grainStrength: number;
  /** Плотность/непрозрачность ядра тумана (0..1) */
  density: number;
  /** Детерминированное зерно генератора для стабильной формы облака */
  seed: number;
}

/**
 * Простой быстрый детерминированный PRNG (Mulberry32) для повторяемой генерации зерна и облаков.
 * @param seed Начальное целое число-зерно.
 * @returns Функция, возвращающая псевдослучайное число в диапазоне [0, 1).
 */
export function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Кэш бесшовного dataURL аналогового зерна, чтобы не генерировать его повторно */
let cachedFilmGrainUrl: string | null = null;

/**
 * Генерирует бесшовную 192×192 текстуру плёночного зерна darkroom и возвращает её как PNG dataURL.
 * Используется поверх всей шапки и внутри полароид-карточек без нагрузки на GPU в каждом кадре.
 * @returns Data URL готовой текстуры зерна (или пустая строка в SSR-окружении).
 */
export function getFilmGrainPatternUrl(): string {
  if (cachedFilmGrainUrl !== null) {
    return cachedFilmGrainUrl;
  }
  if (typeof document === 'undefined') {
    return '';
  }

  const size = 192;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return '';
  }

  const imgData = ctx.createImageData(size, size);
  const data = imgData.data;
  const rand = createSeededRandom(20261229);

  // Формируем органичное монохромное серебряное зерно с лёгким тёпло-холодным смещением
  for (let i = 0; i < data.length; i += 4) {
    const n1 = rand();
    const n2 = rand();
    // Треугольное распределение даёт естественную фотографическую зернистость без резкой ряби
    const centered = (n1 + n2) * 0.5;
    const isSpeck = rand() > 0.965;
    const luma = isSpeck
      ? Math.round(212 + rand() * 43)
      : Math.round(92 + centered * 116);

    data[i] = Math.min(255, luma + 4);
    data[i + 1] = Math.min(255, luma + 2);
    data[i + 2] = Math.min(255, luma + 8);
    data[i + 3] = isSpeck ? 140 : Math.round(38 + Math.abs(centered - 0.5) * 125);
  }

  ctx.putImageData(imgData, 0, 0);
  cachedFilmGrainUrl = canvas.toDataURL('image/png');
  return cachedFilmGrainUrl;
}

/**
 * Создаёт предзапечённый offscreen-холст с объёмным зернистым облаком тумана.
 * Сочетает несколько мягких органичных долей дымки и попиксельную дизер-зернистость,
 * благодаря чему туман выглядит фактурно, воздушно и не требует live-размытия на GPU.
 * @param options Настройки размера, палитры, зернистости и формы облака.
 * @returns Готовый HTMLCanvasElement с прозрачными краями.
 */
export function createGrainyMistStamp(options: GrainyMistStampOptions): HTMLCanvasElement {
  const { size, color, accentColor, grainStrength, density, seed } = options;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return canvas;
  }

  const rand = createSeededRandom(seed);
  const cx = size * 0.5;
  const cy = size * 0.5;

  // Рисуем 5–7 перекрывающихся мягких долей дымки для естественного силуэта облака
  const lobeCount = 6;
  for (let i = 0; i < lobeCount; i += 1) {
    const angle = (i / lobeCount) * Math.PI * 2 + rand() * 0.9;
    const dist = (0.06 + rand() * 0.16) * size;
    const lx = cx + Math.cos(angle) * dist;
    const ly = cy + Math.sin(angle) * dist * 0.85;
    const radius = (0.24 + rand() * 0.22) * size;
    const useAccent = accentColor && i % 2 === 1;
    const [r, g, b] = useAccent ? accentColor : color;
    const lobeAlpha = density * (0.22 + rand() * 0.22);

    const grad = ctx.createRadialGradient(lx, ly, 0, lx, ly, radius);
    grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${lobeAlpha.toFixed(3)})`);
    grad.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, ${(lobeAlpha * 0.52).toFixed(3)})`);
    grad.addColorStop(0.78, `rgba(${r}, ${g}, ${b}, ${(lobeAlpha * 0.14).toFixed(3)})`);
    grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(lx, ly, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Наносим попиксельную фактурную зернистость прямо в альфу и яркость облака
  const imgData = ctx.getImageData(0, 0, size, size);
  const data = imgData.data;
  const invHalf = 1 / (size * 0.5);

  for (let y = 0; y < size; y += 1) {
    const dy = (y - cy) * invHalf;
    for (let x = 0; x < size; x += 1) {
      const idx = (y * size + x) * 4;
      const baseAlpha = data[idx + 3];
      if (baseAlpha < 2) {
        continue;
      }

      const dx = (x - cx) * invHalf;
      const radialFalloff = Math.max(0, 1 - Math.hypot(dx, dy));

      // Комбинируем мелкое зерно и редкие яркие «пылинки» тумана для тактильной глубины
      const n = rand();
      const stipple = 1 - grainStrength + n * (grainStrength * 1.65);
      const brightGrain = rand() > 0.968 ? 28 * grainStrength : 0;

      data[idx] = Math.min(255, data[idx] + brightGrain);
      data[idx + 1] = Math.min(255, data[idx + 1] + brightGrain);
      data[idx + 2] = Math.min(255, data[idx + 2] + brightGrain * 1.15);

      // Мягко растворяем края облака, чтобы не было заметно границ квадрата
      const edgeMask = Math.min(1, radialFalloff * 2.1);
      data[idx + 3] = Math.max(0, Math.min(255, Math.round(baseAlpha * stipple * edgeMask)));
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

/**
 * Предзапекает мягкое закрученное кольцо воронки в offscreen-холст без live CSS filter: blur().
 * Вращение готового растрового кольца выполняется исключительно на GPU-композиторе за ~0.1 мс.
 * @param size Размер текстуры воронки (px).
 * @param variant Внешнее или внутреннее кольцо воронки.
 * @returns Готовый HTMLCanvasElement с предразмытым спиральным свечением и зерном.
 */
export function createPrebakedSwirlCanvas(
  size: number,
  variant: 'outer' | 'inner',
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return canvas;
  }

  const cx = size * 0.5;
  const cy = size * 0.5;
  const maxR = size * 0.48;
  const rand = createSeededRandom(variant === 'outer' ? 918273 : 445566);

  // Строим мягкие дуги воронки из градиентных секторов и перекрывающихся туманных пятен
  const armCount = variant === 'outer' ? 5 : 4;
  const palette: Array<[number, number, number, number]> =
    variant === 'outer'
      ? [
          [59, 199, 214, 0.085],
          [116, 94, 152, 0.095],
          [232, 190, 103, 0.065],
          [66, 128, 154, 0.085],
          [94, 82, 138, 0.075],
        ]
      : [
          [110, 206, 232, 0.11],
          [232, 190, 103, 0.085],
          [78, 158, 184, 0.10],
          [130, 102, 168, 0.085],
        ];

  for (let arm = 0; arm < armCount; arm += 1) {
    const [r, g, b, alpha] = palette[arm % palette.length];
    const baseAngle = (arm / armCount) * Math.PI * 2;
    const steps = 10;

    for (let s = 0; s < steps; s += 1) {
      const t = s / (steps - 1);
      const angle = baseAngle + t * (variant === 'outer' ? 1.55 : -1.75);
      const dist = maxR * (0.24 + t * 0.62);
      const px = cx + Math.cos(angle) * dist;
      const py = cy + Math.sin(angle) * dist;
      const rad = maxR * (0.22 + t * 0.14);
      const a = alpha * (1 - t * 0.45);

      const grad = ctx.createRadialGradient(px, py, 0, px, py, rad);
      grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`);
      grad.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, ${(a * 0.38).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Добавляем лёгкую зернистость прямо в текстуру воронки, чтобы градиенты не давали бандинг
  const imgData = ctx.getImageData(0, 0, size, size);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] > 2) {
      const factor = 0.78 + rand() * 0.44;
      data[i + 3] = Math.min(255, Math.round(data[i + 3] * factor));
    }
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}
