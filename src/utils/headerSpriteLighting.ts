/**
 * Процедурное освещение спрайтов персонажей сборной шапки crownvetch.
 * Запекает направленный холодный контурный свет (rim light) из центра вихря,
 * мягкое ледяное свечение на вытянутой руке и морде Лин Вэя (в унисон со светом
 * на спрайте Предка), а также мягкую глубину тени один раз при загрузке изображения
 * на offscreen-холст — обеспечивая 0 мс расходов на фильтры в каждом кадре анимации.
 */

/** Конфигурация процедурного освещения спрайта */
export interface SpriteProceduralLightingConfig {
  /** Направление источника света по горизонтали: 'left' (свет слева от центра на Лин Вэя) или 'none' */
  rimDirection: 'left' | 'none';
  /** Интенсивность резкой внутренней контурной подсветки края силуэта (0..1) */
  sharpRimAlpha: number;
  /** Интенсивность мягкого обволакивающего контрового света (0..1) */
  softRimAlpha: number;
  /** Смещение маски для узкого контурного света (в долях ширины спрайта) */
  sharpOffsetRatio: number;
  /** Смещение маски для широкого обволакивающего света (в долях ширины спрайта) */
  softOffsetRatio: number;
  /** Локальные пятна направленного холодного света поверх спрайта (например, кисть, морда, грудь) */
  spotlights?: Array<{
    /** Нормализованный X центра пятна (0..1) */
    x: number;
    /** Нормализованный Y центра пятна (0..1) */
    y: number;
    /** Радиус пятна в долях ширины спрайта */
    radius: number;
    /** Цвет свечения (rgba-строка центра) */
    innerColor: string;
    /** Цвет спада свечения (rgba-строка середины) */
    midColor: string;
    /** Режим наложения ('screen' | 'lighter' | 'source-atop') */
    blendMode: GlobalCompositeOperation;
  }>;
  /** Лёгкое затемнение дальней от центра спины/края для объёма в тёмной сцене (0..1) */
  backShadowStrength?: number;
  /** Тёплая/холодная атмосферная цветокоррекция теней (0..1) */
  coolAtmosphereTint?: number;
  /** Мягкая встроенная тень позади спрайта, заменяющая тяжёлый CSS drop-shadow */
  bakedShadow?: {
    offsetX: number;
    offsetY: number;
    blur: number;
    color: string;
  };
}

/** Предустановка процедурного света для Лин Вэя справа — повторяет холодный голубой свет Предка */
export const VYAZEL_PROCEDURAL_LIGHTING: SpriteProceduralLightingConfig = {
  rimDirection: 'left',
  sharpRimAlpha: 0.46,
  softRimAlpha: 0.24,
  sharpOffsetRatio: 0.01,
  softOffsetRatio: 0.032,
  spotlights: [
    // Мягкое ледяное голубое свечение на вытянутой кисти и пальцах (в тон свету Предка без пересвета)
    {
      x: 0.06,
      y: 0.24,
      radius: 0.2,
      innerColor: 'rgba(196, 242, 255, 0.36)',
      midColor: 'rgba(116, 212, 244, 0.14)',
      blendMode: 'screen',
    },
    // Деликатный голубоватый рефлекс от центральных часов на предплечье и манжете
    {
      x: 0.23,
      y: 0.26,
      radius: 0.2,
      innerColor: 'rgba(156, 226, 250, 0.17)',
      midColor: 'rgba(92, 184, 218, 0.06)',
      blendMode: 'screen',
    },
    // Сдержанный свет вихря на морде, переносице и скуле, обращённой к Предку
    {
      x: 0.49,
      y: 0.19,
      radius: 0.22,
      innerColor: 'rgba(176, 232, 252, 0.19)',
      midColor: 'rgba(104, 194, 228, 0.065)',
      blendMode: 'screen',
    },
    // Тонкий холодный отсвет на груди и передней складке клетчатой рубашки
    {
      x: 0.48,
      y: 0.36,
      radius: 0.26,
      innerColor: 'rgba(148, 218, 242, 0.11)',
      midColor: 'rgba(84, 168, 204, 0.035)',
      blendMode: 'screen',
    },
    // Лёгкий голубой блик по переднему контуру колена и ботинок
    {
      x: 0.22,
      y: 0.66,
      radius: 0.26,
      innerColor: 'rgba(140, 212, 238, 0.11)',
      midColor: 'rgba(72, 152, 188, 0.03)',
      blendMode: 'screen',
    },
  ],
  backShadowStrength: 0.34,
  coolAtmosphereTint: 0.08,
  bakedShadow: {
    offsetX: 6,
    offsetY: 12,
    blur: 22,
    color: 'rgba(3, 6, 11, 0.56)',
  },
};

/** Предустановка для Предка и его плаща: сохраняет авторский свет и запекает мягкую тень */
export const ANCESTOR_BAKED_SHADOW_CONFIG: SpriteProceduralLightingConfig = {
  rimDirection: 'none',
  sharpRimAlpha: 0,
  softRimAlpha: 0,
  sharpOffsetRatio: 0,
  softOffsetRatio: 0,
  bakedShadow: {
    offsetX: -4,
    offsetY: 12,
    blur: 22,
    color: 'rgba(3, 6, 11, 0.54)',
  },
};

/**
 * Создаёт маску внутреннего направленного контурного света по альфа-каналу спрайта.
 * Принцип: заливаем силуэт светом и вычитаем копию того же силуэта, сдвинутую
 * от источника света — в результате светится строго обращённая к свету кромка внутри контура.
 * @param img Исходное изображение спрайта.
 * @param width Рабочая ширина холста.
 * @param height Рабочая высота холста.
 * @param offsetX Горизонтальный сдвиг вычитающей маски (px).
 * @param offsetY Вертикальный сдвиг вычитающей маски (px).
 * @param blurPx Радиус мягкого размытия маски (px).
 * @param fillColor CSS-цвет контурного света.
 * @returns Offscreen-холст с чистой маской внутреннего контурного света.
 */
function buildDirectionalRimMask(
  img: HTMLImageElement,
  width: number,
  height: number,
  offsetX: number,
  offsetY: number,
  blurPx: number,
  fillColor: string,
): HTMLCanvasElement {
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = width;
  maskCanvas.height = height;
  const mctx = maskCanvas.getContext('2d');
  if (!mctx) {
    return maskCanvas;
  }

  // Шаг 1: формируем сплошной силуэт в цвете контурного света
  mctx.drawImage(img, 0, 0, width, height);
  mctx.globalCompositeOperation = 'source-in';
  mctx.fillStyle = fillColor;
  mctx.fillRect(0, 0, width, height);

  // Шаг 2: вычитаем сдвинутую от источника света копию силуэта
  mctx.globalCompositeOperation = 'destination-out';
  if (blurPx > 0) {
    mctx.filter = `blur(${blurPx}px)`;
  }
  mctx.drawImage(img, offsetX, offsetY, width, height);
  mctx.filter = 'none';

  // Шаг 3: жёстко обрезаем результат строго по исходной альфе спрайта
  mctx.globalCompositeOperation = 'destination-in';
  mctx.drawImage(img, 0, 0, width, height);
  mctx.globalCompositeOperation = 'source-over';

  return maskCanvas;
}

/**
 * Процедурно запекает направленный свет, контурный rim-light, свечение руки и мягкую тень
 * на offscreen-холст заданного спрайта. Вызывается однократно при загрузке изображения.
 * @param img Загруженный HTMLImageElement спрайта.
 * @param config Конфигурация процедурного освещения и тени.
 * @param maxOutputDim Максимальный размер большей стороны рабочего холста (px) для баланса чёткости и скорости.
 * @returns Готовый HTMLCanvasElement (включая запас по краям под мягкую тень и ореол).
 */
export function bakeLitSpriteCanvas(
  img: HTMLImageElement,
  config: SpriteProceduralLightingConfig,
  maxOutputDim = 1150,
): { canvas: HTMLCanvasElement; padRatioX: number; padRatioY: number } {
  const natW = img.naturalWidth || 800;
  const natH = img.naturalHeight || 800;
  const scale = Math.min(1, maxOutputDim / Math.max(natW, natH));
  const drawW = Math.max(1, Math.round(natW * scale));
  const drawH = Math.max(1, Math.round(natH * scale));

  // Добавляем небольшой технологический запас по периметру для мягкой тени и ледяного ореола руки
  const pad = config.bakedShadow ? Math.ceil(config.bakedShadow.blur * 1.45) : 16;
  const outW = drawW + pad * 2;
  const outH = drawH + pad * 2;

  // Внутренний рабочий холст для точной композиции света строго по силуэту спрайта
  const litCanvas = document.createElement('canvas');
  litCanvas.width = drawW;
  litCanvas.height = drawH;
  const lctx = litCanvas.getContext('2d');

  if (lctx) {
    lctx.drawImage(img, 0, 0, drawW, drawH);

    // 1. Деликатная холодная атмосферная тонировка, чтобы Лин Вэй жил в той же среде фотолаборатории, что и Предок
    if (config.coolAtmosphereTint && config.coolAtmosphereTint > 0) {
      lctx.save();
      lctx.globalCompositeOperation = 'source-atop';
      const atmoGrad = lctx.createLinearGradient(0, 0, drawW, drawH * 0.65);
      atmoGrad.addColorStop(0, `rgba(128, 214, 245, ${(config.coolAtmosphereTint * 0.9).toFixed(3)})`);
      atmoGrad.addColorStop(0.55, `rgba(42, 86, 118, ${(config.coolAtmosphereTint * 0.35).toFixed(3)})`);
      atmoGrad.addColorStop(1, 'rgba(10, 18, 30, 0)');
      lctx.fillStyle = atmoGrad;
      lctx.fillRect(0, 0, drawW, drawH);
      lctx.restore();
    }

    // 2. Мягкое затемнение дальней от центра спины/правого контура для объёмного контраста
    if (config.backShadowStrength && config.backShadowStrength > 0) {
      lctx.save();
      lctx.globalCompositeOperation = 'source-atop';
      const shadowGrad = lctx.createLinearGradient(drawW * 0.36, drawH * 0.2, drawW * 0.98, drawH * 0.65);
      shadowGrad.addColorStop(0, 'rgba(8, 16, 28, 0)');
      shadowGrad.addColorStop(0.55, `rgba(8, 16, 28, ${(config.backShadowStrength * 0.42).toFixed(3)})`);
      shadowGrad.addColorStop(1, `rgba(6, 12, 22, ${config.backShadowStrength.toFixed(3)})`);
      lctx.fillStyle = shadowGrad;
      lctx.fillRect(0, 0, drawW, drawH);
      lctx.restore();
    }

    // 3. Локальные пятна холодного голубого света (кисть руки, морда, грудь, переднее колено)
    if (config.spotlights && config.spotlights.length > 0) {
      const spotLayer = document.createElement('canvas');
      spotLayer.width = drawW;
      spotLayer.height = drawH;
      const sctx = spotLayer.getContext('2d');
      if (sctx) {
        for (const spot of config.spotlights) {
          const sx = spot.x * drawW;
          const sy = spot.y * drawH;
          const sr = spot.radius * drawW;
          const grad = sctx.createRadialGradient(sx, sy, 0, sx, sy, sr);
          grad.addColorStop(0, spot.innerColor);
          grad.addColorStop(0.45, spot.midColor);
          grad.addColorStop(1, 'rgba(90, 190, 230, 0)');
          sctx.fillStyle = grad;
          sctx.beginPath();
          sctx.arc(sx, sy, sr, 0, Math.PI * 2);
          sctx.fill();
        }
        // Жёстко обрезаем пятна по силуэту персонажа
        sctx.globalCompositeOperation = 'destination-in';
        sctx.drawImage(img, 0, 0, drawW, drawH);

        lctx.save();
        lctx.globalCompositeOperation = 'screen';
        lctx.drawImage(spotLayer, 0, 0);
        lctx.restore();
      }
    }

    // 4. Двухпроходный направленный контурный свет (rim light) по обращённому к центру краю силуэта
    if (config.rimDirection === 'left') {
      const softDx = Math.max(6, Math.round(drawW * config.softOffsetRatio));
      const softDy = Math.round(softDx * 0.22);
      const softRim = buildDirectionalRimMask(
        img,
        drawW,
        drawH,
        softDx,
        softDy,
        Math.max(4, Math.round(drawW * 0.014)),
        '#8ce0fa',
      );

      // Затухание контурного света к правому (тыльному) краю спрайта, чтобы не подсвечивать спину
      const srCtx = softRim.getContext('2d');
      if (srCtx) {
        srCtx.globalCompositeOperation = 'destination-in';
        const fade = srCtx.createLinearGradient(0, 0, drawW * 0.92, 0);
        fade.addColorStop(0, 'rgba(255,255,255,1)');
        fade.addColorStop(0.62, 'rgba(255,255,255,0.72)');
        fade.addColorStop(0.86, 'rgba(255,255,255,0.16)');
        fade.addColorStop(1, 'rgba(255,255,255,0)');
        srCtx.fillStyle = fade;
        srCtx.fillRect(0, 0, drawW, drawH);
      }

      const sharpDx = Math.max(2, Math.round(drawW * config.sharpOffsetRatio));
      const sharpDy = Math.max(1, Math.round(sharpDx * 0.28));
      const sharpRim = buildDirectionalRimMask(
        img,
        drawW,
        drawH,
        sharpDx,
        sharpDy,
        1.5,
        '#e2f8ff',
      );

      const shCtx = sharpRim.getContext('2d');
      if (shCtx) {
        shCtx.globalCompositeOperation = 'destination-in';
        const fade = shCtx.createLinearGradient(0, 0, drawW * 0.85, 0);
        fade.addColorStop(0, 'rgba(255,255,255,1)');
        fade.addColorStop(0.58, 'rgba(255,255,255,0.82)');
        fade.addColorStop(0.82, 'rgba(255,255,255,0.2)');
        fade.addColorStop(1, 'rgba(255,255,255,0)');
        shCtx.fillStyle = fade;
        shCtx.fillRect(0, 0, drawW, drawH);
      }

      lctx.save();
      lctx.globalCompositeOperation = 'screen';
      lctx.globalAlpha = config.softRimAlpha;
      lctx.drawImage(softRim, 0, 0);
      lctx.globalAlpha = config.sharpRimAlpha;
      lctx.drawImage(sharpRim, 0, 0);
      lctx.restore();
    }
  }

  // Финальный выходной холст с предзапечённой мягкой тенью и наружным ледяным ореолом руки
  const outCanvas = document.createElement('canvas');
  outCanvas.width = outW;
  outCanvas.height = outH;
  const octx = outCanvas.getContext('2d');

  if (octx) {
    // 1. Встроенная мягкая тень глубины (взамен дорогого CSS filter: drop-shadow на каждом кадре)
    if (config.bakedShadow) {
      octx.save();
      octx.shadowColor = config.bakedShadow.color;
      octx.shadowBlur = config.bakedShadow.blur;
      octx.shadowOffsetX = config.bakedShadow.offsetX;
      octx.shadowOffsetY = config.bakedShadow.offsetY;
      octx.drawImage(litCanvas, pad, pad);
      octx.restore();
    } else {
      octx.drawImage(litCanvas, pad, pad);
    }

    // 2. Деликатное внешнее ледяное гало вокруг вытянутых пальцев и перед мордой
    if (config.rimDirection === 'left') {
      octx.save();
      octx.globalCompositeOperation = 'screen';

      const handX = pad + drawW * 0.05;
      const handY = pad + drawH * 0.245;
      const handR = drawW * 0.15;
      const handGlow = octx.createRadialGradient(handX, handY, 0, handX, handY, handR);
      handGlow.addColorStop(0, 'rgba(176, 236, 255, 0.20)');
      handGlow.addColorStop(0.42, 'rgba(110, 206, 240, 0.07)');
      handGlow.addColorStop(1, 'rgba(80, 180, 220, 0)');
      octx.fillStyle = handGlow;
      octx.beginPath();
      octx.arc(handX, handY, handR, 0, Math.PI * 2);
      octx.fill();

      const faceX = pad + drawW * 0.43;
      const faceY = pad + drawH * 0.19;
      const faceR = drawW * 0.16;
      const faceGlow = octx.createRadialGradient(faceX, faceY, 0, faceX, faceY, faceR);
      faceGlow.addColorStop(0, 'rgba(164, 228, 252, 0.08)');
      faceGlow.addColorStop(0.55, 'rgba(98, 190, 226, 0.025)');
      faceGlow.addColorStop(1, 'rgba(80, 180, 220, 0)');
      octx.fillStyle = faceGlow;
      octx.beginPath();
      octx.arc(faceX, faceY, faceR, 0, Math.PI * 2);
      octx.fill();

      octx.restore();
    }
  }

  return {
    canvas: outCanvas,
    padRatioX: pad / drawW,
    padRatioY: pad / drawH,
  };
}
