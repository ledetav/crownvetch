/**
 * Процедурный Canvas 2D оверлей разлитых и размазанных железистых чернил поверх раскрытого
 * дневника на верстаке 1859 года (Сцены 8.1, 8.2, 10 Акта III).
 * Рисует органичные глянцевые лужицы с впитывающейся кромкой, брызгами, зернистостью
 * и (в режиме smudged) жирный перечёркнутый мазок с вертикальными потёками по странице.
 */
import { useEffect, useRef } from 'react';

/** Детерминированный ГПСЧ (Mulberry32) для стабильной формы клякс и брызг */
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
 * Рисует органичное чернильное пятно с неровным «впитывающимся в бумагу» краем
 * и тонкой глянцевой подсветкой от настольной лампы.
 */
function drawOrganicInkBlob(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rotation: number,
  rand: () => number,
  alpha: number,
): void {
  const points = 28;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);

  // Мягкий впитывающийся буро-коричневый ореол по краю бумаги
  ctx.beginPath();
  for (let i = 0; i <= points; i += 1) {
    const a = (i / points) * Math.PI * 2;
    const wobble = 0.84 + rand() * 0.34;
    const x = Math.cos(a) * rx * 1.12 * wobble;
    const y = Math.sin(a) * ry * 1.12 * wobble;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  const bleed = ctx.createRadialGradient(0, 0, Math.min(rx, ry) * 0.2, 0, 0, Math.max(rx, ry) * 1.2);
  bleed.addColorStop(0, `rgba(28, 17, 11, ${(alpha * 0.92).toFixed(3)})`);
  bleed.addColorStop(0.72, `rgba(42, 26, 16, ${(alpha * 0.68).toFixed(3)})`);
  bleed.addColorStop(1, 'rgba(54, 34, 20, 0)');
  ctx.fillStyle = bleed;
  ctx.fill();

  // Густая тёмная сердцевина свежих чернил
  ctx.beginPath();
  for (let i = 0; i <= points; i += 1) {
    const a = (i / points) * Math.PI * 2;
    const wobble = 0.82 + rand() * 0.32;
    const x = Math.cos(a) * rx * wobble;
    const y = Math.sin(a) * ry * wobble;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  const core = ctx.createRadialGradient(-rx * 0.2, -ry * 0.2, 4, 0, 0, Math.max(rx, ry));
  core.addColorStop(0, `rgba(14, 11, 16, ${alpha.toFixed(3)})`);
  core.addColorStop(0.68, `rgba(20, 14, 13, ${(alpha * 0.96).toFixed(3)})`);
  core.addColorStop(1, `rgba(38, 24, 16, ${(alpha * 0.72).toFixed(3)})`);
  ctx.fillStyle = core;
  ctx.fill();

  // Влажный блик настольной лампы на поверхности чернильной лужицы
  ctx.beginPath();
  ctx.ellipse(-rx * 0.22, -ry * 0.26, rx * 0.34, ry * 0.16, -0.35, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(232, 202, 154, ${(alpha * 0.14).toFixed(3)})`;
  ctx.fill();

  ctx.restore();
}

/**
 * Рендерит процедурный слой разлитых (и при необходимости размазанных) чернил
 * поверх раскрытого дневника на верстаке 1859 года.
 * @param props Флаг размазанной черты поверх строки (Сцена 10 после Интерактива #5А).
 * @returns Canvas-оверлей 1280×720.
 */
export function WorkbenchInkOverlay({ smudged }: { smudged: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const rand = createSeededRandom(smudged ? 1859102 : 1859081);

    ctx.clearRect(0, 0, w, h);

    // 1. Поток чернил, стекающий из опрокинутой чернильницы справа-сверху прямо на правую страницу дневника
    drawOrganicInkBlob(ctx, 808, 292, 92, 42, -0.48, rand, 0.88);
    drawOrganicInkBlob(ctx, 738, 336, 108, 56, -0.34, rand, 0.92);
    drawOrganicInkBlob(ctx, 668, 366, 86, 48, -0.22, rand, 0.9);
    // Язык лужи, перетекающий через сгиб на левую страницу и тянущийся к бумагам
    drawOrganicInkBlob(ctx, 594, 388, 72, 34, -0.15, rand, 0.84);
    drawOrganicInkBlob(ctx, 756, 392, 62, 30, 0.25, rand, 0.78);

    // 2. Мелкие брызги и капли чернил по страницам дневника и столу
    for (let i = 0; i < 64; i += 1) {
      const t = rand();
      const bx = 540 + t * 340 + (rand() - 0.5) * 140;
      const by = 240 + (1 - t) * 190 + (rand() - 0.5) * 120;
      const r = 1.4 + Math.pow(rand(), 2.2) * 11;
      ctx.beginPath();
      ctx.ellipse(bx, by, r, r * (0.65 + rand() * 0.55), rand() * Math.PI, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(18, 12, 11, ${(0.58 + rand() * 0.36).toFixed(3)})`;
      ctx.fill();
    }

    // 3. Размазанная яростная чернильная черта с потёками поперёк раскрытых страниц (Сцена 10)
    if (smudged) {
      // Широкий мазок лапой вдоль наклона раскрытого дневника (от 430,392 до 805,292)
      for (let i = 0; i < 24; i += 1) {
        const frac = i / 23;
        const sx = 432 + frac * 370;
        const sy = 392 - frac * 100 + (rand() - 0.5) * 12;
        drawOrganicInkBlob(ctx, sx, sy, 26 + rand() * 18, 12 + rand() * 9, -0.26, rand, 0.84);
      }

      // Полусухие штрихи-волокна от лапы поперёк бумаги
      for (let i = 0; i < 18; i += 1) {
        const offY = (rand() - 0.5) * 32;
        ctx.beginPath();
        ctx.moveTo(436 + rand() * 24, 392 + offY);
        ctx.quadraticCurveTo(620, 342 + offY + (rand() - 0.5) * 14, 795 + rand() * 20, 294 + offY);
        ctx.strokeStyle = `rgba(24, 14, 10, ${(0.22 + rand() * 0.34).toFixed(2)})`;
        ctx.lineWidth = 1.5 + rand() * 3.5;
        ctx.stroke();
      }

      // Вертикальные акварельные потёки, стекающие вниз от перечёркнутой полосы
      [486, 548, 618, 684, 742].forEach((dripX) => {
        const frac = (dripX - 432) / 370;
        const startY = 392 - frac * 100 + 8;
        const dripLen = 54 + rand() * 72;
        const grad = ctx.createLinearGradient(dripX, startY, dripX, startY + dripLen);
        grad.addColorStop(0, 'rgba(22, 14, 11, 0.86)');
        grad.addColorStop(0.68, 'rgba(46, 30, 20, 0.58)');
        grad.addColorStop(1, 'rgba(54, 36, 22, 0.12)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(dripX - 7, startY);
        ctx.quadraticCurveTo(dripX - 10, startY + dripLen * 0.6, dripX - 2, startY + dripLen);
        ctx.arc(dripX, startY + dripLen, 5, Math.PI, 0, true);
        ctx.quadraticCurveTo(dripX + 9, startY + dripLen * 0.55, dripX + 8, startY);
        ctx.closePath();
        ctx.fill();
      });
    }

    // 4. Мелкозернистая фактура впитавшихся в бумагу чернил (только по ненулевым пикселям)
    const imgData = ctx.getImageData(0, 0, w, h);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] > 18) {
        const grain = (rand() - 0.5) * 26;
        d[i] = Math.max(0, Math.min(255, d[i] + grain));
        d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + grain * 0.9));
        d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + grain * 0.8));
      }
    }
    ctx.putImageData(imgData, 0, 0);
  }, [smudged]);

  return (
    <canvas
      ref={canvasRef}
      width={1280}
      height={720}
      className="act-stage-backdrop__svg act-stage-backdrop__svg--overlay"
      aria-hidden="true"
    />
  );
}
