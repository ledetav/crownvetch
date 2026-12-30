/**
 * Процедурный Canvas 2D рендерер ноябрьского ночного неба с Млечным Путём,
 * созвездием Ориона, лёгкой зернистостью и падающими метеорами Ноябрьских Орионид
 * для третьего блока Сцены 3 Акта IV.
 */

/** Параметры одной мерцающей звезды */
interface SkyStar {
  x: number;
  y: number;
  r: number;
  alpha: number;
  color: string;
  phase: number;
  speed: number;
}

/** Параметры периодически пролетающего метеора Орионид */
interface MeteorSpec {
  startX: number;
  startY: number;
  dx: number;
  dy: number;
  period: number;
  offset: number;
  duration: number;
  width: number;
}

/** Предварительно сгенерированная статичная подложка неба, Млечного Пути и деревьев */
export interface MilkyWaySceneCache {
  /** Статичный 1280×720 слой: градиент неба, полоса Млечного Пути, тёмные пылевые разломы, зернистость и силуэт крон */
  baseCanvas: HTMLCanvasElement;
  /** Массив мерцающих звёзд (включая ключевые звёзды Ориона) */
  stars: SkyStar[];
  /** Список метеоров потока Ноябрьские Ориониды */
  meteors: MeteorSpec[];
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

/**
 * Генерирует статичную текстурированную подложку ночного неба с диагональной полосой Млечного Пути,
 * облаками космической пыли, мелкозернистым шумом и силуэтами ночных крон парка внизу.
 * @param width Ширина холста (1280).
 * @param height Высота холста (720).
 * @returns Кэш сцены для плавной покадровой отрисовки мерцания и метеоров.
 */
export function createMilkyWayCache(width = 1280, height = 720): MilkyWaySceneCache {
  const baseCanvas = document.createElement('canvas');
  baseCanvas.width = width;
  baseCanvas.height = height;
  const ctx = baseCanvas.getContext('2d');
  const rand = createSeededRandom(20261125);

  if (ctx) {
    // 1. Глубокий ночной градиент неба от зенита к ноябрьскому горизонту
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, '#03060f');
    sky.addColorStop(0.36, '#071124');
    sky.addColorStop(0.74, '#0d1e38');
    sky.addColorStop(1, '#162b47');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // 2. Диагональная полоса Млечного Пути (облака звёздной пыли с индиго, бирюзой и тёплым золотом)
    ctx.save();
    for (let i = 0; i < 120; i += 1) {
      const t = rand();
      const spread = (rand() - 0.5) * 260;
      const cx = t * width * 1.12 - width * 0.06 + spread * 0.45;
      const cy = height * 0.84 - t * height * 0.78 + spread * 0.85;
      const rad = 54 + rand() * 140;
      const kind = rand();
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
      if (kind < 0.45) {
        g.addColorStop(0, `rgba(116, 152, 224, ${(0.035 + rand() * 0.05).toFixed(3)})`);
        g.addColorStop(1, 'rgba(116, 152, 224, 0)');
      } else if (kind < 0.78) {
        g.addColorStop(0, `rgba(142, 198, 226, ${(0.028 + rand() * 0.045).toFixed(3)})`);
        g.addColorStop(1, 'rgba(142, 198, 226, 0)');
      } else {
        g.addColorStop(0, `rgba(224, 190, 138, ${(0.025 + rand() * 0.042).toFixed(3)})`);
        g.addColorStop(1, 'rgba(224, 190, 138, 0)');
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Тёмные пылевые разломы (Great Rift) вдоль центра полосы Млечного Пути
    for (let i = 0; i < 38; i += 1) {
      const t = 0.08 + rand() * 0.84;
      const cx = t * width + (rand() - 0.5) * 80;
      const cy = height * 0.82 - t * height * 0.74 + (rand() - 0.5) * 65;
      const rad = 32 + rand() * 78;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
      g.addColorStop(0, `rgba(3, 6, 14, ${(0.22 + rand() * 0.24).toFixed(3)})`);
      g.addColorStop(1, 'rgba(3, 6, 14, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 3. Россыпь тысяч далёких фоновых микрозвёзд вдоль Млечного Пути
    for (let i = 0; i < 1100; i += 1) {
      const alongBand = rand() < 0.72;
      let sx: number;
      let sy: number;
      if (alongBand) {
        const t = rand();
        const offset = (rand() + rand() - 1) * 190;
        sx = t * width + offset * 0.45;
        sy = height * 0.84 - t * height * 0.78 + offset * 0.85;
      } else {
        sx = rand() * width;
        sy = rand() * height * 0.88;
      }
      const r = 0.45 + Math.pow(rand(), 2.8) * 1.3;
      const a = 0.16 + rand() * 0.56;
      ctx.fillStyle =
        rand() > 0.72
          ? `rgba(255, 232, 194, ${a.toFixed(2)})`
          : `rgba(210, 234, 255, ${a.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Мягкая туманность Ориона (M42) и тонкие едва заметные линии созвездия
    const orionGlow = ctx.createRadialGradient(width * 0.63, height * 0.36, 0, width * 0.63, height * 0.36, 68);
    orionGlow.addColorStop(0, 'rgba(186, 224, 255, 0.22)');
    orionGlow.addColorStop(0.45, 'rgba(148, 168, 228, 0.08)');
    orionGlow.addColorStop(1, 'rgba(148, 168, 228, 0)');
    ctx.fillStyle = orionGlow;
    ctx.beginPath();
    ctx.arc(width * 0.63, height * 0.36, 68, 0, Math.PI * 2);
    ctx.fill();

    // 5. Тёмные силуэты ночных крон деревьев парка по самому нижнему краю
    ctx.fillStyle = '#040810';
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(0, height - 74);
    for (let x = 0; x <= width + 40; x += 48) {
      const hill = Math.sin(x * 0.006) * 24 + Math.cos(x * 0.017) * 18 + (rand() - 0.5) * 22;
      ctx.quadraticCurveTo(x - 24, height - 88 - hill, x, height - 62 - hill * 0.6);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    // 6. Мелкозернистая плёночная фактура ночного неба (убирает цифровую стерильность)
    const imgData = ctx.getImageData(0, 0, width, height);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      const n = (rand() - 0.5) * 12;
      d[i] = Math.max(0, Math.min(255, d[i] + n));
      d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n));
      d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n * 1.1));
    }
    ctx.putImageData(imgData, 0, 0);
  }

  // Яркие мерцающие звёзды (включая ключевые звёзды Ориона: Бетельгейзе, Беллатрикс, Пояс Ориона, Ригель)
  const stars: SkyStar[] = [
    // Бетельгейзе (тёплая янтарная)
    { x: width * 0.57, y: height * 0.19, r: 2.9, alpha: 0.96, color: '#ffd59c', phase: 0.2, speed: 1.4 },
    // Беллатрикс
    { x: width * 0.69, y: height * 0.21, r: 2.3, alpha: 0.9, color: '#cde8ff', phase: 1.4, speed: 1.8 },
    // Пояс Ориона (три ровные звезды)
    { x: width * 0.61, y: height * 0.31, r: 2.2, alpha: 0.94, color: '#e2f2ff', phase: 0.7, speed: 1.6 },
    { x: width * 0.635, y: height * 0.30, r: 2.4, alpha: 0.96, color: '#eef7ff', phase: 2.1, speed: 1.5 },
    { x: width * 0.66, y: height * 0.29, r: 2.2, alpha: 0.92, color: '#dcefff', phase: 3.1, speed: 1.7 },
    // Саиф и Ригель (ярко-голубой)
    { x: width * 0.59, y: height * 0.44, r: 2.1, alpha: 0.88, color: '#d8eeff', phase: 2.6, speed: 1.9 },
    { x: width * 0.70, y: height * 0.42, r: 3.0, alpha: 0.98, color: '#bfe4ff', phase: 0.9, speed: 1.3 },
  ];

  for (let i = 0; i < 85; i += 1) {
    stars.push({
      x: rand() * width,
      y: rand() * height * 0.82,
      r: 1.0 + rand() * 1.4,
      alpha: 0.55 + rand() * 0.42,
      color: rand() > 0.68 ? '#ffe7c2' : '#d6eeff',
      phase: rand() * Math.PI * 2,
      speed: 1.2 + rand() * 2.4,
    });
  }

  // Метеоры потока Ноябрьские Ориониды (вылетают из области созвездия Ориона)
  const meteors: MeteorSpec[] = [
    { startX: width * 0.62, startY: height * 0.22, dx: -260, dy: 145, period: 5.4, offset: 0.6, duration: 0.85, width: 2.4 },
    { startX: width * 0.68, startY: height * 0.18, dx: 240, dy: 135, period: 7.2, offset: 3.1, duration: 0.75, width: 2.1 },
    { startX: width * 0.54, startY: height * 0.28, dx: -220, dy: 165, period: 9.0, offset: 5.8, duration: 0.9, width: 1.9 },
    { startX: width * 0.74, startY: height * 0.26, dx: 190, dy: 150, period: 6.6, offset: 1.9, duration: 0.7, width: 1.8 },
  ];

  return { baseCanvas, stars, meteors };
}

/**
 * Отрисовывает один кадр анимированного звёздного неба с Млечным Путём и метеорами Орионид.
 */
export function renderMilkyWayFrame(
  ctx: CanvasRenderingContext2D,
  cache: MilkyWaySceneCache,
  timeSec: number,
): void {
  ctx.drawImage(cache.baseCanvas, 0, 0);

  // Мерцание ярких звёзд
  cache.stars.forEach((s) => {
    const twinkle = 0.72 + Math.sin(timeSec * s.speed + s.phase) * 0.28;
    const a = s.alpha * twinkle;
    ctx.save();
    ctx.globalAlpha = a;
    if (s.r >= 2.2) {
      const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 4.5);
      g.addColorStop(0, s.color);
      g.addColorStop(1, 'rgba(200, 230, 255, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r * 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Пролёт метеоров Ноябрьских Орионид
  cache.meteors.forEach((m) => {
    const cycle = (timeSec + m.offset) % m.period;
    if (cycle > m.duration) return;
    const p = cycle / m.duration;
    const headX = m.startX + m.dx * p;
    const headY = m.startY + m.dy * p;
    const tailP = Math.max(0, p - 0.34);
    const tailX = m.startX + m.dx * tailP;
    const tailY = m.startY + m.dy * tailP;
    const fade = Math.sin(p * Math.PI);

    ctx.save();
    const grad = ctx.createLinearGradient(headX, headY, tailX, tailY);
    grad.addColorStop(0, `rgba(255, 252, 240, ${(0.95 * fade).toFixed(3)})`);
    grad.addColorStop(0.35, `rgba(168, 226, 255, ${(0.55 * fade).toFixed(3)})`);
    grad.addColorStop(1, 'rgba(168, 226, 255, 0)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = m.width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(headX, headY);
    ctx.lineTo(tailX, tailY);
    ctx.stroke();
    ctx.restore();
  });
}
