/**
 * Многослойные зернистые туманы и атмосферные пылинки для сборной шапки crownvetch.
 * Отрисовывает предзапечённые объёмные облака с плёночно-ризографической зернистостью
 * на трёх планах глубины (глубокий фон воронки, плотные туманы под спрайтами и полароидами,
 * мягкая передняя дымка) без единого live CSS-фильтра размытия — все облака предрасчитаны один раз.
 */
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import {
  createGrainyMistStamp,
  createPrebakedSwirlCanvas,
  createSeededRandom,
} from '../../utils/headerTextures';

/** Плоскость глубины зернистого тумана */
export type GrainyMistPlane = 'backdrop' | 'under-sprites' | 'foreground';

/** Императивный интерфейс обновления кадра из единого цикла requestAnimationFrame шапки */
export interface HeaderGrainyMistHandle {
  /** Перерисовывает слой туманов для заданного времени анимации (в секундах) */
  renderAt: (elapsedSec: number) => void;
}

/** Свойства слоя зернистого тумана */
export interface HeaderGrainyMistLayerProps {
  /** Плоскость глубины размещения тумана в стопке слоёв шапки */
  plane: GrainyMistPlane;
}

/** Внутреннее описание одного дрейфующего зернистого облака */
interface MistCloudInstance {
  stamp: HTMLCanvasElement;
  baseX: number;
  baseY: number;
  width: number;
  height: number;
  driftAmpX: number;
  driftAmpY: number;
  driftPeriodSec: number;
  rotAmpRad: number;
  baseRotRad: number;
  phaseRad: number;
  alpha: number;
  blendMode: GlobalCompositeOperation;
}

/** Описание парящей микропылинки / искры на переднем слое */
interface DustMote {
  baseX: number;
  baseY: number;
  radius: number;
  driftX: number;
  driftY: number;
  periodSec: number;
  phaseRad: number;
  color: string;
  baseAlpha: number;
}

/** Внутреннее рабочее разрешение туманного холста (вдвое легче 1280×720 — мягкость и 4× меньше пикселей) */
const MIST_CANVAS_W = 640;
const MIST_CANVAS_H = 360;

/**
 * Создаёт набор предзапечённых зернистых облаков и (для backdrop/foreground) дополнительных элементов
 * строго под выбранный план глубины сцены.
 * @param plane Плоскость глубины ('backdrop' | 'under-sprites' | 'foreground').
 * @returns Объект со штампами облаков, опциональными кольцами воронки и пылинками.
 */
function buildMistAssetsForPlane(plane: GrainyMistPlane): {
  clouds: MistCloudInstance[];
  outerSwirl?: HTMLCanvasElement;
  innerSwirl?: HTMLCanvasElement;
  motes?: DustMote[];
} {
  if (plane === 'backdrop') {
    const outerSwirl = createPrebakedSwirlCanvas(460, 'outer');
    const innerSwirl = createPrebakedSwirlCanvas(320, 'inner');

    const deepTealStamp = createGrainyMistStamp({
      size: 260,
      color: [42, 108, 130],
      accentColor: [74, 152, 174],
      grainStrength: 0.72,
      density: 0.72,
      seed: 101,
    });
    const deepVioletStamp = createGrainyMistStamp({
      size: 260,
      color: [76, 56, 114],
      accentColor: [112, 86, 152],
      grainStrength: 0.76,
      density: 0.68,
      seed: 202,
    });
    const deepAmberStamp = createGrainyMistStamp({
      size: 240,
      color: [168, 132, 74],
      accentColor: [116, 166, 184],
      grainStrength: 0.74,
      density: 0.56,
      seed: 303,
    });

    const clouds: MistCloudInstance[] = [
      // Глубокий центральный зернистый туман позади часов и полароидов
      {
        stamp: deepTealStamp,
        baseX: 320,
        baseY: 176,
        width: 470,
        height: 310,
        driftAmpX: 16,
        driftAmpY: 9,
        driftPeriodSec: 18,
        rotAmpRad: 0.08,
        baseRotRad: -0.15,
        phaseRad: 0.4,
        alpha: 0.76,
        blendMode: 'screen',
      },
      // Холодная фиолетово-сизая туманность под левой частью вихря и полароидами
      {
        stamp: deepVioletStamp,
        baseX: 155,
        baseY: 190,
        width: 380,
        height: 290,
        driftAmpX: 20,
        driftAmpY: 12,
        driftPeriodSec: 22,
        rotAmpRad: 0.1,
        baseRotRad: 0.3,
        phaseRad: 1.7,
        alpha: 0.74,
        blendMode: 'screen',
      },
      // Тёплая приглушённая янтарно-бирюзовая дымка под правой частью вихря
      {
        stamp: deepAmberStamp,
        baseX: 488,
        baseY: 184,
        width: 360,
        height: 280,
        driftAmpX: 18,
        driftAmpY: 11,
        driftPeriodSec: 20,
        rotAmpRad: 0.09,
        baseRotRad: -0.22,
        phaseRad: 3.1,
        alpha: 0.62,
        blendMode: 'screen',
      },
      // Нижняя стелющаяся зернистая пелена, объединяющая обе половины композиции
      {
        stamp: deepTealStamp,
        baseX: 330,
        baseY: 324,
        width: 580,
        height: 190,
        driftAmpX: 24,
        driftAmpY: 7,
        driftPeriodSec: 24,
        rotAmpRad: 0.04,
        baseRotRad: 0.05,
        phaseRad: 4.5,
        alpha: 0.64,
        blendMode: 'screen',
      },
    ];

    return { clouds, outerSwirl, innerSwirl };
  }

  if (plane === 'under-sprites') {
    // Зернистый туман прямо под Предком (холодный сиренево-синий, отделяет тёмный плащ и мех от фона)
    const ancestorAuraStamp = createGrainyMistStamp({
      size: 256,
      color: [96, 86, 148],
      accentColor: [94, 178, 212],
      grainStrength: 0.82,
      density: 0.76,
      seed: 404,
    });
    // Светящийся ледяной зернистый туман между руками персонажей (общий источник света для обоих)
    const centerLightMistStamp = createGrainyMistStamp({
      size: 240,
      color: [118, 212, 242],
      accentColor: [182, 236, 255],
      grainStrength: 0.78,
      density: 0.72,
      seed: 505,
    });
    // Зернистый туман под Лин Вэем (ледяной голубой у груди/руки + тёплый дымчатый контраст у силуэта)
    const vyazelAuraStamp = createGrainyMistStamp({
      size: 256,
      color: [86, 162, 194],
      accentColor: [164, 118, 86],
      grainStrength: 0.82,
      density: 0.74,
      seed: 606,
    });

    const clouds: MistCloudInstance[] = [
      // Облако фактурного тумана под Предком и его плащом слева
      {
        stamp: ancestorAuraStamp,
        baseX: 162,
        baseY: 186,
        width: 345,
        height: 290,
        driftAmpX: 14,
        driftAmpY: 10,
        driftPeriodSec: 15,
        rotAmpRad: 0.08,
        baseRotRad: -0.2,
        phaseRad: 0.6,
        alpha: 0.78,
        blendMode: 'screen',
      },
      // Яркая зернистая световая дымка между вытянутыми лапами Предка и Лин Вэя
      {
        stamp: centerLightMistStamp,
        baseX: 318,
        baseY: 132,
        width: 270,
        height: 210,
        driftAmpX: 12,
        driftAmpY: 8,
        driftPeriodSec: 13,
        rotAmpRad: 0.12,
        baseRotRad: 0.1,
        phaseRad: 2.1,
        alpha: 0.66,
        blendMode: 'screen',
      },
      // Объёмный зернистый туман под Лин Вэем справа (выделяет тёмные волосы, рубашку и ботинки)
      {
        stamp: vyazelAuraStamp,
        baseX: 486,
        baseY: 192,
        width: 335,
        height: 315,
        driftAmpX: 14,
        driftAmpY: 11,
        driftPeriodSec: 16,
        rotAmpRad: 0.07,
        baseRotRad: 0.25,
        phaseRad: 3.7,
        alpha: 0.76,
        blendMode: 'screen',
      },
      // Мягкая подложка дымки внизу под ботинками обоих персонажей и нижними полароидами
      {
        stamp: centerLightMistStamp,
        baseX: 325,
        baseY: 312,
        width: 440,
        height: 155,
        driftAmpX: 18,
        driftAmpY: 6,
        driftPeriodSec: 19,
        rotAmpRad: 0.05,
        baseRotRad: -0.06,
        phaseRad: 5.0,
        alpha: 0.42,
        blendMode: 'screen',
      },
    ];

    return { clouds };
  }

  // Передний план: лёгкие клочья зернистого тумана по нижним углам + медленные светящиеся пылинки
  const wispLeftStamp = createGrainyMistStamp({
    size: 220,
    color: [86, 152, 178],
    accentColor: [148, 212, 232],
    grainStrength: 0.88,
    density: 0.56,
    seed: 707,
  });
  const wispRightStamp = createGrainyMistStamp({
    size: 220,
    color: [116, 102, 158],
    accentColor: [214, 182, 118],
    grainStrength: 0.88,
    density: 0.52,
    seed: 808,
  });

  const clouds: MistCloudInstance[] = [
    {
      stamp: wispLeftStamp,
      baseX: 118,
      baseY: 330,
      width: 320,
      height: 145,
      driftAmpX: 22,
      driftAmpY: 8,
      driftPeriodSec: 17,
      rotAmpRad: 0.06,
      baseRotRad: -0.1,
      phaseRad: 0.9,
      alpha: 0.46,
      blendMode: 'screen',
    },
    {
      stamp: wispRightStamp,
      baseX: 525,
      baseY: 332,
      width: 320,
      height: 145,
      driftAmpX: 20,
      driftAmpY: 8,
      driftPeriodSec: 19,
      rotAmpRad: 0.06,
      baseRotRad: 0.14,
      phaseRad: 3.3,
      alpha: 0.42,
      blendMode: 'screen',
    },
    {
      stamp: wispLeftStamp,
      baseX: 320,
      baseY: 38,
      width: 340,
      height: 115,
      driftAmpX: 18,
      driftAmpY: 5,
      driftPeriodSec: 21,
      rotAmpRad: 0.04,
      baseRotRad: 0.02,
      phaseRad: 2.2,
      alpha: 0.28,
      blendMode: 'screen',
    },
  ];

  // 26 деликатных парящих светящихся пылинок-крупинок для ощущения воздуха в кадре
  const rand = createSeededRandom(90909);
  const motes: DustMote[] = Array.from({ length: 26 }, () => {
    const isWarm = rand() > 0.62;
    return {
      baseX: 32 + rand() * (MIST_CANVAS_W - 64),
      baseY: 22 + rand() * (MIST_CANVAS_H - 44),
      radius: 0.7 + rand() * 1.4,
      driftX: 8 + rand() * 18,
      driftY: 6 + rand() * 14,
      periodSec: 7 + rand() * 11,
      phaseRad: rand() * Math.PI * 2,
      color: isWarm ? '234, 206, 146' : '168, 232, 252',
      baseAlpha: 0.22 + rand() * 0.48,
    };
  });

  return { clouds, motes };
}

/**
 * Рендерит оптимизированный 2D-холст зернистых объёмных туманов для заданной плоскости глубины.
 * Управляется из единого кадрового цикла BlogAnimatedHeader через императивный ref.
 */
export const HeaderGrainyMistLayer = forwardRef<
  HeaderGrainyMistHandle,
  HeaderGrainyMistLayerProps
>(function HeaderGrainyMistLayer({ plane }, ref) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const assetsRef = useRef<ReturnType<typeof buildMistAssetsForPlane> | null>(null);
  const lastDrawSecRef = useRef<number>(-1);

  const drawFrame = (elapsedSec: number) => {
    const canvas = canvasRef.current;
    const assets = assetsRef.current;
    if (!canvas || !assets) {
      return;
    }

    // Туманы плывут плавно, поэтому обновляем их ~30 FPS — визуально абсолютно гладко и вдвое легче
    if (lastDrawSecRef.current >= 0 && Math.abs(elapsedSec - lastDrawSecRef.current) < 0.032) {
      return;
    }
    lastDrawSecRef.current = elapsedSec;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    ctx.clearRect(0, 0, MIST_CANVAS_W, MIST_CANVAS_H);

    // 1. Вращающиеся предзапечённые кольца воронки для фонового слоя (вместо CSS filter: blur(36px))
    if (assets.outerSwirl) {
      ctx.save();
      ctx.translate(MIST_CANVAS_W * 0.5, MIST_CANVAS_H * 0.48);
      ctx.rotate(elapsedSec * 0.085);
      ctx.drawImage(assets.outerSwirl, -295, -295, 590, 590);
      ctx.restore();
    }
    if (assets.innerSwirl) {
      ctx.save();
      ctx.translate(MIST_CANVAS_W * 0.5, MIST_CANVAS_H * 0.48);
      ctx.rotate(-elapsedSec * 0.125);
      ctx.drawImage(assets.innerSwirl, -195, -195, 390, 390);
      ctx.restore();
    }

    // 2. Объёмные зернистые облака тумана
    for (let i = 0; i < assets.clouds.length; i += 1) {
      const c = assets.clouds[i];
      const wave = (elapsedSec * Math.PI * 2) / c.driftPeriodSec + c.phaseRad;
      const x = c.baseX + Math.sin(wave) * c.driftAmpX;
      const y = c.baseY + Math.cos(wave * 0.82) * c.driftAmpY;
      const rot = c.baseRotRad + Math.sin(wave * 0.65) * c.rotAmpRad;
      const breath = 1 + Math.sin(wave * 0.9) * 0.045;

      ctx.save();
      ctx.globalCompositeOperation = c.blendMode;
      ctx.globalAlpha = c.alpha * (0.9 + Math.sin(wave * 1.1) * 0.1);
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.drawImage(
        c.stamp,
        (-c.width * breath) * 0.5,
        (-c.height * breath) * 0.5,
        c.width * breath,
        c.height * breath,
      );
      ctx.restore();
    }

    // 3. Медленные светящиеся пылинки на переднем плане
    if (assets.motes) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < assets.motes.length; i += 1) {
        const m = assets.motes[i];
        const w = (elapsedSec * Math.PI * 2) / m.periodSec + m.phaseRad;
        const x = m.baseX + Math.sin(w) * m.driftX;
        const y = m.baseY + Math.cos(w * 0.78) * m.driftY;
        const twinkle = 0.55 + Math.sin(w * 2.1) * 0.45;
        ctx.fillStyle = `rgba(${m.color}, ${(m.baseAlpha * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, m.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  };

  useImperativeHandle(ref, () => ({
    renderAt: drawFrame,
  }));

  useEffect(() => {
    assetsRef.current = buildMistAssetsForPlane(plane);
    lastDrawSecRef.current = -1;
    drawFrame(0);
  }, [plane]);

  return (
    <canvas
      ref={canvasRef}
      width={MIST_CANVAS_W}
      height={MIST_CANVAS_H}
      className={`blog-header-mist blog-header-mist--${plane}`}
      aria-hidden="true"
    />
  );
});
