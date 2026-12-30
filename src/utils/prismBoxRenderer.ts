/**
 * Процедурный Canvas 2D рендерер деревянной оптической коробочки-обоймы XIX века
 * с латунными уголками, римскими цифрами на бортиках и восемью стеклянными линзами-призмами
 * для Интерактива #3Б (Сцена 5.4 Акта III).
 * На самих линзах выгравирована единая расчленённая 3×3 схема астролябии и звёздных лучей,
 * которая складывается в цельный оптический узор при правильной сборке.
 */

/** Кэш процедурных текстур дерева и латуни для оптической коробочки */
export interface PrismBoxTextures {
  /** Тёмный полированный орех с волокнами и зернистостью */
  wood: HTMLCanvasElement;
  /** Состаренная точёная латунь для уголков и оправы линз */
  brass: HTMLCanvasElement;
  /** Единый 3×3 чертёж астролябии и оптических лучей на стекле (разрезается по 8 линзам) */
  starMap: HTMLCanvasElement;
}

/** Параметры плавного скольжения одной плитки-линзы в пустой слот */
export interface PrismSlideAnimation {
  /** Номер движущейся линзы (1..8) */
  tile: number;
  /** Исходный индекс ячейки (0..8) */
  fromIndex: number;
  /** Целевой индекс ячейки (0..8) */
  toIndex: number;
  /** Нормализованный прогресс скольжения (0..1) */
  progress: number;
}

/** Состояние отрисовки деревянной коробочки с линзами */
export interface PrismBoxRenderState {
  /** Текущая расстановка плиток (0 — пустой бархатный слот, 1..8 — линзы) */
  board: readonly number[];
  /** Индекс ячейки под курсором (0..8) или -1 */
  hoveredIndex: number;
  /** Номер плитки-подсказки от Вязеля (1..8) или null */
  hintTile: number | null;
  /** Активная анимация скольжения линзы или null */
  slideAnim: PrismSlideAnimation | null;
  /** Собрана ли вся обойма целиком */
  solved: boolean;
  /** Анимационное время в секундах */
  time: number;
}

/** Римские цифры для бортиков коробочки и угловых меток линз */
export const PRISM_ROMAN_NUMERALS = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'] as const;

/** Геометрия внутренней 3×3 сетки на холсте 920×920 */
export const PRISM_BOX_LAYOUT = {
  canvasSize: 920,
  framePad: 84,
  gridPad: 112,
  cellGap: 14,
} as const;

/** Детерминированный ГПСЧ (Mulberry32) */
function createSeededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Генерирует процедурную текстуру старого тёмного орехового дерева с волокнами и зернистостью.
 */
function createWalnutWoodTexture(size: number, seed: number): HTMLCanvasElement {
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const ctx = off.getContext('2d');
  if (!ctx) return off;

  const rand = createSeededRandom(seed);
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#4f3320');
  grad.addColorStop(0.5, '#3b2416');
  grad.addColorStop(1, '#26160d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Продольные волокна древесины
  for (let i = 0; i < 320; i += 1) {
    const y = rand() * size;
    const amp = 2 + rand() * 7;
    const freq = 0.008 + rand() * 0.015;
    const phase = rand() * Math.PI * 2;
    ctx.beginPath();
    for (let x = 0; x <= size; x += 16) {
      const py = y + Math.sin(x * freq + phase) * amp;
      if (x === 0) ctx.moveTo(x, py);
      else ctx.lineTo(x, py);
    }
    ctx.strokeStyle =
      rand() > 0.45
        ? `rgba(18, 9, 4, ${0.12 + rand() * 0.22})`
        : `rgba(148, 102, 62, ${0.06 + rand() * 0.12})`;
    ctx.lineWidth = 0.8 + rand() * 2.2;
    ctx.stroke();
  }

  // Мелкая зернистость лакированного дерева
  const imgData = ctx.getImageData(0, 0, size, size);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rand() - 0.5) * 18;
    d[i] = Math.max(0, Math.min(255, d[i] + n));
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n * 0.88));
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n * 0.72));
  }
  ctx.putImageData(imgData, 0, 0);
  return off;
}

/**
 * Генерирует процедурную текстуру состаренной латуни с микроцарапинами и зернистостью.
 */
function createBrassTexture(size: number, seed: number): HTMLCanvasElement {
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const ctx = off.getContext('2d');
  if (!ctx) return off;

  const rand = createSeededRandom(seed);
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#c8a15d');
  grad.addColorStop(0.5, '#8e6b34');
  grad.addColorStop(1, '#583f1c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 280; i += 1) {
    const y = rand() * size;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y + (rand() - 0.5) * 10);
    ctx.strokeStyle =
      rand() > 0.5
        ? `rgba(255, 232, 180, ${0.04 + rand() * 0.08})`
        : `rgba(22, 13, 6, ${0.06 + rand() * 0.1})`;
    ctx.lineWidth = 0.7 + rand() * 1.3;
    ctx.stroke();
  }

  const imgData = ctx.getImageData(0, 0, size, size);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rand() - 0.5) * 20;
    d[i] = Math.max(0, Math.min(255, d[i] + n));
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n * 0.92));
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n * 0.76));
  }
  ctx.putImageData(imgData, 0, 0);
  return off;
}

/**
 * Генерирует единый 3×3 астрономический чертёж на состаренном оптическом стекле
 * (астролябия с делениями, звёздная роза, созвездия, полумесяц, зернистость,
 * микроцарапины и пузырьки старинного стекла XIX века), который разрезается на 8 линз.
 */
function createUnifiedStarMap(size: number): HTMLCanvasElement {
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const ctx = off.getContext('2d');
  if (!ctx) return off;

  const cx = size / 2;
  const cy = size / 2;
  const rand = createSeededRandom(1859054);

  // Глубокий ночной фон оптического флинт-стекла
  const bg = ctx.createRadialGradient(cx, cy, size * 0.04, cx, cy, size * 0.65);
  bg.addColorStop(0, '#163240');
  bg.addColorStop(0.48, '#0d1e2a');
  bg.addColorStop(1, '#060c13');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Неравномерные пятна старого просветляющего покрытия и лёгкой туманности
  for (let i = 0; i < 65; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 24 + rand() * 96;
    const warm = rand() > 0.58;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    if (warm) {
      g.addColorStop(0, `rgba(226, 178, 98, ${0.03 + rand() * 0.055})`);
      g.addColorStop(1, 'rgba(226, 178, 98, 0)');
    } else {
      g.addColorStop(0, `rgba(88, 188, 212, ${0.035 + rand() * 0.06})`);
      g.addColorStop(1, 'rgba(88, 188, 212, 0)');
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  // Тонкие шлифовальные микроцарапины на поверхности старинного стекла
  for (let i = 0; i < 190; i += 1) {
    const x0 = rand() * size;
    const y0 = rand() * size;
    const len = 14 + rand() * 68;
    const ang = rand() * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x0 + Math.cos(ang) * len, y0 + Math.sin(ang) * len);
    ctx.strokeStyle =
      rand() > 0.5
        ? `rgba(255, 240, 206, ${0.025 + rand() * 0.045})`
        : `rgba(116, 212, 228, ${0.02 + rand() * 0.04})`;
    ctx.lineWidth = 0.6 + rand() * 0.9;
    ctx.stroke();
  }

  // Концентрические окружности астролябии с мелкими градусными насечками
  const rings = [0.14, 0.25, 0.365, 0.435];
  rings.forEach((f, idx) => {
    ctx.beginPath();
    ctx.arc(cx, cy, size * f, 0, Math.PI * 2);
    ctx.strokeStyle =
      idx % 2 === 0 ? 'rgba(242, 208, 138, 0.66)' : 'rgba(132, 226, 220, 0.48)';
    ctx.lineWidth = idx === 2 ? 2.8 : 1.6;
    if (idx === 1) ctx.setLineDash([8, 6]);
    else ctx.setLineDash([]);
    ctx.stroke();
  });
  ctx.setLineDash([]);

  // Градусные риски по внешнему кольцу астролябии (72 деления)
  for (let i = 0; i < 72; i += 1) {
    const a = (i / 72) * Math.PI * 2;
    const major = i % 6 === 0;
    const rIn = size * (major ? 0.395 : 0.415);
    const rOut = size * 0.435;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
    ctx.lineTo(cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut);
    ctx.strokeStyle = major ? 'rgba(246, 214, 146, 0.72)' : 'rgba(232, 198, 132, 0.34)';
    ctx.lineWidth = major ? 2 : 1.1;
    ctx.stroke();
  }

  // Лучи-меридианы из центра
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const isCardinal = i % 3 === 0;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * size * 0.08, cy + Math.sin(a) * size * 0.08);
    ctx.lineTo(cx + Math.cos(a) * size * 0.46, cy + Math.sin(a) * size * 0.46);
    ctx.strokeStyle = isCardinal ? 'rgba(246, 214, 146, 0.58)' : 'rgba(154, 218, 226, 0.28)';
    ctx.lineWidth = isCardinal ? 2.2 : 1.2;
    ctx.stroke();
  }

  // Асимметричная эллиптическая орбита с гравированным полумесяцем в верхнем левом квадранте
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.48);
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 0.41, size * 0.22, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(245, 198, 110, 0.76)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();

  // Гравированный золотой полумесяц (левый верхний сектор — плитка I)
  ctx.save();
  ctx.translate(size * 0.19, size * 0.19);
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0.35, Math.PI * 2 - 0.35);
  ctx.arc(9, -2, 18, Math.PI * 2 - 0.65, 0.65, true);
  ctx.closePath();
  ctx.fillStyle = 'rgba(246, 212, 138, 0.76)';
  ctx.fill();
  ctx.restore();

  // Гравированная планета с кольцом (правый верхний сектор — плитка III)
  ctx.save();
  ctx.translate(size * 0.8, size * 0.2);
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(152, 226, 226, 0.55)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(244, 212, 144, 0.82)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.rotate(-0.42);
  ctx.beginPath();
  ctx.ellipse(0, 0, 30, 8, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(246, 214, 146, 0.78)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Созвездие с соединительными нитями
  const constellation: [number, number][] = [
    [0.18, 0.22],
    [0.34, 0.16],
    [0.52, 0.26],
    [0.74, 0.2],
    [0.82, 0.44],
    [0.5, 0.5],
    [0.24, 0.56],
    [0.18, 0.8],
    [0.48, 0.78],
  ];
  ctx.beginPath();
  constellation.forEach(([px, py], i) => {
    const x = px * size;
    const y = py * size;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = 'rgba(164, 236, 228, 0.52)';
  ctx.lineWidth = 1.7;
  ctx.stroke();

  constellation.forEach(([px, py]) => {
    const x = px * size;
    const y = py * size;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, 16);
    glow.addColorStop(0, 'rgba(255, 248, 226, 0.95)');
    glow.addColorStop(0.35, 'rgba(140, 234, 224, 0.45)');
    glow.addColorStop(1, 'rgba(140, 234, 224, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x, y, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = '#fff9eb';
    ctx.fill();
  });

  // Центральная восьмилучевая роза оптической оси (плитка V)
  const cGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 52);
  cGlow.addColorStop(0, 'rgba(255, 250, 234, 0.95)');
  cGlow.addColorStop(0.32, 'rgba(242, 200, 118, 0.46)');
  cGlow.addColorStop(1, 'rgba(242, 200, 118, 0)');
  ctx.fillStyle = cGlow;
  ctx.beginPath();
  ctx.arc(cx, cy, 52, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const len = i % 2 === 0 ? 40 : 24;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
    ctx.strokeStyle = 'rgba(255, 244, 212, 0.85)';
    ctx.lineWidth = i % 2 === 0 ? 2.2 : 1.4;
    ctx.stroke();
  }

  // Мелкая звёздная пыль и крошечные пузырьки старинного стекла
  for (let i = 0; i < 130; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.7 + rand() * 1.7;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle =
      rand() > 0.5
        ? `rgba(255, 236, 198, ${0.3 + rand() * 0.55})`
        : `rgba(186, 232, 255, ${0.3 + rand() * 0.55})`;
    ctx.fill();
  }

  // Мелкозернистая фактура поверхности оптического стекла (убирает «пластиковость»)
  const imgData = ctx.getImageData(0, 0, size, size);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rand() - 0.5) * 16;
    d[i] = Math.max(0, Math.min(255, d[i] + n * 0.85));
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n * 0.95));
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n));
  }
  ctx.putImageData(imgData, 0, 0);

  return off;
}

/**
 * Создаёт набор процедурных текстур для деревянной коробочки с линзами.
 * @returns Кэш текстур дерева, латуни и звёздного чертежа.
 */
export function createPrismBoxTextures(): PrismBoxTextures {
  return {
    wood: createWalnutWoodTexture(512, 411),
    brass: createBrassTexture(256, 522),
    starMap: createUnifiedStarMap(696),
  };
}

/** Вычисляет координаты ячейки (0..8) в пикселях холста 920×920 */
export function getPrismCellRect(index: number): { x: number; y: number; size: number } {
  const { canvasSize, gridPad, cellGap } = PRISM_BOX_LAYOUT;
  const innerSize = canvasSize - gridPad * 2;
  const cellSize = (innerSize - cellGap * 2) / 3;
  const row = Math.floor(index / 3);
  const col = index % 3;
  return {
    x: gridPad + col * (cellSize + cellGap),
    y: gridPad + row * (cellSize + cellGap),
    size: cellSize,
  };
}

/** Определяет индекс ячейки (0..8) по нормированным координатам клика на холсте (0..920) */
export function hitTestPrismCell(canvasX: number, canvasY: number): number {
  for (let i = 0; i < 9; i += 1) {
    const r = getPrismCellRect(i);
    if (canvasX >= r.x && canvasX <= r.x + r.size && canvasY >= r.y && canvasY <= r.y + r.size) {
      return i;
    }
  }
  return -1;
}

/** Рисует маленький латунный винт со шлицем */
function drawScrew(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, angle: number) {
  ctx.save();
  ctx.translate(x, y);
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 1, 0, 0, r);
  g.addColorStop(0, '#f4d99e');
  g.addColorStop(0.6, '#9c753a');
  g.addColorStop(1, '#3b2610');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(14, 8, 4, 0.85)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(-r * 0.7, 0);
  ctx.lineTo(r * 0.7, 0);
  ctx.strokeStyle = 'rgba(18, 10, 5, 0.9)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

/**
 * Отрисовывает полный кадр деревянной коробочки с латунными уголками, римскими цифрами на бортиках
 * и 8 стеклянными линзами-призмами.
 */
export function renderPrismBox(
  ctx: CanvasRenderingContext2D,
  textures: PrismBoxTextures,
  state: PrismBoxRenderState,
): void {
  const { canvasSize, framePad, gridPad } = PRISM_BOX_LAYOUT;
  ctx.clearRect(0, 0, canvasSize, canvasSize);

  const boxX = framePad * 0.45;
  const boxY = framePad * 0.45;
  const boxW = canvasSize - framePad * 0.9;
  const boxH = canvasSize - framePad * 0.9;

  // 1. Глубокая тень деревянной коробочки на верстаке
  ctx.save();
  ctx.shadowColor = 'rgba(7, 4, 2, 0.8)';
  ctx.shadowBlur = 42;
  ctx.shadowOffsetX = 18;
  ctx.shadowOffsetY = 24;
  ctx.fillStyle = '#22130a';
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 16);
  ctx.fill();
  ctx.restore();

  // 2. Корпус деревянной коробочки из тёмного ореха
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 16);
  ctx.clip();
  ctx.drawImage(textures.wood, boxX, boxY, boxW, boxH);

  // Свечное освещение корпуса сверху-слева
  const woodLight = ctx.createLinearGradient(boxX, boxY, boxX + boxW, boxY + boxH);
  woodLight.addColorStop(0, 'rgba(255, 224, 166, 0.22)');
  woodLight.addColorStop(0.42, 'rgba(255, 210, 140, 0.03)');
  woodLight.addColorStop(1, 'rgba(8, 4, 2, 0.48)');
  ctx.fillStyle = woodLight;
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.restore();

  // Внешняя фаска коробочки
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 16);
  ctx.strokeStyle = 'rgba(18, 10, 5, 0.9)';
  ctx.lineWidth = 4;
  ctx.stroke();

  // 3. Четыре латунных уголка с винтами
  const cornerLen = 64;
  const cornerThick = 18;
  const corners = [
    { x: boxX, y: boxY, sx: 1, sy: 1 },
    { x: boxX + boxW, y: boxY, sx: -1, sy: 1 },
    { x: boxX, y: boxY + boxH, sx: 1, sy: -1 },
    { x: boxX + boxW, y: boxY + boxH, sx: -1, sy: -1 },
  ];
  corners.forEach((c, idx) => {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.scale(c.sx, c.sy);
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.quadraticCurveTo(0, 0, 12, 0);
    ctx.lineTo(cornerLen, 0);
    ctx.lineTo(cornerLen, cornerThick);
    ctx.lineTo(cornerThick, cornerThick);
    ctx.lineTo(cornerThick, cornerLen);
    ctx.lineTo(0, cornerLen);
    ctx.closePath();
    ctx.save();
    ctx.clip();
    ctx.drawImage(textures.brass, 0, 0, cornerLen, cornerLen);
    ctx.restore();
    ctx.strokeStyle = 'rgba(20, 12, 5, 0.85)';
    ctx.lineWidth = 2;
    ctx.stroke();
    drawScrew(ctx, cornerLen - 12, cornerThick * 0.5, 5.2, 0.4 + idx);
    drawScrew(ctx, cornerThick * 0.5, cornerLen - 12, 5.2, 1.2 + idx);
    ctx.restore();
  });

  // 4. Римские цифры на латунных бортиках коробочки (I, II, III сверху и I, II, III слева)
  ctx.save();
  ctx.fillStyle = '#e8c98a';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
  ctx.shadowBlur = 4;
  for (let i = 0; i < 3; i += 1) {
    const colRect = getPrismCellRect(i);
    ctx.fillText(PRISM_ROMAN_NUMERALS[i + 1], colRect.x + colRect.size / 2, (boxY + gridPad) / 2);

    const rowRect = getPrismCellRect(i * 3);
    ctx.fillText(PRISM_ROMAN_NUMERALS[i + 1], (boxX + gridPad) / 2, rowRect.y + rowRect.size / 2);
  }
  ctx.restore();

  // 5. Углублённый тёмно-бархатный лоток внутри коробочки
  const trayPad = gridPad - 14;
  const traySize = canvasSize - trayPad * 2;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(trayPad, trayPad, traySize, traySize, 8);
  const velvet = ctx.createRadialGradient(
    canvasSize / 2,
    canvasSize / 2,
    20,
    canvasSize / 2,
    canvasSize / 2,
    traySize * 0.72,
  );
  velvet.addColorStop(0, '#14191e');
  velvet.addColorStop(1, '#090b0e');
  ctx.fillStyle = velvet;
  ctx.fill();
  ctx.strokeStyle = 'rgba(202, 162, 92, 0.52)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  // Слабые гравированные номера слотов (I–VIII) на дне бархатного лотка (видны в пустой ячейке!)
  for (let i = 0; i < 8; i += 1) {
    const r = getPrismCellRect(i);
    ctx.save();
    ctx.fillStyle = 'rgba(218, 184, 122, 0.14)';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(PRISM_ROMAN_NUMERALS[i + 1], r.x + r.size / 2, r.y + r.size / 2);
    ctx.restore();
  }

  // 6. Отрисовка 8 стеклянных линз-призм с единой картой звёздного неба
  const mapCellSize = textures.starMap.width / 3;
  state.board.forEach((tile, index) => {
    if (tile === 0) return;

    let rect = getPrismCellRect(index);
    // Плавная интерполяция скользящей линзы
    if (state.slideAnim && state.slideAnim.tile === tile) {
      const fromR = getPrismCellRect(state.slideAnim.fromIndex);
      const toR = getPrismCellRect(state.slideAnim.toIndex);
      const t = 1 - Math.pow(1 - state.slideAnim.progress, 3);
      rect = {
        x: fromR.x + (toR.x - fromR.x) * t,
        y: fromR.y + (toR.y - fromR.y) * t,
        size: toR.size,
      };
    }

    const isHome = tile === index + 1;
    const isHovered = state.hoveredIndex === index && !state.solved;
    const isHint = state.hintTile === tile && !state.solved;

    // Исходный фрагмент единого звёздного чертежа для этой линзы (tile 1..8)
    const homeRow = Math.floor((tile - 1) / 3);
    const homeCol = (tile - 1) % 3;

    ctx.save();
    // Тень линзы внутри бархатного лотка
    ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 6;
    ctx.beginPath();
    ctx.roundRect(rect.x, rect.y, rect.size, rect.size, 8);
    ctx.fillStyle = '#0c1318';
    ctx.fill();
    ctx.restore();

    // Содержимое линзы: фрагмент звёздной карты + стеклянный блик
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(rect.x + 5, rect.y + 5, rect.size - 10, rect.size - 10, 5);
    ctx.clip();

    ctx.drawImage(
      textures.starMap,
      homeCol * mapCellSize,
      homeRow * mapCellSize,
      mapCellSize,
      mapCellSize,
      rect.x + 5,
      rect.y + 5,
      rect.size - 10,
      rect.size - 10,
    );

    // Фасетный стеклянный блик по диагонали
    const glassSheen = ctx.createLinearGradient(
      rect.x,
      rect.y,
      rect.x + rect.size,
      rect.y + rect.size,
    );
    glassSheen.addColorStop(0, 'rgba(255, 248, 228, 0.24)');
    glassSheen.addColorStop(0.28, 'rgba(255, 245, 220, 0.04)');
    glassSheen.addColorStop(0.7, 'rgba(120, 222, 232, 0.04)');
    glassSheen.addColorStop(1, 'rgba(255, 238, 198, 0.14)');
    ctx.fillStyle = glassSheen;
    ctx.fillRect(rect.x + 5, rect.y + 5, rect.size - 10, rect.size - 10);

    // Внутренняя тонкая стеклянная фаска
    ctx.strokeStyle = isHome ? 'rgba(146, 238, 220, 0.56)' : 'rgba(255, 236, 196, 0.24)';
    ctx.lineWidth = 2;
    ctx.strokeRect(rect.x + 11, rect.y + 11, rect.size - 22, rect.size - 22);
    ctx.restore();

    // Латунная оправа по периметру линзы
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(rect.x, rect.y, rect.size, rect.size, 8);
    ctx.strokeStyle = isHint
      ? `rgba(255, 214, 102, ${(0.65 + Math.sin(state.time * 6) * 0.35).toFixed(3)})`
      : state.solved || isHome
        ? 'rgba(142, 236, 216, 0.84)'
        : isHovered
          ? 'rgba(248, 214, 138, 0.92)'
          : 'rgba(182, 142, 78, 0.72)';
    ctx.lineWidth = isHint ? 5 : isHovered ? 4 : 3.2;
    ctx.stroke();

    // Угловая гравированная римская цифра (I–VIII) на латунной метке линзы
    ctx.fillStyle = 'rgba(12, 18, 22, 0.78)';
    ctx.beginPath();
    ctx.roundRect(rect.x + 10, rect.y + 10, 42, 28, 4);
    ctx.fill();
    ctx.strokeStyle = isHome ? 'rgba(142, 236, 216, 0.65)' : 'rgba(214, 174, 104, 0.5)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = isHome ? '#9be8d8' : '#f2dbb0';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(PRISM_ROMAN_NUMERALS[tile], rect.x + 31, rect.y + 25);
    ctx.restore();
  });

  // 7. Финальное оптическое сияние при полной сборке всех 8 линз
  if (state.solved) {
    ctx.save();
    const glow = ctx.createRadialGradient(
      canvasSize / 2,
      canvasSize / 2,
      24,
      canvasSize / 2,
      canvasSize / 2,
      traySize * 0.58,
    );
    glow.addColorStop(0, 'rgba(166, 248, 232, 0.28)');
    glow.addColorStop(1, 'rgba(166, 248, 232, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(trayPad, trayPad, traySize, traySize);
    ctx.restore();
  }
}

/** Воспроизводит мягкий тактильный щелчок стекла по дереву при сдвиге линзы */
export function playPrismSlideSound(audioCtx: AudioContext | null): void {
  if (!audioCtx || audioCtx.state !== 'running') return;
  try {
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.045);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  } catch {
    // Тихо игнорируем ограничения автозапуска Web Audio
  }
}
