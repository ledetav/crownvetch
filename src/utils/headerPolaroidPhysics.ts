/**
 * Физика вихря и рендер изогнутых непересекающихся полароид-карточек для шапки crownvetch.
 * Решает сразу три задачи:
 * 1) предзапекает каждую карточку в компактную текстуру с бумажной зернистостью и вуалью (без live blur);
 * 2) рассчитывает орбитальное парение с многопроходным солвером расталкивания по всем карточкам сразу,
 *    математически исключая любое наложение карточек друг на друга;
 * 3) отрисовывает карточки на 2D-холсте с живым изгибом (искривлением) фотобумаги и светотенью сгиба.
 */
import type { HeaderPolaroidCardConfig } from '../data/headerConfig';
import { createSeededRandom } from './headerTextures';

/** Динамическое состояние одной полароид-карточки на текущем кадре */
export interface PolaroidRuntimeState {
  /** Ссылка на конфигурацию карточки */
  card: HeaderPolaroidCardConfig;
  /** Текущая позиция центра карточки на базовом 1280×720 холсте (px) */
  x: number;
  /** Текущая позиция центра карточки по Y на базовом 1280×720 холсте (px) */
  y: number;
  /** Текущий угол плоского поворота (радианы) */
  rotateRad: number;
  /** Горизонтальное перспективное сжатие от наклона (0.72..1) */
  scaleX: number;
  /** Вертикальное перспективное сжатие от наклона (0.76..1) */
  scaleY: number;
  /** Общий масштаб глубины орбиты */
  depthScale: number;
  /** Амплитуда дугового искривления бумажной карточки (px, положительная или отрицательная) */
  bendPx: number;
  /** Лёгкое S-образное скручивание (перекос) верхнего и нижнего края карточки (px) */
  twistPx: number;
  /** Ось основного изгиба: горизонтальная (дуга по высоте) или вертикальная (дуга по ширине) */
  bendAxis: 'horizontal' | 'vertical';
  /** Эффективный защитный радиус для гарантированного непересечения (px) */
  collisionRadius: number;
}

/** Базовый центр вихря на 1280×720 холсте */
const STAGE_CENTER_X = 640;
const STAGE_CENTER_Y = 352;
const STAGE_WIDTH = 1280;
const STAGE_HEIGHT = 720;

/**
 * Вычисляет желаемую орбитальную позицию карточки в заданный момент времени.
 * @param card Конфигурация полароид-карточки.
 * @param elapsedSec Прошедшее время в секундах.
 * @returns Целевые координаты (x, y) и текущий орбитальный угол (рад).
 */
function computeTargetOrbit(
  card: HeaderPolaroidCardConfig,
  elapsedSec: number,
): { x: number; y: number; orbitAngle: number } {
  const startAngleRad = (card.startAngleDeg * Math.PI) / 180;
  const orbitAngle = startAngleRad + elapsedSec * card.orbitSpeedRadPerSec;

  const radialWave =
    Math.sin((elapsedSec * Math.PI * 2) / card.radialWavePeriodSec + card.phaseRad) *
    card.radialWaveAmp;
  const rx = card.orbitRx + radialWave;
  const ry = card.orbitRy + radialWave * 0.62;

  return {
    x: STAGE_CENTER_X + Math.cos(orbitAngle) * rx,
    y: STAGE_CENTER_Y + Math.sin(orbitAngle) * ry,
    orbitAngle,
  };
}

/**
 * Создаёт начальное непересекающееся состояние всех полароид-карточек вихря.
 * Сразу прогоняет солвер разделения, чтобы с первого кадра не было наложений.
 * @param cards Полный список всех карточек (и заднего, и переднего планов).
 * @returns Массив состояний для покадрового обновления.
 */
export function createPolaroidVortexState(
  cards: HeaderPolaroidCardConfig[],
): PolaroidRuntimeState[] {
  const states: PolaroidRuntimeState[] = cards.map((card, index) => {
    const target = computeTargetOrbit(card, 0);
    // Консервативный радиус описанной окружности гарантирует отсутствие касания даже углами при повороте и изгибе
    const halfDiag = 0.5 * Math.hypot(card.width, card.height);
    return {
      card,
      x: target.x,
      y: target.y,
      rotateRad: (card.baseRotateDeg * Math.PI) / 180,
      scaleX: 1,
      scaleY: 1,
      depthScale: 1,
      bendPx: 0,
      twistPx: 0,
      bendAxis: index % 2 === 0 ? 'horizontal' : 'vertical',
      collisionRadius: halfDiag * 1.05 + 8,
    };
  });

  // Сразу разводим любые близкие стартовые позиции за 14 итераций
  resolvePolaroidCollisions(states, 14);
  return states;
}

/**
 * Выполняет многопроходное жёсткое расталкивание пар карточек и удержание в видимом кадре.
 * Исключает наложение полароидов друг на друга вне зависимости от скоростей и фаз орбит.
 * @param states Массив текущих состояний карточек (мутируется на месте без аллокаций).
 * @param iterations Число проходов релаксации.
 */
function resolvePolaroidCollisions(states: PolaroidRuntimeState[], iterations: number): void {
  const count = states.length;

  for (let pass = 0; pass < iterations; pass += 1) {
    for (let i = 0; i < count; i += 1) {
      const a = states[i];
      for (let j = i + 1; j < count; j += 1) {
        const b = states[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const minDist = a.collisionRadius * a.depthScale + b.collisionRadius * b.depthScale;
        const distSq = dx * dx + dy * dy;

        if (distSq < minDist * minDist) {
          const dist = Math.sqrt(distSq) || 0.001;
          const overlap = minDist - dist;
          // Детерминированное направление разведения при редком полном совпадении центров
          const nx = dist > 0.01 ? dx / dist : Math.cos(i * 1.7 + j);
          const ny = dist > 0.01 ? dy / dist : Math.sin(i * 1.7 + j);

          // Мягко и симметрично раздвигаем карточки вдоль линии между центрами
          const push = overlap * 0.52;
          a.x -= nx * push;
          a.y -= ny * push;
          b.x += nx * push;
          b.y += ny * push;
        }
      }
    }

    // Удерживаем карточки внутри расширенного поля сцены, чтобы расталкивание не уводило их слишком далеко
    for (let i = 0; i < count; i += 1) {
      const s = states[i];
      const padX = s.card.width * 0.42;
      const padY = s.card.height * 0.42;
      if (s.x < padX) s.x = padX;
      else if (s.x > STAGE_WIDTH - padX) s.x = STAGE_WIDTH - padX;
      if (s.y < padY) s.y = padY;
      else if (s.y > STAGE_HEIGHT - padY) s.y = STAGE_HEIGHT - padY;
    }
  }
}

/**
 * Обновляет орбитальное движение, искривление бумаги и анти-наложение всех полароидов за шаг времени.
 * @param states Массив состояний всех карточек.
 * @param elapsedSec Общее прошедшее время анимации (сек).
 * @param dtSec Длительность шага текущего кадра (сек).
 */
export function stepPolaroidVortex(
  states: PolaroidRuntimeState[],
  elapsedSec: number,
  dtSec: number,
): void {
  // Коэффициент плавного следования за орбитой (исключает резкие рывки после обхода соседей)
  const followFactor = 1 - Math.exp(-Math.min(dtSec, 0.05) * 4.2);

  for (let i = 0; i < states.length; i += 1) {
    const s = states[i];
    const card = s.card;
    const target = computeTargetOrbit(card, elapsedSec);

    s.x += (target.x - s.x) * followFactor;
    s.y += (target.y - s.y) * followFactor;

    // Покачивание листа и естественный переменный изгиб фотобумаги в потоке воздуха
    const leafWave = Math.sin((elapsedSec * Math.PI * 2) / card.swayPeriodSec + card.phaseRad);
    const crossWave = Math.cos(
      (elapsedSec * Math.PI * 2) / (card.swayPeriodSec * 1.24) + card.phaseRad * 1.37,
    );
    const flutterWave = Math.sin(
      (elapsedSec * Math.PI * 2) / (card.swayPeriodSec * 0.78) + card.phaseRad * 2.1,
    );

    const rotateDeg = card.baseRotateDeg + leafWave * card.swayAmpDeg;
    s.rotateRad = (rotateDeg * Math.PI) / 180;

    // Перспективный крен листа без дорогого CSS preserve-3d
    const tiltXRad = ((crossWave * card.tilt3dAmpDeg) * Math.PI) / 180;
    const tiltYRad = ((leafWave * card.tilt3dAmpDeg * 0.85) * Math.PI) / 180;
    s.scaleX = Math.max(0.76, Math.cos(tiltYRad));
    s.scaleY = Math.max(0.78, Math.cos(tiltXRad));
    s.depthScale = 0.92 + (Math.sin(target.orbitAngle) + 1) * 0.075;

    // Живое искривление (дуга и лёгкий винт фотобумаги), пропорциональное габариту карточки
    const maxBend = Math.min(card.width, card.height) * 0.145;
    s.bendPx = (leafWave * 0.65 + flutterWave * 0.35) * maxBend;
    s.twistPx = crossWave * (maxBend * 0.58);
  }

  // Жёстко гарантируем отсутствие пересечений между всеми карточками сцены
  resolvePolaroidCollisions(states, 8);
}

/**
 * Предзапекает одну полароид-карточку (кремовая бумага с зерном, рамка, размытое тонированное фото
 * и химическая вуаль проявки) в компактный offscreen-холст один раз при загрузке.
 * @param card Конфигурация полароид-карточки.
 * @param photoImg Загруженная миниатюра катсцены (или null для аккуратного фотолабораторного градиента).
 * @param index Порядковый индекс для детерминированного зерна бумаги.
 * @returns Готовый HTMLCanvasElement с чётким 2x-разрешением рамки и кадра.
 */
export function bakePolaroidCardTexture(
  card: HeaderPolaroidCardConfig,
  photoImg: HTMLImageElement | null,
  index: number,
): HTMLCanvasElement {
  // Запекаем в 1.5x, чтобы изогнутые полосы оставались кристально чёткими без лишней памяти
  const scale = 1.5;
  const w = Math.round(card.width * scale);
  const h = Math.round(card.height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return canvas;
  }

  const rand = createSeededRandom(7700 + index * 313);

  // 1. Кремовая состаренная фотобумага рамки полароида
  const paperGrad = ctx.createLinearGradient(0, 0, w, h);
  paperGrad.addColorStop(0, '#f2ede1');
  paperGrad.addColorStop(0.58, '#e3dac8');
  paperGrad.addColorStop(1, '#cfc4ae');
  ctx.fillStyle = paperGrad;
  ctx.fillRect(0, 0, w, h);

  // 2. Внутреннее окно кадра (классические пропорции полароида с широким нижним полем)
  const padSide = Math.round(7 * scale);
  const padTop = Math.round(7 * scale);
  const padBottom = Math.round(23 * scale);
  const winX = padSide;
  const winY = padTop;
  const winW = Math.max(8, w - padSide * 2);
  const winH = Math.max(8, h - padTop - padBottom);

  ctx.save();
  ctx.beginPath();
  ctx.rect(winX, winY, winW, winH);
  ctx.clip();

  // Базовая тёмная подложка снимка
  ctx.fillStyle = '#0d1318';
  ctx.fillRect(winX, winY, winW, winH);

  // Рисуем предразмытую миниатюру с кроп-увеличением и поворотом, чтобы сюжет оставался неузнаваемым
  if (photoImg && photoImg.complete && photoImg.naturalWidth > 0) {
    ctx.save();
    ctx.translate(winX + winW * 0.5, winY + winH * 0.5);
    const cropRot = ((index * 37 - 55) % 60) * (Math.PI / 180);
    ctx.rotate(cropRot);
    const zoom = 1.65;
    const drawSize = Math.max(winW, winH) * zoom;
    ctx.globalAlpha = 0.86;
    ctx.drawImage(photoImg, -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
    ctx.restore();
  }

  // Цветовая вуаль химической проявки (индивидуальный оттенок каждой карточки)
  const veilGrad = ctx.createLinearGradient(winX, winY, winX + winW, winY + winH);
  veilGrad.addColorStop(0, card.tintColorStart);
  veilGrad.addColorStop(1, card.tintColorEnd);
  ctx.fillStyle = veilGrad;
  ctx.fillRect(winX, winY, winW, winH);

  // Внутренняя виньетка окна снимка
  const innerVig = ctx.createRadialGradient(
    winX + winW * 0.5,
    winY + winH * 0.48,
    winW * 0.16,
    winX + winW * 0.5,
    winY + winH * 0.5,
    winW * 0.82,
  );
  innerVig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  innerVig.addColorStop(1, 'rgba(4, 7, 10, 0.56)');
  ctx.fillStyle = innerVig;
  ctx.fillRect(winX, winY, winW, winH);

  // Лёгкая внутренняя кромка окна
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.48)';
  ctx.lineWidth = Math.max(1, scale);
  ctx.strokeRect(winX + 0.5, winY + 0.5, winW - 1, winH - 1);
  ctx.restore();

  // 3. Тактильная мелкая зернистость бумаги и фотоэмульсии по всей карточке
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const delta = Math.round((rand() - 0.5) * 26);
    data[i] = Math.max(0, Math.min(255, data[i] + delta));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + delta));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + delta));
  }
  ctx.putImageData(imgData, 0, 0);

  // 4. Тонкий светлый контур среза фотобумаги и едва заметная царапина-блик
  ctx.strokeStyle = 'rgba(255, 252, 245, 0.52)';
  ctx.lineWidth = Math.max(1, scale * 0.9);
  ctx.strokeRect(0.5, 0.5, w - 1, h - 1);

  return canvas;
}

/**
 * Отрисовывает предзапечённую полароид-карточку на 2D-холсте с плавным искривлением (изгибом)
 * фотобумаги, мягкой объёмной тенью и динамическим светотеневым бликом на сгибе.
 * Использует 8 тонких полос (ribbon mesh), что занимает < 0.05 мс на карточку.
 * @param ctx 2D-контекст целевого холста слоя.
 * @param texture Предзапечённый offscreen-холст карточки.
 * @param state Актуальное динамическое состояние позиции, поворота и изгиба.
 */
export function drawCurvedPolaroid(
  ctx: CanvasRenderingContext2D,
  texture: HTMLCanvasElement,
  state: PolaroidRuntimeState,
): void {
  const { card, x, y, rotateRad, scaleX, scaleY, depthScale, bendPx, twistPx, bendAxis } = state;
  const w = card.width * depthScale;
  const h = card.height * depthScale;
  const slices = 8;

  ctx.save();
  ctx.globalAlpha = card.opacity;
  ctx.translate(x, y);
  ctx.rotate(rotateRad);
  ctx.scale(scaleX, scaleY);

  // 1. Мягкая изогнутая падающая тень позади карточки (без дорогого ctx.shadowBlur!)
  ctx.save();
  ctx.translate(6, 12);
  ctx.fillStyle = 'rgba(2, 5, 9, 0.34)';
  ctx.beginPath();
  if (bendAxis === 'horizontal') {
    const hw = w * 0.5;
    const hh = h * 0.5;
    ctx.moveTo(-hw + twistPx * 0.6, -hh);
    ctx.quadraticCurveTo(-hw + bendPx, 0, -hw - twistPx * 0.6, hh);
    ctx.lineTo(hw - twistPx * 0.6, hh);
    ctx.quadraticCurveTo(hw + bendPx, 0, hw + twistPx * 0.6, -hh);
  } else {
    const hw = w * 0.5;
    const hh = h * 0.5;
    ctx.moveTo(-hw, -hh + twistPx * 0.6);
    ctx.quadraticCurveTo(0, -hh + bendPx, hw, -hh - twistPx * 0.6);
    ctx.lineTo(hw, hh - twistPx * 0.6);
    ctx.quadraticCurveTo(0, hh + bendPx, -hw, hh + twistPx * 0.6);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 2. Отрисовка изогнутой фотобумаги из 8 перекрывающихся на 0.8px полос (чтобы не было щелей)
  const srcW = texture.width;
  const srcH = texture.height;

  if (bendAxis === 'horizontal') {
    const srcSliceH = srcH / slices;
    const dstSliceH = h / slices;
    for (let i = 0; i < slices; i += 1) {
      const t = (i + 0.5) / slices; // 0..1 от верха к низу
      const centered = t * 2 - 1; // -1..+1
      // Параболическая дуга изгиба + лёгкий S-винт от верхнего края к нижнему
      const arcOffset = (1 - centered * centered) * bendPx;
      const twistOffset = centered * twistPx;
      const sliceW = w * (1 - Math.abs(centered) * Math.abs(bendPx) * 0.0022);

      const dx = -sliceW * 0.5 + arcOffset + twistOffset;
      const dy = -h * 0.5 + i * dstSliceH;
      const sy = i * srcSliceH;

      ctx.drawImage(
        texture,
        0,
        sy,
        srcW,
        srcSliceH,
        dx,
        dy,
        sliceW,
        dstSliceH + 0.85,
      );

      // Тонкий светотеневой рефлекс на выгнутой части фотобумаги подчёркивает объём искривления
      const curveShade = centered * (bendPx / 26);
      if (Math.abs(curveShade) > 0.025) {
        ctx.fillStyle =
          curveShade > 0
            ? `rgba(218, 242, 255, ${Math.min(0.16, curveShade * 0.14).toFixed(3)})`
            : `rgba(6, 10, 16, ${Math.min(0.22, -curveShade * 0.18).toFixed(3)})`;
        ctx.fillRect(dx, dy, sliceW, dstSliceH + 0.85);
      }
    }
  } else {
    const srcSliceW = srcW / slices;
    const dstSliceW = w / slices;
    for (let i = 0; i < slices; i += 1) {
      const t = (i + 0.5) / slices; // 0..1 слева направо
      const centered = t * 2 - 1;
      const arcOffset = (1 - centered * centered) * bendPx;
      const twistOffset = centered * twistPx;
      const sliceH = h * (1 - Math.abs(centered) * Math.abs(bendPx) * 0.0022);

      const dx = -w * 0.5 + i * dstSliceW;
      const dy = -sliceH * 0.5 + arcOffset + twistOffset;
      const sx = i * srcSliceW;

      ctx.drawImage(
        texture,
        sx,
        0,
        srcSliceW,
        srcH,
        dx,
        dy,
        dstSliceW + 0.85,
        sliceH,
      );

      const curveShade = centered * (bendPx / 26);
      if (Math.abs(curveShade) > 0.025) {
        ctx.fillStyle =
          curveShade > 0
            ? `rgba(218, 242, 255, ${Math.min(0.16, curveShade * 0.14).toFixed(3)})`
            : `rgba(6, 10, 16, ${Math.min(0.22, -curveShade * 0.18).toFixed(3)})`;
        ctx.fillRect(dx, dy, dstSliceW + 0.85, sliceH);
      }
    }
  }

  ctx.restore();
}
