/**
 * Процедурный Canvas 2D рендерер латунно-стеклянного QTE-медальона перехвата
 * для Интерактивов #4А («Поймать окуляр!») и #4Б («Перехватить кассету!») Акта III.
 * Отрисовывает точёный латунный корпус с зернистостью и патиной, горящую дугу таймера,
 * кинетическую шкалу импульса перехвата и центральную кнопку-медальон «E».
 */

/** Состояние отрисовки QTE-медальона */
export interface QteGaugeRenderState {
  /** Оставшаяся доля времени (1..0) */
  timeRatio: number;
  /** Прогресс заполнения перехвата (0..1) */
  hitRatio: number;
  /** Амплитуда ударного импульса от последнего нажатия (1..0) */
  pulse: number;
  /** Наведён ли курсор на медальон */
  hovered: boolean;
  /** Итог QTE: null (в процессе), true (поймано), false (упущено) */
  resolved: boolean | null;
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

/** Генерирует процедурную текстуру точёной старой латуни с зернистостью */
export function createQteBrassTexture(size = 512): HTMLCanvasElement {
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const ctx = off.getContext('2d');
  if (!ctx) return off;

  const rand = createSeededRandom(9041);
  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = 'rgb(148, 112, 58)';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 480; i += 1) {
    const r = rand() * (size * 0.52);
    const a0 = rand() * Math.PI * 2;
    const span = 0.25 + rand() * 1.4;
    ctx.beginPath();
    ctx.arc(cx, cy, r, a0, a0 + span);
    ctx.strokeStyle =
      rand() > 0.45
        ? `rgba(255, 232, 180, ${0.03 + rand() * 0.06})`
        : `rgba(20, 11, 5, ${0.04 + rand() * 0.08})`;
    ctx.lineWidth = 0.7 + rand() * 1.4;
    ctx.stroke();
  }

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

/**
 * Отрисовывает полный кадр латунно-стеклянного QTE-медальона.
 */
export function renderQteGauge(
  ctx: CanvasRenderingContext2D,
  brassTex: HTMLCanvasElement,
  state: QteGaugeRenderState,
): void {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const cx = w / 2;
  const cy = h / 2;
  const baseR = w * 0.39;
  const scale = 1 + state.pulse * 0.045;

  ctx.clearRect(0, 0, w, h);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // 1. Глубокая тень медальона
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.82)';
  ctx.shadowBlur = 38;
  ctx.shadowOffsetY = 14;
  ctx.beginPath();
  ctx.arc(0, 0, baseR, 0, Math.PI * 2);
  ctx.fillStyle = '#181009';
  ctx.fill();
  ctx.restore();

  // 2. Внешний точёный латунный обод
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, baseR, 0, Math.PI * 2);
  ctx.arc(0, 0, baseR * 0.76, 0, Math.PI * 2, true);
  ctx.clip();
  ctx.drawImage(brassTex, -baseR, -baseR, baseR * 2, baseR * 2);

  const light = ctx.createLinearGradient(-baseR, -baseR, baseR, baseR);
  light.addColorStop(0, 'rgba(255, 232, 180, 0.34)');
  light.addColorStop(0.45, 'rgba(255, 214, 142, 0.04)');
  light.addColorStop(1, 'rgba(8, 4, 2, 0.56)');
  ctx.fillStyle = light;
  ctx.fillRect(-baseR, -baseR, baseR * 2, baseR * 2);
  ctx.restore();

  ctx.beginPath();
  ctx.arc(0, 0, baseR, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(14, 8, 4, 0.9)';
  ctx.lineWidth = 4;
  ctx.stroke();

  // 3. Внешняя горящая дуга таймера (сгорает от 1 до 0)
  const timerR = baseR * 0.88;
  ctx.beginPath();
  ctx.arc(0, 0, timerR, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(14, 8, 4, 0.65)';
  ctx.lineWidth = 14;
  ctx.stroke();

  const timerColor =
    state.resolved === true
      ? '#9be8d8'
      : state.timeRatio < 0.32
        ? '#e85a4a'
        : '#f2b857';
  if (state.timeRatio > 0.005) {
    const startA = -Math.PI / 2;
    const endA = startA + Math.PI * 2 * state.timeRatio;
    ctx.beginPath();
    ctx.arc(0, 0, timerR, startA, endA);
    ctx.strokeStyle = timerColor;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Искра на кончике сгорающей дуги
    const sx = Math.cos(endA) * timerR;
    const sy = Math.sin(endA) * timerR;
    const spark = ctx.createRadialGradient(sx, sy, 0, sx, sy, 18);
    spark.addColorStop(0, 'rgba(255, 246, 220, 0.95)');
    spark.addColorStop(0.4, timerColor);
    spark.addColorStop(1, 'rgba(255, 180, 90, 0)');
    ctx.fillStyle = spark;
    ctx.beginPath();
    ctx.arc(sx, sy, 18, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4. Глубокая стеклянная сердцевина
  const innerR = baseR * 0.74;
  const glassGrad = ctx.createRadialGradient(-innerR * 0.2, -innerR * 0.2, 8, 0, 0, innerR);
  glassGrad.addColorStop(0, state.resolved === true ? '#18383c' : '#121d24');
  glassGrad.addColorStop(0.7, '#090e13');
  glassGrad.addColorStop(1, '#040608');
  ctx.fillStyle = glassGrad;
  ctx.beginPath();
  ctx.arc(0, 0, innerR, 0, Math.PI * 2);
  ctx.fill();

  // 5. Внутренняя шкала импульса перехвата (заполняется при каждом нажатии E / клике)
  const hitR = baseR * 0.62;
  ctx.beginPath();
  ctx.arc(0, 0, hitR, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(232, 198, 132, 0.16)';
  ctx.lineWidth = 14;
  ctx.stroke();

  if (state.hitRatio > 0.005) {
    ctx.beginPath();
    ctx.arc(0, 0, hitR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, state.hitRatio));
    ctx.strokeStyle = state.resolved === true ? '#9be8d8' : '#7ae2d2';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  // Ударная волна от последнего клика
  if (state.pulse > 0.02) {
    ctx.beginPath();
    ctx.arc(0, 0, innerR * (0.45 + (1 - state.pulse) * 0.48), 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(155, 244, 224, ${(state.pulse * 0.65).toFixed(3)})`;
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  // 6. Центральный медальон с буквой «E»
  const btnR = baseR * (0.42 - state.pulse * 0.03);
  const btnGrad = ctx.createRadialGradient(-btnR * 0.3, -btnR * 0.3, 4, 0, 0, btnR);
  btnGrad.addColorStop(0, state.hovered ? '#f5dba0' : '#d6b066');
  btnGrad.addColorStop(0.65, '#8a642e');
  btnGrad.addColorStop(1, '#3e2910');
  ctx.fillStyle = btnGrad;
  ctx.beginPath();
  ctx.arc(0, 0, btnR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = state.resolved === true ? '#9be8d8' : '#1b1107';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#1b1006';
  ctx.font = 'bold 88px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('E', 0, 4);

  ctx.restore();
}
