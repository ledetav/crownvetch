/**
 * Процедурный Canvas 2D рендерер старинного латунного оптического нониуса XIX века
 * для Интерактива #3А (Сцена 5.3 Акта III).
 * Генерирует текстуры точёной латуни, тёмной бронзы и патины с зернистостью,
 * отрисовывает три концентрических поворотных кольца со шкалами и центральную
 * оптическую камеру с тремя стеклянными линзами, сводящимися в единую ось.
 */

/** Индекс одного из трёх поворотных колец прибора (0 — градусы, 1 — минуты, 2 — рефракция) */
export type VernierRingIndex = 0 | 1 | 2;

/** Текущее положение трёх поворотных колец латунного нониуса */
export interface VernierDialState {
  /** Значение внешнего кольца градусов склонения (39°..49°, цель 44°) */
  deg: number;
  /** Значение среднего кольца угловых минут (0'..60', цель 45') */
  min: number;
  /** Значение внутреннего кольца поправки на рефракцию в угловых минутах (0'..240', цель 135' = +2° 15') */
  ref: number;
  /** Индекс кольца под курсором или -1 */
  hoveredRing: VernierRingIndex | -1;
  /** Индекс удерживаемого/выбранного кольца или -1 */
  activeRing: VernierRingIndex | -1;
  /** Анимационное время в секундах (для лёгкого дыхания блика свечи и пылинок) */
  time: number;
  /** Прогресс финальной фиксации прибора (0..1) */
  lockProgress: number;
}

/** Результат проверки совпадения всех трёх колец прибора */
export interface VernierAlignmentStatus {
  /** Совпало ли внешнее кольцо градусов */
  degOk: boolean;
  /** Совпало ли среднее кольцо минут */
  minOk: boolean;
  /** Совпало ли внутреннее кольцо рефракции */
  refOk: boolean;
  /** Совпали ли все три кольца и сведены ли линзы */
  allOk: boolean;
  /** Нормализованная степень оптической резкости (0..1) */
  focusScore: number;
}

/** Кэш предварительно сгенерированных текстур точёного металла */
export interface VernierTextureSet {
  /** Тёплая античная латунь для внешнего кольца градусов */
  brass: HTMLCanvasElement;
  /** Тёмная копчёная бронза для корпуса и среднего кольца минут */
  bronze: HTMLCanvasElement;
  /** Сатинированная золотистая латунь для внутреннего кольца рефракции */
  gold: HTMLCanvasElement;
}

/** Целевые параметры калибровки по памятке из дневника Лин Сюаня (42° 30' + 2° 15' = 44° 45') */
export const VERNIER_TARGETS = {
  deg: 44.0,
  min: 45.0,
  ref: 135.0, // +2° 15'
  degTolerance: 0.32,
  minTolerance: 3.0,
  refTolerance: 8.5,
} as const;

/** Нормализованные радиусы колец относительно базового радиуса прибора R */
export const VERNIER_RADII = {
  outerBody: 0.99,
  ring0Outer: 0.92,
  ring0Inner: 0.75,
  ring1Outer: 0.74,
  ring1Inner: 0.57,
  ring2Outer: 0.56,
  ring2Inner: 0.43,
  chamber: 0.415,
} as const;

/**
 * Детерминированный ГПСЧ (Mulberry32) для стабильной зернистости металла и звёздного поля.
 * @param seed Начальное целое зерно генератора.
 * @returns Функция, возвращающая псевдослучайное число в диапазоне [0, 1).
 */
function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Описание одной звезды в оптическом поле окуляра */
interface OcularStar {
  x: number;
  y: number;
  r: number;
  a: number;
  warm: boolean;
  primary?: boolean;
}

/** Предрассчитанное звёздное поле в глубине оптической камеры */
const OCULAR_STARS: OcularStar[] = (() => {
  const rand = createSeededRandom(18591124);
  const list: OcularStar[] = Array.from({ length: 44 }, () => ({
    x: (rand() - 0.5) * 1.66,
    y: (rand() - 0.5) * 1.66,
    r: 0.7 + rand() * 1.8,
    a: 0.36 + rand() * 0.64,
    warm: rand() > 0.64,
  }));
  list.push({ x: 0, y: 0, r: 3.1, a: 1, warm: false, primary: true });
  return list;
})();

/**
 * Генерирует процедурную offscreen-текстуру точёной латуни/бронзы с микроцарапинами,
 * неравномерной патиной и мелкозернистым шумом поверхности.
 * @param size Размер квадратной текстуры в пикселях.
 * @param baseRgb Базовый RGB-цвет металла.
 * @param grainStrength Интенсивность зернистости и токарных рисок.
 * @param patinaStrength Интенсивность пятен окисления и патины.
 * @param seed Зерно ГПСЧ для уникального рисунка поверхности.
 * @returns Готовый offscreen-элемент canvas с текстурой металла.
 */
function createBrushedMetalTexture(
  size: number,
  baseRgb: [number, number, number],
  grainStrength: number,
  patinaStrength: number,
  seed: number,
): HTMLCanvasElement {
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const ctx = off.getContext('2d');
  if (!ctx) {
    return off;
  }

  const rand = createSeededRandom(seed);
  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = `rgb(${baseRgb[0]}, ${baseRgb[1]}, ${baseRgb[2]})`;
  ctx.fillRect(0, 0, size, size);

  // Концентрические следы токарной обработки XIX века
  for (let i = 0; i < 640; i += 1) {
    const r = rand() * (size * 0.52);
    const a0 = rand() * Math.PI * 2;
    const span = 0.25 + rand() * 1.4;
    const bright = rand() > 0.46;
    ctx.beginPath();
    ctx.arc(cx, cy, r, a0, a0 + span);
    ctx.strokeStyle = bright
      ? `rgba(255, 232, 178, ${0.025 + rand() * 0.055 * grainStrength})`
      : `rgba(24, 15, 8, ${0.035 + rand() * 0.07 * grainStrength})`;
    ctx.lineWidth = 0.6 + rand() * 1.4;
    ctx.stroke();
  }

  // Пятна старой патины и приглушённого окисления
  for (let i = 0; i < 150; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 8 + rand() * 38;
    const isVerdigris = rand() > 0.85;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, rad);
    if (isVerdigris) {
      grad.addColorStop(0, `rgba(62, 92, 78, ${0.07 * patinaStrength})`);
      grad.addColorStop(1, 'rgba(62, 92, 78, 0)');
    } else {
      grad.addColorStop(0, `rgba(34, 21, 10, ${0.14 * patinaStrength})`);
      grad.addColorStop(1, 'rgba(34, 21, 10, 0)');
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  // Мелкозернистый шум поверхности металла
  const imgData = ctx.getImageData(0, 0, size, size);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const n = (rand() - 0.5) * 26 * grainStrength;
    data[i] = Math.max(0, Math.min(255, data[i] + n));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + n * 0.92));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + n * 0.78));
  }
  ctx.putImageData(imgData, 0, 0);

  return off;
}

/**
 * Создаёт полный комплект процедурных металлических текстур для прибора.
 * Вызывается один раз при монтировании компонента.
 * @returns Набор кэшированных offscreen-текстур латуни и бронзы.
 */
export function createVernierTextures(): VernierTextureSet {
  return {
    brass: createBrushedMetalTexture(512, [154, 118, 64], 1.15, 1.1, 101),
    bronze: createBrushedMetalTexture(512, [94, 67, 42], 1.25, 1.25, 202),
    gold: createBrushedMetalTexture(512, [182, 146, 86], 1.0, 0.9, 303),
  };
}

/**
 * Вычисляет статус совпадения каждого кольца и общую оптическую резкость (0..1).
 * @param deg Текущее значение внешнего кольца градусов.
 * @param min Текущее значение среднего кольца минут.
 * @param ref Текущее значение внутреннего кольца рефракции (в минутах).
 * @returns Статус калибровки всех трёх колец.
 */
export function evaluateVernierAlignment(
  deg: number,
  min: number,
  ref: number,
): VernierAlignmentStatus {
  const degErr = Math.abs(deg - VERNIER_TARGETS.deg);
  const rawMinDiff = Math.abs(((min % 60) + 60) % 60 - VERNIER_TARGETS.min);
  const minErr = Math.min(rawMinDiff, 60 - rawMinDiff);
  const rawRefDiff = Math.abs(((ref % 240) + 240) % 240 - VERNIER_TARGETS.ref);
  const refErr = Math.min(rawRefDiff, 240 - rawRefDiff);

  const degOk = degErr <= VERNIER_TARGETS.degTolerance;
  const minOk = minErr <= VERNIER_TARGETS.minTolerance;
  const refOk = refErr <= VERNIER_TARGETS.refTolerance;
  const focusScore =
    (Math.max(0, 1 - degErr / 3.5) +
      Math.max(0, 1 - minErr / 24) +
      Math.max(0, 1 - refErr / 90)) /
    3;

  return {
    degOk,
    minOk,
    refOk,
    allOk: degOk && minOk && refOk,
    focusScore,
  };
}

/**
 * Определяет, на какое поворотное кольцо указывает курсор (по расстоянию от центра холста).
 * @param normDist Расстояние от центра прибора, нормированное на базовый радиус R.
 * @returns Индекс кольца (0, 1, 2) или -1, если курсор вне подвижных колец.
 */
export function hitTestVernierRing(normDist: number): VernierRingIndex | -1 {
  if (normDist >= VERNIER_RADII.ring0Inner && normDist <= VERNIER_RADII.ring0Outer + 0.03) {
    return 0;
  }
  if (normDist >= VERNIER_RADII.ring1Inner && normDist < VERNIER_RADII.ring0Inner) {
    return 1;
  }
  if (normDist >= VERNIER_RADII.ring2Inner - 0.02 && normDist < VERNIER_RADII.ring1Inner) {
    return 2;
  }
  return -1;
}

/** Преобразует значение градусов в угол поворота внешнего кольца (44° наверху под визиром) */
function degToAngle(deg: number): number {
  return -((deg - 44) / 12) * Math.PI * 2;
}

/** Преобразует значение угловых минут в угол поворота среднего кольца */
function minToAngle(min: number): number {
  return -((min / 60) * Math.PI * 2);
}

/** Преобразует значение рефракции (в минутах, цикл 240') в угол поворота внутреннего кольца */
function refToAngle(refMin: number): number {
  return -((refMin / 240) * Math.PI * 2);
}

/**
 * Отрисовывает круглый латунный винт со шлицем в указанной точке.
 */
function drawBrassScrew(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rad: number,
  slotAngle: number,
): void {
  ctx.save();
  ctx.translate(x, y);
  const grad = ctx.createRadialGradient(-rad * 0.3, -rad * 0.3, 1, 0, 0, rad);
  grad.addColorStop(0, '#f3d497');
  grad.addColorStop(0.55, '#9d763e');
  grad.addColorStop(1, '#3b2812');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, rad, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(14, 8, 4, 0.85)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.rotate(slotAngle);
  ctx.beginPath();
  ctx.moveTo(-rad * 0.72, 0);
  ctx.lineTo(rad * 0.72, 0);
  ctx.strokeStyle = 'rgba(18, 10, 5, 0.9)';
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.restore();
}

/**
 * Отрисовывает одно металлическое кольцо с вращающейся текстурой,
 * неподвижным свечным освещением сверху-слева и фасками.
 */
function drawMetalRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  tex: HTMLCanvasElement,
  rotAngle: number,
  isActive: boolean,
  isAligned: boolean,
  knurled: boolean,
  candleShimmer: number,
): void {
  ctx.save();
  ctx.translate(cx, cy);

  ctx.beginPath();
  ctx.arc(0, 0, outerR, 0, Math.PI * 2);
  ctx.arc(0, 0, innerR, 0, Math.PI * 2, true);
  ctx.clip();

  // Вращающаяся текстура точёного металла
  ctx.save();
  ctx.rotate(rotAngle);
  ctx.drawImage(tex, -outerR, -outerR, outerR * 2, outerR * 2);
  ctx.restore();

  // Неподвижный направленный свет свечи сверху-слева (физичный блик не вращается вместе с кольцом)
  const lightGrad = ctx.createLinearGradient(
    -outerR * 0.85,
    -outerR * 0.85,
    outerR * 0.85,
    outerR * 0.85,
  );
  lightGrad.addColorStop(0, `rgba(255, 228, 174, ${(0.34 + candleShimmer).toFixed(3)})`);
  lightGrad.addColorStop(0.32, 'rgba(255, 214, 140, 0.08)');
  lightGrad.addColorStop(0.65, 'rgba(18, 11, 5, 0.16)');
  lightGrad.addColorStop(1, 'rgba(8, 5, 2, 0.52)');
  ctx.fillStyle = lightGrad;
  ctx.fillRect(-outerR, -outerR, outerR * 2, outerR * 2);

  // Мелкая накатка (насечка) для тактильного захвата по внешнему краю
  if (knurled) {
    ctx.save();
    ctx.rotate(rotAngle);
    const teeth = 144;
    for (let i = 0; i < teeth; i += 1) {
      const a = (i / teeth) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (outerR - 14), Math.sin(a) * (outerR - 14));
      ctx.lineTo(Math.cos(a) * outerR, Math.sin(a) * outerR);
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 232, 182, 0.28)' : 'rgba(14, 8, 4, 0.55)';
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }
    ctx.restore();
  }

  // Деликатное свечение активного или совпавшего кольца
  if (isActive || isAligned) {
    ctx.beginPath();
    ctx.arc(0, 0, outerR - 3, 0, Math.PI * 2);
    ctx.strokeStyle = isAligned ? 'rgba(130, 236, 216, 0.58)' : 'rgba(255, 220, 146, 0.56)';
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  ctx.restore();

  // Фаски и тёмные канавки между кольцами
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.arc(0, 0, outerR, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(16, 10, 5, 0.82)';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, outerR - 2.5, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 226, 168, 0.28)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, innerR, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(8, 5, 2, 0.92)';
  ctx.lineWidth = 4.5;
  ctx.stroke();
  ctx.restore();
}

/**
 * Отрисовывает одну стеклянную оптическую линзу с выпуклым бликом, каустикой и хроматической кромкой.
 */
function drawOpticalLens(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rad: number,
  tintRgb: [number, number, number],
  rimColor: string,
  aligned: boolean,
  hasReticle: boolean,
  rotAngle: number,
): void {
  ctx.save();
  ctx.translate(x, y);

  // Хроматическая аберрация по краю линзы, пока она не сведена в центр
  if (!aligned) {
    ctx.beginPath();
    ctx.arc(2.5, -1.5, rad + 2, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 168, 92, 0.24)';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(-2.5, 1.5, rad + 2, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(96, 212, 232, 0.26)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // Выпуклое стекло линзы
  const glassGrad = ctx.createRadialGradient(-rad * 0.28, -rad * 0.28, rad * 0.08, 0, 0, rad);
  glassGrad.addColorStop(0, `rgba(${tintRgb[0]}, ${tintRgb[1]}, ${tintRgb[2]}, 0.14)`);
  glassGrad.addColorStop(0.68, `rgba(${tintRgb[0]}, ${tintRgb[1]}, ${tintRgb[2]}, 0.07)`);
  glassGrad.addColorStop(0.92, `rgba(${tintRgb[0]}, ${tintRgb[1]}, ${tintRgb[2]}, 0.26)`);
  glassGrad.addColorStop(1, 'rgba(255, 246, 224, 0.36)');

  ctx.fillStyle = glassGrad;
  ctx.beginPath();
  ctx.arc(0, 0, rad, 0, Math.PI * 2);
  ctx.fill();

  // Серповидный блик на стекле
  ctx.beginPath();
  ctx.arc(0, 0, rad * 0.84, -Math.PI * 0.85, -Math.PI * 0.32);
  ctx.strokeStyle = 'rgba(255, 248, 230, 0.42)';
  ctx.lineWidth = Math.max(2, rad * 0.055);
  ctx.lineCap = 'round';
  ctx.stroke();

  // Встречная каустика снизу-справа
  ctx.beginPath();
  ctx.arc(0, 0, rad * 0.86, Math.PI * 0.16, Math.PI * 0.44);
  ctx.strokeStyle = aligned ? 'rgba(136, 240, 220, 0.45)' : 'rgba(246, 198, 120, 0.25)';
  ctx.lineWidth = Math.max(1.5, rad * 0.035);
  ctx.stroke();

  // Тонкая гравированная оптическая сетка на средней линзе
  if (hasReticle) {
    ctx.save();
    ctx.rotate(rotAngle);
    ctx.strokeStyle = aligned ? 'rgba(155, 242, 224, 0.56)' : 'rgba(232, 206, 152, 0.34)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-rad * 0.78, 0);
    ctx.lineTo(-rad * 0.2, 0);
    ctx.moveTo(rad * 0.2, 0);
    ctx.lineTo(rad * 0.78, 0);
    ctx.moveTo(0, -rad * 0.78);
    ctx.lineTo(0, -rad * 0.2);
    ctx.moveTo(0, rad * 0.2);
    ctx.lineTo(0, rad * 0.78);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, rad * 0.36, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Тонкая металлическая оправа линзы
  ctx.beginPath();
  ctx.arc(0, 0, rad, 0, Math.PI * 2);
  ctx.strokeStyle = aligned ? 'rgba(154, 244, 224, 0.76)' : rimColor;
  ctx.lineWidth = aligned ? 2.8 : 2.2;
  ctx.stroke();

  ctx.restore();
}

/**
 * Отрисовывает полный кадр круглого латунного нониуса на переданном Canvas 2D контексте.
 * @param ctx Контекст 2D холста (ожидается квадратный холст, например 1120×1120).
 * @param textures Кэш процедурных текстур латуни и бронзы.
 * @param state Текущее состояние колец, наведения и анимации.
 * @returns Вычисленный статус совпадения всех трёх колец.
 */
export function renderVernierInstrument(
  ctx: CanvasRenderingContext2D,
  textures: VernierTextureSet,
  state: VernierDialState,
): VernierAlignmentStatus {
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;
  const cx = width / 2;
  const cy = height / 2;
  const R = width * 0.428;

  ctx.clearRect(0, 0, width, height);

  const status = evaluateVernierAlignment(state.deg, state.min, state.ref);
  const { degOk, minOk, refOk, allOk, focusScore } = status;
  // Мягкое дыхание пламени свечи на бликах латуни
  const candleShimmer = Math.sin(state.time * 2.1) * 0.018 + Math.sin(state.time * 4.7) * 0.008;

  // 1. Глубокая тень прибора на деревянном верстаке
  ctx.save();
  ctx.shadowColor = 'rgba(7, 4, 2, 0.78)';
  ctx.shadowBlur = 46;
  ctx.shadowOffsetX = 20;
  ctx.shadowOffsetY = 26;
  ctx.beginPath();
  ctx.arc(cx, cy, R * VERNIER_RADII.outerBody, 0, Math.PI * 2);
  ctx.fillStyle = '#1b120b';
  ctx.fill();
  ctx.restore();

  // 2. Внешний неподвижный корпус из тёмной бронзы + 4 латунных винта
  drawMetalRing(
    ctx,
    cx,
    cy,
    R * VERNIER_RADII.ring0Outer,
    R * VERNIER_RADII.outerBody,
    textures.bronze,
    0.4,
    false,
    false,
    false,
    candleShimmer,
  );
  [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75].forEach((a, i) => {
    drawBrassScrew(
      ctx,
      cx + Math.cos(a) * R * 0.955,
      cy + Math.sin(a) * R * 0.955,
      11,
      a + i * 0.5,
    );
  });

  // 3. Кольцо 0 (внешнее): Градусы (39°..50°, цель 44°)
  const aDeg = degToAngle(state.deg);
  drawMetalRing(
    ctx,
    cx,
    cy,
    R * VERNIER_RADII.ring0Inner,
    R * VERNIER_RADII.ring0Outer,
    textures.brass,
    aDeg,
    state.hoveredRing === 0 || state.activeRing === 0,
    degOk,
    true,
    candleShimmer,
  );

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(aDeg);
  for (let i = 0; i < 48; i += 1) {
    const tickAngle = -Math.PI / 2 + (i / 48) * Math.PI * 2;
    const isMajor = i % 4 === 0;
    const isHalf = i % 2 === 0;
    const rOut = R * 0.89;
    const rIn = isMajor ? R * 0.835 : isHalf ? R * 0.855 : R * 0.87;
    ctx.beginPath();
    ctx.moveTo(Math.cos(tickAngle) * rIn, Math.sin(tickAngle) * rIn);
    ctx.lineTo(Math.cos(tickAngle) * rOut, Math.sin(tickAngle) * rOut);
    ctx.strokeStyle = isMajor ? 'rgba(20, 12, 6, 0.88)' : 'rgba(28, 17, 9, 0.62)';
    ctx.lineWidth = isMajor ? 2.8 : 1.5;
    ctx.stroke();

    if (isMajor) {
      const degIndex = i / 4;
      const degLabel = 44 + (degIndex <= 6 ? degIndex : degIndex - 12);
      ctx.save();
      ctx.rotate(tickAngle + Math.PI / 2);
      ctx.fillStyle = degLabel === 44 ? '#231108' : '#2a180c';
      ctx.font = 'bold 26px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${degLabel}°`, 0, -R * 0.798);
      ctx.restore();
    }
  }
  ctx.restore();

  // 4. Кольцо 1 (среднее): Угловые минуты (00'..55', цель 45')
  const aMin = minToAngle(state.min);
  drawMetalRing(
    ctx,
    cx,
    cy,
    R * VERNIER_RADII.ring1Inner,
    R * VERNIER_RADII.ring1Outer,
    textures.bronze,
    aMin,
    state.hoveredRing === 1 || state.activeRing === 1,
    minOk,
    false,
    candleShimmer,
  );

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(aMin);
  for (let i = 0; i < 60; i += 1) {
    const tickAngle = -Math.PI / 2 + (i / 60) * Math.PI * 2;
    const isQuarter = i % 15 === 0;
    const isFive = i % 5 === 0;
    const rOut = R * 0.728;
    const rIn = isQuarter ? R * 0.665 : isFive ? R * 0.688 : R * 0.708;
    ctx.beginPath();
    ctx.moveTo(Math.cos(tickAngle) * rIn, Math.sin(tickAngle) * rIn);
    ctx.lineTo(Math.cos(tickAngle) * rOut, Math.sin(tickAngle) * rOut);
    ctx.strokeStyle = isQuarter
      ? 'rgba(246, 222, 170, 0.92)'
      : isFive
        ? 'rgba(232, 198, 136, 0.72)'
        : 'rgba(218, 180, 118, 0.34)';
    ctx.lineWidth = isQuarter ? 2.8 : 1.5;
    ctx.stroke();

    if (isFive) {
      ctx.save();
      ctx.rotate(tickAngle + Math.PI / 2);
      ctx.fillStyle = isQuarter ? '#f4ddb0' : 'rgba(232, 204, 152, 0.8)';
      ctx.font = isQuarter ? 'bold 22px Georgia, serif' : '16px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${String(i).padStart(2, '0')}'`, 0, -R * 0.628);
      ctx.restore();
    }
  }
  ctx.restore();

  // 5. Кольцо 2 (внутреннее): Поправка на рефракцию (+0°..+3°45', цель +2°15')
  const aRef = refToAngle(state.ref);
  drawMetalRing(
    ctx,
    cx,
    cy,
    R * VERNIER_RADII.ring2Inner,
    R * VERNIER_RADII.ring2Outer,
    textures.gold,
    aRef,
    state.hoveredRing === 2 || state.activeRing === 2,
    refOk,
    false,
    candleShimmer,
  );

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(aRef);
  for (let i = 0; i < 32; i += 1) {
    const tickAngle = -Math.PI / 2 + (i / 32) * Math.PI * 2;
    const isMajor = i % 4 === 0;
    const isTargetTick = i === 18; // 18 × 7.5' = 135' = +2°15'
    const rOut = R * 0.548;
    const rIn = isMajor || isTargetTick ? R * 0.505 : R * 0.524;
    ctx.beginPath();
    ctx.moveTo(Math.cos(tickAngle) * rIn, Math.sin(tickAngle) * rIn);
    ctx.lineTo(Math.cos(tickAngle) * rOut, Math.sin(tickAngle) * rOut);
    ctx.strokeStyle = isTargetTick ? '#681e12' : 'rgba(24, 14, 7, 0.8)';
    ctx.lineWidth = isTargetTick ? 3.2 : isMajor ? 2.4 : 1.3;
    ctx.stroke();

    if (i % 8 === 0) {
      const deg = i / 8;
      ctx.save();
      ctx.rotate(tickAngle + Math.PI / 2);
      ctx.fillStyle = '#25150a';
      ctx.font = 'bold 18px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`+${deg}°`, 0, -R * 0.475);
      ctx.restore();
    }
  }
  ctx.restore();

  // 6. ЦЕНТРАЛЬНАЯ ОПТИЧЕСКАЯ КАМЕРА И ТРИ СВОДЯЩИЕСЯ ЛИНЗЫ
  const chamberR = R * VERNIER_RADII.chamber;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, chamberR, 0, Math.PI * 2);
  ctx.clip();

  const bgGrad = ctx.createRadialGradient(cx, cy, 12, cx, cy, chamberR);
  bgGrad.addColorStop(0, allOk ? '#13262e' : '#0d151c');
  bgGrad.addColorStop(0.65, '#070b10');
  bgGrad.addColorStop(1, '#020406');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(cx - chamberR, cy - chamberR, chamberR * 2, chamberR * 2);

  // Внутренние матовые диафрагмы тубуса
  [0.92, 0.78, 0.62].forEach((f) => {
    ctx.beginPath();
    ctx.arc(cx, cy, chamberR * f, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(218, 186, 128, 0.08)';
    ctx.lineWidth = 2;
    ctx.stroke();
  });

  // Звёздное небо в окуляре (размыто при расфокусе, резко при сведении линз)
  const blurPx = Math.max(0.4, (1 - focusScore) * 14);
  ctx.save();
  ctx.filter = `blur(${blurPx.toFixed(1)}px)`;
  OCULAR_STARS.forEach((s) => {
    const sx = cx + s.x * chamberR * 0.78;
    const sy = cy + s.y * chamberR * 0.78;
    ctx.beginPath();
    ctx.arc(
      sx,
      sy,
      s.primary ? s.r * (1.2 + (1 - focusScore) * 2.2) : s.r,
      0,
      Math.PI * 2,
    );
    ctx.fillStyle = s.primary
      ? `rgba(220, 250, 255, ${0.65 + focusScore * 0.35})`
      : s.warm
        ? `rgba(255, 224, 168, ${s.a * (0.4 + focusScore * 0.6)})`
        : `rgba(196, 230, 255, ${s.a * (0.4 + focusScore * 0.6)})`;
    ctx.fill();
  });
  ctx.restore();

  // Дифракционная звезда при сведении оптической оси
  if (focusScore > 0.75) {
    const glowAlpha = Math.min(1, (focusScore - 0.75) * 4 + state.lockProgress * 0.35);
    const starGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, chamberR * 0.56);
    starGrad.addColorStop(0, `rgba(225, 255, 248, ${(0.65 * glowAlpha).toFixed(3)})`);
    starGrad.addColorStop(0.25, `rgba(126, 232, 214, ${(0.28 * glowAlpha).toFixed(3)})`);
    starGrad.addColorStop(1, 'rgba(126, 232, 214, 0)');
    ctx.fillStyle = starGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, chamberR * 0.56, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = `rgba(220, 252, 246, ${(0.62 * glowAlpha).toFixed(3)})`;
    ctx.lineWidth = 1.6;
    [0, Math.PI / 2].forEach((ang) => {
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * -58, Math.sin(ang) * -58);
      ctx.lineTo(Math.cos(ang) * 58, Math.sin(ang) * 58);
      ctx.stroke();
    });
    ctx.restore();
  }

  // Неподвижное центральное прицельное кольцо окуляра
  ctx.beginPath();
  ctx.arc(cx, cy, chamberR * 0.28, 0, Math.PI * 2);
  ctx.strokeStyle = allOk ? 'rgba(155, 244, 224, 0.75)' : 'rgba(232, 196, 128, 0.34)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 6]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Вычисляем смещения трёх линз от оптической оси по ошибке каждого кольца
  const degSigned = state.deg - VERNIER_TARGETS.deg;
  const l1Dist = Math.min(chamberR * 0.44, Math.abs(degSigned) * 28);
  const l1Angle = -Math.PI * 0.75 + degSigned * 0.42;

  const minSigned = ((((state.min - VERNIER_TARGETS.min) % 60) + 90) % 60) - 30;
  const l2Dist = Math.min(chamberR * 0.4, Math.abs(minSigned) * 3.1);
  const l2Angle = Math.PI * 0.18 + minSigned * 0.06;

  const refSigned = ((((state.ref - VERNIER_TARGETS.ref) % 240) + 360) % 240) - 120;
  const l3Dist = Math.min(chamberR * 0.34, Math.abs(refSigned) * 0.72);
  const l3Angle = Math.PI * 0.78 + refSigned * 0.018;

  drawOpticalLens(
    ctx,
    cx + Math.cos(l1Angle) * l1Dist,
    cy + Math.sin(l1Angle) * l1Dist,
    chamberR * 0.56,
    [238, 194, 118],
    'rgba(222, 178, 102, 0.65)',
    degOk,
    false,
    0,
  );
  drawOpticalLens(
    ctx,
    cx + Math.cos(l2Angle) * l2Dist,
    cy + Math.sin(l2Angle) * l2Dist,
    chamberR * 0.42,
    [130, 218, 224],
    'rgba(136, 212, 220, 0.65)',
    minOk,
    true,
    aMin * 0.5,
  );
  drawOpticalLens(
    ctx,
    cx + Math.cos(l3Angle) * l3Dist,
    cy + Math.sin(l3Angle) * l3Dist,
    chamberR * 0.28,
    [220, 238, 255],
    'rgba(232, 220, 188, 0.78)',
    refOk,
    false,
    0,
  );

  // Микропылинки, плавно дрейфующие на стекле окуляра
  const dustSpecs = [
    { bx: -0.36, by: -0.24, r: 1.3, sp: 0.35 },
    { bx: 0.42, by: 0.18, r: 1.0, sp: 0.28 },
    { bx: -0.14, by: 0.46, r: 1.2, sp: 0.42 },
  ];
  dustSpecs.forEach((dust, idx) => {
    const dx = cx + (dust.bx + Math.sin(state.time * dust.sp + idx * 2) * 0.014) * chamberR;
    const dy = cy + (dust.by + Math.cos(state.time * dust.sp + idx) * 0.014) * chamberR;
    ctx.beginPath();
    ctx.arc(dx, dy, dust.r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 238, 200, 0.24)';
    ctx.fill();
  });

  // Глубокая тень окулярного колодца
  const wellShadow = ctx.createRadialGradient(cx, cy, chamberR * 0.74, cx, cy, chamberR);
  wellShadow.addColorStop(0, 'rgba(0, 0, 0, 0)');
  wellShadow.addColorStop(1, 'rgba(0, 0, 0, 0.76)');
  ctx.fillStyle = wellShadow;
  ctx.fillRect(cx - chamberR, cy - chamberR, chamberR * 2, chamberR * 2);

  // Общий стеклянный блик на верхнем защитном стекле
  const glassSheen = ctx.createLinearGradient(
    cx - chamberR,
    cy - chamberR,
    cx + chamberR * 0.4,
    cy + chamberR * 0.4,
  );
  glassSheen.addColorStop(0, 'rgba(255, 245, 224, 0.14)');
  glassSheen.addColorStop(0.42, 'rgba(255, 245, 224, 0.02)');
  glassSheen.addColorStop(0.45, 'rgba(255, 245, 224, 0)');
  ctx.fillStyle = glassSheen;
  ctx.fillRect(cx - chamberR, cy - chamberR, chamberR * 2, chamberR * 2);

  ctx.restore();

  // Латунная оправа центрального окуляра
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, chamberR, 0, Math.PI * 2);
  ctx.strokeStyle = allOk ? '#9be8d8' : '#b78e4d';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, chamberR + 3, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(14, 8, 4, 0.9)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  // 7. НЕПОДВИЖНЫЙ 12-ЧАСОВОЙ ЛАТУННЫЙ ВИЗИР
  ctx.save();
  ctx.translate(cx, cy - R * 0.975);
  ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;

  // Визирная нить сквозь все три шкалы
  ctx.beginPath();
  ctx.moveTo(0, 16);
  ctx.lineTo(0, R * 0.56);
  ctx.strokeStyle = allOk ? 'rgba(155, 244, 224, 0.72)' : 'rgba(255, 226, 168, 0.44)';
  ctx.lineWidth = 2;
  ctx.stroke();

  const ptrGrad = ctx.createLinearGradient(-22, 0, 22, 44);
  ptrGrad.addColorStop(0, '#f3d79d');
  ptrGrad.addColorStop(0.5, '#b68944');
  ptrGrad.addColorStop(1, '#4c3214');
  ctx.fillStyle = ptrGrad;
  ctx.beginPath();
  ctx.moveTo(-22, -6);
  ctx.lineTo(22, -6);
  ctx.lineTo(14, 22);
  ctx.lineTo(0, 44);
  ctx.lineTo(-14, 22);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#1b1108';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  drawBrassScrew(ctx, 0, 8, 7, 0.4);
  ctx.restore();

  return status;
}

/**
 * Воспроизводит короткий тактильный щелчок латунного храповика при повороте кольца.
 * @param audioCtx Активный Web Audio контекст (или null).
 * @param pitchHz Основная частота металлического щелчка.
 */
export function playVernierTickSound(audioCtx: AudioContext | null, pitchHz = 1150): void {
  if (!audioCtx || audioCtx.state !== 'running') {
    return;
  }
  try {
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitchHz, now);
    osc.frequency.exponentialRampToValueAtTime(pitchHz * 0.42, now + 0.022);
    gain.gain.setValueAtTime(0.032, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.026);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.03);
  } catch {
    // Тихо игнорируем ограничения автозапуска Web Audio
  }
}

/**
 * Воспроизводит мягкий резонансный латунный перезвон при фиксации оптической оси.
 * @param audioCtx Активный Web Audio контекст (или null).
 */
export function playVernierLockSound(audioCtx: AudioContext | null): void {
  if (!audioCtx || audioCtx.state !== 'running') {
    return;
  }
  try {
    const now = audioCtx.currentTime;
    [523.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.055);
      gain.gain.setValueAtTime(0.04, now + idx * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.055 + 0.42);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + idx * 0.055);
      osc.stop(now + idx * 0.055 + 0.45);
    });
  } catch {
    // Тихо игнорируем ограничения автозапуска Web Audio
  }
}
