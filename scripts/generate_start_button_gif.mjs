/**
 * Скрипт генерации анимированной GIF-версии глитч-кнопки «НАЧАТЬ» на прозрачном фоне.
 * Рендерит 26 кадров с вытянутой антиквенной надписью «НАЧАТЬ», бегущими световыми
 * VHS/RGB-прострелами и периодическим хроматическим расслоением, собирает их в бесконечный
 * зацикленный прозрачный GIF с помощью sharp и сохраняет в public/assets/header/nachat-glitch.gif.
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const FRAME_W = 540;
const FRAME_H = 190;
const FRAME_COUNT = 26;
const FRAME_DELAY_MS = 90;
const OUTPUT_PATH = path.resolve('public/assets/header/nachat-glitch.gif');

/**
 * Формирует SVG-разметку одного кадра анимации глитч-кнопки «НАЧАТЬ» на полностью прозрачном фоне.
 * @param frameIndex Индекс текущего кадра (0..FRAME_COUNT-1).
 * @returns Строка валидного SVG-документа.
 */
function buildFrameSvg(frameIndex) {
  const t = frameIndex / FRAME_COUNT;

  // Ключевые фазы глитч-вспышек (повторяют ритм streakPulseA / streakPulseB из ТЗ)
  const isBurstA = frameIndex === 4 || frameIndex === 5 || frameIndex === 18 || frameIndex === 19;
  const isBurstB = frameIndex === 11 || frameIndex === 12 || frameIndex === 23;
  const isHardGlitch = frameIndex === 5 || frameIndex === 19;
  const isSoftGlitch = frameIndex === 11 || frameIndex === 23;

  // Положения и непрозрачности трёх фирменных VHS/RGB-прострелов
  const s1Opacity = isBurstA ? 1 : isBurstB ? 0.84 : 0.62;
  const s1X = isBurstA ? 8 : isBurstB ? 26 : 16 + Math.round(Math.sin(t * Math.PI * 2) * 10);
  const s1W = isBurstA ? 520 : 488;

  const s2Opacity = isBurstB ? 1 : isBurstA ? 0.88 : 0.58;
  const s2X = isBurstB ? 18 : isBurstA ? 10 : 24 + Math.round(Math.cos(t * Math.PI * 2) * 12);
  const s2W = isBurstB ? 506 : 478;

  const s3Opacity = isHardGlitch ? 0.98 : isSoftGlitch ? 0.84 : 0.56;
  const s3X = isHardGlitch ? 20 : 46 + Math.round(Math.sin(t * Math.PI * 4) * 14);
  const s3W = isHardGlitch ? 496 : 444;

  // Хроматические смещения RGB-двойников текста
  const cyanDx = isHardGlitch ? -8 : isSoftGlitch ? -5 : -2.5;
  const cyanDy = isHardGlitch ? -2 : 0;
  const cyanOpacity = isHardGlitch ? 0.9 : isSoftGlitch ? 0.68 : 0.36;

  const redDx = isHardGlitch ? 8 : isSoftGlitch ? 5 : 2.5;
  const redDy = isHardGlitch ? 2 : 0;
  const redOpacity = isHardGlitch ? 0.88 : isSoftGlitch ? 0.64 : 0.32;

  // Горизонтальный сдвиг верхней полосы текста во время пикового глитча (VHS slice)
  const sliceShiftX = isHardGlitch ? (frameIndex === 5 ? 10 : -9) : isSoftGlitch ? 5 : 0;
  const sliceY = frameIndex === 5 ? 66 : frameIndex === 19 ? 94 : 80;
  const sliceH = isHardGlitch ? 28 : 18;

  const textAttrs =
    'x="0" y="0" text-anchor="middle" dominant-baseline="central" ' +
    'font-family="Liberation Serif, Georgia, Times New Roman, serif" ' +
    'font-weight="700" font-size="88" letter-spacing="2"';

  const baseGroupTransform = `translate(${FRAME_W / 2}, ${FRAME_H / 2 + 2}) scale(0.76, 1.44)`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${FRAME_W}" height="${FRAME_H}" viewBox="0 0 ${FRAME_W} ${FRAME_H}">
  <defs>
    <linearGradient id="streak1" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#3BC7D6" stop-opacity="0"/>
      <stop offset="12%" stop-color="#3BC7D6" stop-opacity="0.96"/>
      <stop offset="34%" stop-color="#FFFFFF" stop-opacity="1"/>
      <stop offset="58%" stop-color="#D63638" stop-opacity="0.96"/>
      <stop offset="82%" stop-color="#E8BE67" stop-opacity="0.94"/>
      <stop offset="100%" stop-color="#E8BE67" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="streak2" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#D63638" stop-opacity="0"/>
      <stop offset="14%" stop-color="#D63638" stop-opacity="0.96"/>
      <stop offset="38%" stop-color="#E8BE67" stop-opacity="0.96"/>
      <stop offset="60%" stop-color="#FFFAEE" stop-opacity="1"/>
      <stop offset="84%" stop-color="#3BC7D6" stop-opacity="0.96"/>
      <stop offset="100%" stop-color="#3BC7D6" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="streak3" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#3BC7D6" stop-opacity="0"/>
      <stop offset="18%" stop-color="#3BC7D6" stop-opacity="0.94"/>
      <stop offset="50%" stop-color="#FFFFFF" stop-opacity="0.92"/>
      <stop offset="82%" stop-color="#E8BE67" stop-opacity="0.94"/>
      <stop offset="100%" stop-color="#E8BE67" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="glitchSliceClip">
      <rect x="0" y="${sliceY}" width="${FRAME_W}" height="${sliceH}" />
    </clipPath>
  </defs>

  <!-- Световые VHS/RGB-прострелы позади надписи -->
  <rect x="${s1X}" y="72" width="${s1W}" height="5" rx="1" fill="url(#streak1)" opacity="${s1Opacity}" />
  <rect x="${s2X}" y="95" width="${s2W}" height="7.5" rx="1" fill="url(#streak2)" opacity="${s2Opacity}" />
  <rect x="${s3X}" y="119" width="${s3W}" height="4.5" rx="1" fill="url(#streak3)" opacity="${s3Opacity}" />
  ${
    isHardGlitch
      ? `<rect x="6" y="${sliceY + 4}" width="528" height="3" fill="#3BC7D6" opacity="0.92" />
         <rect x="14" y="${sliceY + sliceH - 2}" width="512" height="2.5" fill="#D63638" opacity="0.9" />`
      : ''
  }

  <!-- Хроматический бирюзовый двойник -->
  <g transform="translate(${cyanDx}, ${cyanDy})" opacity="${cyanOpacity}">
    <g transform="${baseGroupTransform}">
      <text ${textAttrs} fill="#3BC7D6">НАЧАТЬ</text>
    </g>
  </g>

  <!-- Хроматический красный двойник -->
  <g transform="translate(${redDx}, ${redDy})" opacity="${redOpacity}">
    <g transform="${baseGroupTransform}">
      <text ${textAttrs} fill="#D63638">НАЧАТЬ</text>
    </g>
  </g>

  <!-- Мягкая тёмная обводка-подложка для читаемости на любом фоне (сохраняет полную прозрачность вокруг) -->
  <g transform="${baseGroupTransform}">
    <text ${textAttrs} fill="#080D11" stroke="#080D11" stroke-width="5" stroke-linejoin="round" opacity="0.76">НАЧАТЬ</text>
    <text ${textAttrs} fill="#EAE2D0">НАЧАТЬ</text>
  </g>

  <!-- Сдвинутый VHS-срез во время пика глитча -->
  ${
    sliceShiftX !== 0
      ? `<g clip-path="url(#glitchSliceClip)">
          <g transform="translate(${sliceShiftX}, 0)">
            <g transform="${baseGroupTransform}">
              <text ${textAttrs} fill="#3BC7D6" opacity="0.72" dx="-3">НАЧАТЬ</text>
              <text ${textAttrs} fill="#EAE2D0">НАЧАТЬ</text>
            </g>
          </g>
        </g>`
      : ''
  }
</svg>`;
}

/**
 * Рендерит все кадры в прозрачные PNG-буферы и объединяет их в единый зацикленный прозрачный GIF.
 */
async function generateStartButtonGif() {
  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });

  const frameBuffers = [];
  for (let i = 0; i < FRAME_COUNT; i += 1) {
    const svgBuf = Buffer.from(buildFrameSvg(i), 'utf8');
    const pngBuf = await sharp(svgBuf, { density: 72 })
      .resize(FRAME_W, FRAME_H)
      .ensureAlpha()
      .png()
      .toBuffer();
    frameBuffers.push(pngBuf);
  }

  const delays = Array.from({ length: FRAME_COUNT }, (_, idx) => {
    // Чуть задерживаем спокойные кадры и ускоряем вспышки глитча для живого VHS-ритма
    if (idx === 4 || idx === 5 || idx === 11 || idx === 18 || idx === 19 || idx === 23) {
      return 65;
    }
    return FRAME_DELAY_MS;
  });

  // Объединяем PNG-кадры в многостраничный анимированный GIF с сохранением альфа-канала
  await sharp(frameBuffers, { join: { animated: true } })
    .gif({
      loop: 0,
      delay: delays,
      colours: 128,
      effort: 7,
      dither: 0.4,
    })
    .toFile(OUTPUT_PATH);

  const stat = fs.statSync(OUTPUT_PATH);
  const meta = await sharp(OUTPUT_PATH, { animated: true }).metadata();
  console.log(
    `Generated ${OUTPUT_PATH}: ${Math.round(stat.size / 1024)}KB, ` +
      `${meta.width}x${meta.pageHeight}, pages=${meta.pages}, hasAlpha=${meta.hasAlpha}`,
  );
}

generateStartButtonGif().catch((err) => {
  console.error(err);
  process.exit(1);
});
