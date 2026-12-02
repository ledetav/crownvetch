/**
 * Чистая математическая модель физики пересыпания песка и переворота песочных часов.
 * Рассчитывает угол поворота колбы (0°..180°), форму поверхности песка в верхней
 * и нижней колбах (с воронкой сверху, конической горкой снизу и гравитационным
 * перетеканием массы при перевороте), параметры струйки и позиции падающих песчинок.
 * Система координат SVG: viewBox 0 0 180 260, центр вращения — (90, 130).
 */

/** Полная длительность одного цикла (пересыпание + короткая пауза + переворот на 180°), мс */
export const HOURGLASS_CYCLE_MS = 6400;

/** Окончание фазы активного пересыпания песка, мс */
const FLOW_END_MS = 4850;

/** Окончание короткой паузы оседания горки перед переворотом, мс */
const SETTLE_END_MS = 5200;

/** Координата центра колбы по X */
const CENTER_X = 90;

/** Координата верхнего горлышка внутренней колбы */
const TOP_NECK_Y = 127;

/** Координата уровня полного песка в верхней колбе (оставляет воздушный зазор под крышкой) */
const TOP_FULL_Y = 54;

/** Координата нижнего горлышка внутренней колбы */
const BOTTOM_NECK_Y = 133;

/** Координата дна нижней внутренней колбы */
const BOTTOM_FLOOR_Y = 222;

/** Состояние отдельной падающей или осыпающейся песчинки */
export interface HourglassGrain {
  /** Координата X в локальной системе SVG */
  x: number;
  /** Координата Y в локальной системе SVG */
  y: number;
  /** Радиус песчинки */
  r: number;
  /** Прозрачность песчинки (0..1) */
  opacity: number;
}

/** Полный вычисленный кадр состояния песочных часов */
export interface HourglassFrame {
  /** Угол поворота колбы вокруг центра (90, 130) в градусах (0..180) */
  angleDeg: number;
  /** SVG path песка в верхней колбе (отсекается clipPath верхней колбы) */
  topSandPath: string;
  /** SVG path песка в нижней колбе (отсекается clipPath нижней колбы) */
  bottomSandPath: string;
  /** Верхняя точка текущей струйки песка */
  streamTopY: number;
  /** Нижняя точка текущей струйки песка */
  streamBottomY: number;
  /** Прозрачность струйки песка (0, если струйка отсутствует) */
  streamOpacity: number;
  /** Падающие и осыпающиеся песчинки в локальных координатах SVG */
  grains: HourglassGrain[];
}

/**
 * Кубическая функция плавности (easeInOutCubic) для естественной инерции переворота.
 * @param t Нормализованный прогресс в диапазоне 0..1.
 * @returns Сглаженное значение прогресса 0..1.
 */
function easeInOutCubic(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped < 0.5
    ? 4 * clamped * clamped * clamped
    : 1 - Math.pow(-2 * clamped + 2, 3) / 2;
}

/**
 * Линейная интерполяция между двумя числами.
 * @param a Начальное значение.
 * @param b Конечное значение.
 * @param t Коэффициент интерполяции (0..1).
 * @returns Интерполированное значение.
 */
function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Строит полигон полуплоскости песка в нижней колбе при перевороте с учётом вектора гравитации.
 * В локальных координатах SVG при повороте по часовой стрелке на угол theta вектор гравитации
 * равен (sin(theta), cos(theta)), поэтому песок плавно перетекает по правой стенке к горлышку.
 * @param gravityAngleRad Угол направления гравитации в радианах (0..Math.PI).
 * @param bulgeFactor Амплитуда остаточной горки в начале переворота (1 -> 0).
 * @returns SVG path, отсекаемый контуром нижней колбы.
 */
function buildFlippedBottomSandPath(gravityAngleRad: number, bulgeFactor: number): string {
  // Центр масс заполненного объёма нижней колбы: при 0° лежит ближе к дну, при 180° — ближе к горлышку
  const cosA = Math.cos(gravityAngleRad);
  const sinA = Math.sin(gravityAngleRad);

  // Точка опоры свободной поверхности песка в локальных координатах нижней колбы:
  // при 0° (cosA = 1): y ≈ 175 (уровень горки), при 180° (cosA = -1): y = 206 (зеркало TOP_FULL_Y = 54)
  const flipRatio = (1 - cosA) * 0.5;
  const centerY = lerp(172, 206, flipRatio);
  // Небольшое смещение к стенке при 90° сохраняет постоянную видимую площадь песка в широкой части колбы
  const centerX = CENTER_X + sinA * 11;

  // Единичный вектор вдоль поверхности песка (перпендикулярен гравитации)
  const tangentX = cosA;
  const tangentY = -sinA;

  // Большой запас (160px), чтобы полуплоскость гарантированно перекрывала всю нижнюю колбу под клипом
  const span = 160;
  const depth = 180;

  const pLeftX = centerX - tangentX * span;
  const pLeftY = centerY - tangentY * span;
  const pRightX = centerX + tangentX * span;
  const pRightY = centerY + tangentY * span;

  // Лёгкий мягкий холмик в центре поверхности постепенно выравнивается по мере пересыпания песка к горлышку
  const ctrlX = centerX - sinA * (18 * bulgeFactor);
  const ctrlY = centerY - cosA * (18 * bulgeFactor);

  const deepRightX = pRightX + sinA * depth;
  const deepRightY = pRightY + cosA * depth;
  const deepLeftX = pLeftX + sinA * depth;
  const deepLeftY = pLeftY + cosA * depth;

  return [
    `M ${pLeftX.toFixed(1)} ${pLeftY.toFixed(1)}`,
    `Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${pRightX.toFixed(1)} ${pRightY.toFixed(1)}`,
    `L ${deepRightX.toFixed(1)} ${deepRightY.toFixed(1)}`,
    `L ${deepLeftX.toFixed(1)} ${deepLeftY.toFixed(1)}`,
    'Z',
  ].join(' ');
}

/**
 * Вычисляет геометрию кадра песочных часов для заданного момента внутри цикла.
 * @param elapsedMs Прошедшее время анимации в миллисекундах (произвольное неотрицательное число).
 * @returns Полное состояние угла, полигонов песка, струйки и летящих песчинок.
 */
export function computeHourglassFrame(elapsedMs: number): HourglassFrame {
  const cycleMs = ((elapsedMs % HOURGLASS_CYCLE_MS) + HOURGLASS_CYCLE_MS) % HOURGLASS_CYCLE_MS;

  // Фаза 1: активное пересыпание песка из верхней колбы в нижнюю
  if (cycleMs < FLOW_END_MS) {
    const flowT = cycleMs / FLOW_END_MS;
    const remainingVolume = 1 - flowT;

    // Нелинейное падение уровня в сужающейся к горлышку колбе
    const topHeightFraction = Math.pow(remainingVolume, 0.56);
    const topSurfaceY = TOP_NECK_Y - topHeightFraction * (TOP_NECK_Y - TOP_FULL_Y);
    const funnelDepth =
      Math.sin(Math.min(1, flowT * 1.1) * Math.PI) * 14 * Math.min(1, topHeightFraction * 1.9);

    const topSandPath =
      remainingVolume > 0.004
        ? [
            `M 44 ${topSurfaceY.toFixed(1)}`,
            `Q ${CENTER_X} ${(topSurfaceY + funnelDepth).toFixed(1)} 136 ${topSurfaceY.toFixed(1)}`,
            `L 136 ${(TOP_NECK_Y + 4).toFixed(1)}`,
            `L 44 ${(TOP_NECK_Y + 4).toFixed(1)}`,
            'Z',
          ].join(' ')
        : '';

    // Задержка долёта первых песчинок до дна и плавный рост конической горки снизу
    const landingT = Math.max(0, (flowT - 0.03) / 0.97);
    const peakHeight = Math.pow(landingT, 0.6) * 66;
    const peakY = BOTTOM_FLOOR_Y - peakHeight;
    const wallRiseT = Math.max(0, (landingT - 0.14) / 0.86);
    const edgeY = BOTTOM_FLOOR_Y - Math.pow(wallRiseT, 0.84) * 44;

    const bottomSandPath =
      landingT > 0.002
        ? [
            `M 44 ${edgeY.toFixed(1)}`,
            `Q 74 ${lerp(edgeY, peakY, 0.72).toFixed(1)} ${CENTER_X} ${peakY.toFixed(1)}`,
            `Q 106 ${lerp(edgeY, peakY, 0.72).toFixed(1)} 136 ${edgeY.toFixed(1)}`,
            `L 136 ${(BOTTOM_FLOOR_Y + 6).toFixed(1)}`,
            `L 44 ${(BOTTOM_FLOOR_Y + 6).toFixed(1)}`,
            'Z',
          ].join(' ')
        : '';

    // Струйка появляется сверху в начале цикла и физически отрывается сверху при опустошении
    const fallIn = Math.min(1, flowT / 0.035);
    const detachOut = Math.max(0, (flowT - 0.95) / 0.05);
    const streamTopY = lerp(TOP_NECK_Y - 1, peakY, detachOut * detachOut);
    const streamBottomY = lerp(TOP_NECK_Y, peakY + 2, fallIn * fallIn);
    const streamOpacity = detachOut >= 1 ? 0 : Math.min(1, (1 - detachOut * 0.65) * 0.92);

    // Песчинки с гравитационным ускорением вдоль струи и осыпанием по склонам горки
    const grains: HourglassGrain[] = [];
    const fallSpan = Math.max(8, peakY - BOTTOM_NECK_Y);
    for (let i = 0; i < 6; i += 1) {
      const phase = (flowT * 11 + i / 6) % 1;
      const gy = BOTTOM_NECK_Y - 3 + phase * phase * fallSpan;
      if (gy >= streamTopY && gy <= streamBottomY) {
        const wobble = Math.sin(flowT * 42 + i * 2.1) * 1.1;
        grains.push({
          x: CENTER_X + wobble,
          y: gy,
          r: i % 2 === 0 ? 1.25 : 0.95,
          opacity: 0.7 + 0.3 * (1 - phase),
        });
      }
    }

    // Брызги песчинок на вершине горки в момент удара струи
    if (landingT > 0.04 && detachOut < 0.8) {
      for (let s = 0; s < 4; s += 1) {
        const sp = (flowT * 15 + s * 0.25) % 1;
        const dir = s % 2 === 0 ? 1 : -1;
        grains.push({
          x: CENTER_X + dir * (2 + sp * 11),
          y: peakY - Math.sin(sp * Math.PI) * 3.2 + sp * 5.5,
          r: 0.95,
          opacity: (1 - sp) * 0.8,
        });
      }
    }

    return {
      angleDeg: 0,
      topSandPath,
      bottomSandPath,
      streamTopY,
      streamBottomY,
      streamOpacity,
      grains,
    };
  }

  // Фаза 2: короткая пауза оседания песка перед переворотом
  if (cycleMs < SETTLE_END_MS) {
    const settleT = (cycleMs - FLOW_END_MS) / (SETTLE_END_MS - FLOW_END_MS);
    const peakY = lerp(156, 159, easeInOutCubic(settleT));
    const edgeY = lerp(178, 176, easeInOutCubic(settleT));

    const bottomSandPath = [
      `M 44 ${edgeY.toFixed(1)}`,
      `Q 74 ${lerp(edgeY, peakY, 0.7).toFixed(1)} ${CENTER_X} ${peakY.toFixed(1)}`,
      `Q 106 ${lerp(edgeY, peakY, 0.7).toFixed(1)} 136 ${edgeY.toFixed(1)}`,
      `L 136 ${(BOTTOM_FLOOR_Y + 6).toFixed(1)}`,
      `L 44 ${(BOTTOM_FLOOR_Y + 6).toFixed(1)}`,
      'Z',
    ].join(' ');

    return {
      angleDeg: 0,
      topSandPath: '',
      bottomSandPath,
      streamTopY: 0,
      streamBottomY: 0,
      streamOpacity: 0,
      grains: [],
    };
  }

  // Фаза 3: плавный переворот на 180° с инерционным перетеканием песка по законам гравитации
  const flipT = (cycleMs - SETTLE_END_MS) / (HOURGLASS_CYCLE_MS - SETTLE_END_MS);
  const easedAngle = easeInOutCubic(flipT);
  const angleDeg = easedAngle * 180;

  // Небольшое запаздывание угла песка за углом стекла создаёт ощущение живой сыпучей инерции
  const sandLagT = easeInOutCubic(Math.min(1, Math.max(0, (flipT - 0.06) / 0.94)));
  const gravityAngleRad = sandLagT * Math.PI;
  const bulgeFactor = Math.max(0, 1 - sandLagT * 1.45);
  const bottomSandPath = buildFlippedBottomSandPath(gravityAngleRad, bulgeFactor);

  // Во время перевала через 90° несколько песчинок каскадом перекатываются внутри колбы
  const grains: HourglassGrain[] = [];
  if (flipT > 0.38 && flipT < 0.92) {
    const cascadeT = (flipT - 0.38) / 0.54;
    for (let k = 0; k < 5; k += 1) {
      const p = (cascadeT * 1.8 + k * 0.19) % 1;
      grains.push({
        x: lerp(112 - k * 7, CENTER_X + (k - 2) * 3.5, p),
        y: lerp(196 - k * 4, 152 + k * 3, p * p),
        r: 1.05,
        opacity: Math.sin(p * Math.PI) * 0.75,
      });
    }
  }

  return {
    angleDeg,
    topSandPath: '',
    bottomSandPath,
    streamTopY: 0,
    streamBottomY: 0,
    streamOpacity: 0,
    grains,
  };
}
