/**
 * Процедурный Canvas 2D рендерер латунного прижимного винта оптической кассеты XIX века
 * для Интерактива #3В (Сцена 5.5 Акта III).
 * Отрисовывает состаренную бронзовую пластину с заклёпками, углублённый резьбовой воротник,
 * шкалу натяжения на 3 полных оборота и массивную точёную головку винта со шлицем,
 * которая визуально утапливается в корпус по мере затяжки.
 */

/** Кэш процедурных текстур металла для узла прижимного винта */
export interface ScrewTextureSet {
  /** Тёмная окисленная бронза корпуса кассеты */
  housing: HTMLCanvasElement;
  /** Тёплая точёная латунь головки винта */
  brass: HTMLCanvasElement;
}

/** Состояние отрисовки прижимного винта */
export interface ScrewRenderState {
  /** Суммарный угол закручивания в градусах (0..1080) */
  angleDeg: number;
  /** Целевой угол затяжки в градусах (1080 = 3 оборота) */
  targetDeg: number;
  /** Наведён ли курсор на головку винта */
  hovered: boolean;
  /** Удерживается ли винт курсором или клавишей E */
  dragging: boolean;
  /** Затянут ли винт полностью */
  locked: boolean;
  /** Анимационное время в секундах */
  time: number;
}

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

/** Генерирует процедурную текстуру точёного металла с зернистостью и патиной */
function createMetalTexture(
  size: number,
  baseRgb: [number, number, number],
  radialLines: boolean,
  seed: number,
): HTMLCanvasElement {
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const ctx = off.getContext('2d');
  if (!ctx) return off;

  const rand = createSeededRandom(seed);
  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = `rgb(${baseRgb[0]}, ${baseRgb[1]}, ${baseRgb[2]})`;
  ctx.fillRect(0, 0, size, size);

  if (radialLines) {
    for (let i = 0; i < 520; i += 1) {
      const r = rand() * (size * 0.52);
      const a0 = rand() * Math.PI * 2;
      const span = 0.25 + rand() * 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r, a0, a0 + span);
      ctx.strokeStyle =
        rand() > 0.45
          ? `rgba(255, 232, 180, ${0.03 + rand() * 0.06})`
          : `rgba(22, 13, 6, ${0.04 + rand() * 0.08})`;
      ctx.lineWidth = 0.7 + rand() * 1.4;
      ctx.stroke();
    }
  } else {
    for (let i = 0; i < 320; i += 1) {
      const y = rand() * size;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y + (rand() - 0.5) * 14);
      ctx.strokeStyle =
        rand() > 0.5
          ? `rgba(255, 224, 168, ${0.025 + rand() * 0.05})`
          : `rgba(12, 7, 3, ${0.05 + rand() * 0.09})`;
      ctx.lineWidth = 0.8 + rand() * 1.6;
      ctx.stroke();
    }
  }

  // Пятна патины
  for (let i = 0; i < 90; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 10 + rand() * 34;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, 'rgba(26, 16, 8, 0.14)');
    g.addColorStop(1, 'rgba(26, 16, 8, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  // Зернистость поверхности
  const imgData = ctx.getImageData(0, 0, size, size);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rand() - 0.5) * 24;
    d[i] = Math.max(0, Math.min(255, d[i] + n));
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n * 0.92));
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n * 0.78));
  }
  ctx.putImageData(imgData, 0, 0);
  return off;
}

/** Создаёт комплект процедурных текстур для прижимного винта */
export function createScrewTextures(): ScrewTextureSet {
  return {
    housing: createMetalTexture(512, [74, 54, 36], false, 701),
    brass: createMetalTexture(512, [166, 128, 68], true, 802),
  };
}

/** Рисует угловую латунную заклёпку на корпусе кассеты */
function drawRivet(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.save();
  ctx.translate(x, y);
  const g = ctx.createRadialGradient(-r * 0.35, -r * 0.35, 1, 0, 0, r);
  g.addColorStop(0, '#f4d89a');
  g.addColorStop(0.55, '#9d763a');
  g.addColorStop(1, '#34220f');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(12, 7, 3, 0.85)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

/**
 * Отрисовывает полный кадр латунного прижимного винта на корпусе оптической кассеты.
 */
export function renderClampingScrew(
  ctx: CanvasRenderingContext2D,
  textures: ScrewTextureSet,
  state: ScrewRenderState,
): void {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const cx = w / 2;
  const cy = h / 2;
  const progress = Math.max(0, Math.min(1, state.angleDeg / state.targetDeg));
  const rotRad = (state.angleDeg * Math.PI) / 180;
  const shimmer = Math.sin(state.time * 2.2) * 0.015;

  ctx.clearRect(0, 0, w, h);

  // 1. Тень латунно-бронзовой пластины кассеты на верстаке
  const plateSize = w * 0.72;
  const px = cx - plateSize / 2;
  const py = cy - plateSize / 2;

  ctx.save();
  ctx.shadowColor = 'rgba(7, 4, 2, 0.8)';
  ctx.shadowBlur = 42;
  ctx.shadowOffsetX = 18;
  ctx.shadowOffsetY = 24;
  ctx.fillStyle = '#1b120a';
  ctx.beginPath();
  ctx.roundRect(px, py, plateSize, plateSize, 36);
  ctx.fill();
  ctx.restore();

  // 2. Корпус пластины из тёмной окисленной бронзы
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(px, py, plateSize, plateSize, 36);
  ctx.clip();
  ctx.drawImage(textures.housing, px, py, plateSize, plateSize);

  const plateLight = ctx.createLinearGradient(px, py, px + plateSize, py + plateSize);
  plateLight.addColorStop(0, `rgba(255, 224, 168, ${(0.24 + shimmer).toFixed(3)})`);
  plateLight.addColorStop(0.45, 'rgba(255, 210, 140, 0.03)');
  plateLight.addColorStop(1, 'rgba(8, 4, 2, 0.54)');
  ctx.fillStyle = plateLight;
  ctx.fillRect(px, py, plateSize, plateSize);
  ctx.restore();

  ctx.beginPath();
  ctx.roundRect(px, py, plateSize, plateSize, 36);
  ctx.strokeStyle = 'rgba(18, 10, 5, 0.9)';
  ctx.lineWidth = 4;
  ctx.stroke();

  // 4 угловые заклёпки
  const rivetInset = 44;
  [
    [px + rivetInset, py + rivetInset],
    [px + plateSize - rivetInset, py + rivetInset],
    [px + rivetInset, py + plateSize - rivetInset],
    [px + plateSize - rivetInset, py + plateSize - rivetInset],
  ].forEach(([rx, ry]) => drawRivet(ctx, rx, ry, 13));

  // 3. Гравированная шкала натяжения (3 оборота) вокруг воротника винта
  const trackR = w * 0.29;
  for (let i = 0; i < 36; i += 1) {
    const a = -Math.PI / 2 + (i / 36) * Math.PI * 2;
    const major = i % 3 === 0;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (trackR - (major ? 16 : 9)), cy + Math.sin(a) * (trackR - (major ? 16 : 9)));
    ctx.lineTo(cx + Math.cos(a) * (trackR + 4), cy + Math.sin(a) * (trackR + 4));
    ctx.strokeStyle = major ? 'rgba(232, 198, 132, 0.6)' : 'rgba(218, 180, 118, 0.28)';
    ctx.lineWidth = major ? 2.4 : 1.3;
    ctx.stroke();
  }

  // Дуга прогресса затяжки (заполняется бирюзово-золотым свечением)
  ctx.beginPath();
  ctx.arc(cx, cy, trackR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
  ctx.strokeStyle = state.locked ? '#9be8d8' : '#e8be67';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.stroke();

  // 4. Углублённый резьбовой колодец под головкой винта
  const wellR = w * 0.23;
  const wellGrad = ctx.createRadialGradient(cx, cy, wellR * 0.4, cx, cy, wellR);
  wellGrad.addColorStop(0, '#070503');
  wellGrad.addColorStop(0.82, '#130c07');
  wellGrad.addColorStop(1, '#26180d');
  ctx.fillStyle = wellGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, wellR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(214, 174, 102, 0.42)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // 5. Массивная точёная головка прижимного винта (слегка утапливается при затяжке!)
  const headR = w * (0.195 - progress * 0.014);
  const shadowDist = 14 - progress * 10;

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
  ctx.shadowBlur = 22 - progress * 12;
  ctx.shadowOffsetX = shadowDist;
  ctx.shadowOffsetY = shadowDist;
  ctx.beginPath();
  ctx.arc(cx, cy, headR, 0, Math.PI * 2);
  ctx.fillStyle = '#4a3318';
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.arc(0, 0, headR, 0, Math.PI * 2);
  ctx.clip();

  // Вращающаяся текстура точёной латуни головки
  ctx.save();
  ctx.rotate(rotRad);
  ctx.drawImage(textures.brass, -headR, -headR, headR * 2, headR * 2);

  // Ребристая накатка по ободу головки винта
  const knurls = 64;
  for (let i = 0; i < knurls; i += 1) {
    const a = (i / knurls) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * (headR - 14), Math.sin(a) * (headR - 14));
    ctx.lineTo(Math.cos(a) * headR, Math.sin(a) * headR);
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 232, 182, 0.34)' : 'rgba(14, 8, 4, 0.6)';
    ctx.lineWidth = 2.6;
    ctx.stroke();
  }

  // Глубокий прямой шлиц под отвёртку поперёк головки
  const slotW = headR * 1.56;
  const slotH = 26;
  const slotGrad = ctx.createLinearGradient(0, -slotH / 2, 0, slotH / 2);
  slotGrad.addColorStop(0, '#0a0603');
  slotGrad.addColorStop(0.55, '#1c1209');
  slotGrad.addColorStop(1, '#4a331a');
  ctx.fillStyle = slotGrad;
  ctx.beginPath();
  ctx.roundRect(-slotW / 2, -slotH / 2, slotW, slotH, 4);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 224, 162, 0.28)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();

  // Неподвижный свечной блик сверху-слева на головке винта
  const headLight = ctx.createLinearGradient(-headR, -headR, headR, headR);
  headLight.addColorStop(0, `rgba(255, 234, 184, ${(0.38 + shimmer).toFixed(3)})`);
  headLight.addColorStop(0.36, 'rgba(255, 218, 152, 0.06)');
  headLight.addColorStop(1, 'rgba(8, 4, 2, 0.48)');
  ctx.fillStyle = headLight;
  ctx.fillRect(-headR, -headR, headR * 2, headR * 2);
  ctx.restore();

  // Кромка и подсветка активного винта
  ctx.beginPath();
  ctx.arc(cx, cy, headR, 0, Math.PI * 2);
  ctx.strokeStyle = state.locked
    ? 'rgba(155, 244, 224, 0.85)'
    : state.dragging || state.hovered
      ? 'rgba(255, 220, 146, 0.82)'
      : 'rgba(18, 10, 5, 0.88)';
  ctx.lineWidth = state.dragging || state.hovered || state.locked ? 4 : 3;
  ctx.stroke();
}
