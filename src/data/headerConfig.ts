/**
 * Конфигурация анимированной сборной шапки блога crownvetch:
 * - реестр сильно размытых и перекрашенных катсцен для полароид-карточек вихря (чтобы исходные кадры не узнавались);
 * - параметры орбитального движения и покачивания «как листья» для 12 полароидов в двух планах глубины;
 * - структура 3 процедурно анимируемых слоёв спрайтов (2 слоя одного персонажа — Предка, 1 слой — Вязеля)
 *   с точками привязки (pivot / controlPoints) под подключение финальных PNG и координат анимации.
 */

/** Слой глубины полароид-карточки относительно спрайтов персонажей */
export type HeaderPolaroidLayer = 'back' | 'front';

/** Конфигурация одной парящей полароид-карточки в вихре шапки */
export interface HeaderPolaroidCardConfig {
  /** Уникальный идентификатор карточки */
  id: string;
  /** Слой относительно спрайтов: 'back' (за персонажами, поверх часов) или 'front' (передний край вихря) */
  layer: HeaderPolaroidLayer;
  /** Исходный путь к файлу катсцены из public/assets/aistudio/ */
  src: string;
  /** Ширина полароид-карточки в пикселях на базовом 1280×720 холсте */
  width: number;
  /** Высота полароид-карточки в пикселях на базовом 1280×720 холсте */
  height: number;
  /** Горизонтальный полурадиус эллиптической орбиты вокруг центра часов (px) */
  orbitRx: number;
  /** Вертикальный полурадиус эллиптической орбиты вокруг центра часов (px) */
  orbitRy: number;
  /** Стартовый угол на орбите (градусы) */
  startAngleDeg: number;
  /** Угловая скорость обращения по вихрю (рад/с) */
  orbitSpeedRadPerSec: number;
  /** Базовый наклон рамки (градусы) */
  baseRotateDeg: number;
  /** Амплитуда покачивания карточки туда-сюда как падающего листа (градусы) */
  swayAmpDeg: number;
  /** Период покачивания листа (секунды) */
  swayPeriodSec: number;
  /** Амплитуда «дыхания» орбиты (отклонение по радиусу, px) */
  radialWaveAmp: number;
  /** Период радиального покачивания (секунды) */
  radialWavePeriodSec: number;
  /** Амплитуда мягкого 3D-крена листа (градусы) */
  tilt3dAmpDeg: number;
  /** Сдвиг фазы колебаний (радианы) */
  phaseRad: number;
  /** Прозрачность карточки по глубине вихря */
  opacity: number;
  /** Жёсткий CSS-фильтр для полного сокрытия сюжета исходной катсцены */
  photoFilter: string;
  /** Дополнительное увеличение и поворот фрагмента внутри окна полароида */
  photoTransform: string;
  /** Полупрозрачная цветовая вуаль химпроявки поверх фотоснимка */
  tintCss: string;
}

/** Точка привязки (сустав, край ткани или контрольный пин) для дальнейшей процедурной анимации */
export interface HeaderRigControlPoint {
  /** Идентификатор точки (например, 'shoulder', 'cloak-tip', 'hat-brim') */
  id: string;
  /** Нормализованная координата X внутри спрайта (0..100%) */
  xPercent: number;
  /** Нормализованная координата Y внутри спрайта (0..100%) */
  yPercent: number;
  /** Вес/амплитуда вторичного покачивания в этой точке (0..1) */
  weight: number;
}

/** Идентификатор одного из двух персонажей шапки */
export type HeaderCharacterId = 'ancestor' | 'vyazel';

/** Конфигурация одного из трёх процедурно анимируемых спрайтов шапки */
export interface HeaderSpriteLayerConfig {
  /** Уникальный идентификатор слоя спрайта */
  id: 'ancestor-secondary' | 'ancestor-main' | 'vyazel-main';
  /** К какому персонажу принадлежит слой (два слоя относятся к одному персонажу — ancestor) */
  characterId: HeaderCharacterId;
  /** Читаемое название слоя для доступности и отладки */
  label: string;
  /** Путь к готовому PNG-спрайту (null до загрузки финальных файлов — отображается силуэтная заглушка) */
  src: string | null;
  /** Позиция левого верхнего угла слоя на базовом 1280×720 холсте (в процентах ширины) */
  leftPercent: number;
  /** Позиция верхнего края слоя на базовом 1280×720 холсте (в процентах высоты) */
  topPercent: number;
  /** Ширина слоя (в процентах ширины 1280×720 холста) */
  widthPercent: number;
  /** Высота слоя (в процентах высоты 1280×720 холста) */
  heightPercent: number;
  /** Порядок наложения внутри блока персонажей */
  zIndex: number;
  /** Опорная точка вращения и дыхания (CSS transform-origin в процентах) */
  pivot: { xPercent: number; yPercent: number };
  /** Параметры процедурной невесомой анимации (парение, покачивание, дыхание, отставание фазы) */
  motion: {
    floatAmpX: number;
    floatAmpY: number;
    floatPeriodSec: number;
    swayDeg: number;
    swayPeriodSec: number;
    breathAmp: number;
    phaseRad: number;
    parallaxStrength: number;
  };
  /** Контрольные точки анимации (будут заполнены точными координатами после получения точек) */
  controlPoints: HeaderRigControlPoint[];
}

/** Список исходных катсцен/фонов, используемых под тяжёлыми фильтрами в вихре полароидов */
export const HEADER_CUTSCENE_ASSETS = [
  '/assets/aistudio/image_5853157c.png',
  '/assets/aistudio/image_0661dcc9.png',
  '/assets/aistudio/_________________-_____1c7c2959.png',
  '/assets/aistudio/_________3b9f91b1.png',
  '/assets/aistudio/_______a6571d7f.png',
  '/assets/aistudio/image_dace3ee1.png',
  '/assets/aistudio/image_e5247d41.png',
  '/assets/aistudio/______________84f5f930.png',
  '/assets/aistudio/image_b7ea5cb8.png',
] as const;

/** 12 полароид-карточек с неузнаваемыми отфильтрованными катсценами, кружащихся вокруг часов */
export const HEADER_POLAROID_CARDS: HeaderPolaroidCardConfig[] = [
  {
    id: 'polaroid-01',
    layer: 'back',
    src: HEADER_CUTSCENE_ASSETS[0],
    width: 118,
    height: 142,
    orbitRx: 255,
    orbitRy: 162,
    startAngleDeg: 18,
    orbitSpeedRadPerSec: 0.145,
    baseRotateDeg: -14,
    swayAmpDeg: 12,
    swayPeriodSec: 4.8,
    radialWaveAmp: 22,
    radialWavePeriodSec: 5.9,
    tilt3dAmpDeg: 18,
    phaseRad: 0.2,
    opacity: 0.68,
    photoFilter: 'blur(11px) grayscale(0.82) sepia(0.55) hue-rotate(155deg) contrast(1.55) brightness(0.66)',
    photoTransform: 'scale(1.9) rotate(14deg) translate(-8%, 6%)',
    tintCss: 'linear-gradient(145deg, rgba(24, 62, 74, 0.56), rgba(9, 14, 20, 0.42))',
  },
  {
    id: 'polaroid-02',
    layer: 'back',
    src: HEADER_CUTSCENE_ASSETS[1],
    width: 96,
    height: 116,
    orbitRx: 340,
    orbitRy: 215,
    startAngleDeg: 62,
    orbitSpeedRadPerSec: 0.118,
    baseRotateDeg: 19,
    swayAmpDeg: 15,
    swayPeriodSec: 5.4,
    radialWaveAmp: 28,
    radialWavePeriodSec: 6.7,
    tilt3dAmpDeg: 22,
    phaseRad: 1.1,
    opacity: 0.54,
    photoFilter: 'blur(12px) grayscale(0.75) sepia(0.68) hue-rotate(-25deg) contrast(1.65) brightness(0.6)',
    photoTransform: 'scale(2.1) rotate(-22deg) translate(10%, -12%)',
    tintCss: 'linear-gradient(160deg, rgba(84, 54, 26, 0.54), rgba(14, 10, 8, 0.44))',
  },
  {
    id: 'polaroid-03',
    layer: 'back',
    src: HEADER_CUTSCENE_ASSETS[2],
    width: 132,
    height: 158,
    orbitRx: 430,
    orbitRy: 248,
    startAngleDeg: 112,
    orbitSpeedRadPerSec: 0.095,
    baseRotateDeg: -22,
    swayAmpDeg: 14,
    swayPeriodSec: 6.1,
    radialWaveAmp: 24,
    radialWavePeriodSec: 7.4,
    tilt3dAmpDeg: 16,
    phaseRad: 2.0,
    opacity: 0.72,
    photoFilter: 'blur(10px) grayscale(0.88) sepia(0.42) hue-rotate(195deg) contrast(1.7) brightness(0.62)',
    photoTransform: 'scale(1.85) rotate(28deg) translate(-12%, -8%)',
    tintCss: 'linear-gradient(135deg, rgba(28, 38, 66, 0.58), rgba(12, 16, 24, 0.44))',
  },
  {
    id: 'polaroid-04',
    layer: 'back',
    src: HEADER_CUTSCENE_ASSETS[3],
    width: 108,
    height: 130,
    orbitRx: 215,
    orbitRy: 142,
    startAngleDeg: 148,
    orbitSpeedRadPerSec: 0.165,
    baseRotateDeg: 11,
    swayAmpDeg: 16,
    swayPeriodSec: 4.3,
    radialWaveAmp: 19,
    radialWavePeriodSec: 5.2,
    tilt3dAmpDeg: 20,
    phaseRad: 2.8,
    opacity: 0.62,
    photoFilter: 'blur(12px) grayscale(0.7) sepia(0.75) hue-rotate(245deg) contrast(1.5) brightness(0.68)',
    photoTransform: 'scale(2.05) rotate(-17deg) translate(6%, 10%)',
    tintCss: 'linear-gradient(150deg, rgba(64, 34, 72, 0.54), rgba(14, 10, 18, 0.42))',
  },
  {
    id: 'polaroid-05',
    layer: 'back',
    src: HEADER_CUTSCENE_ASSETS[4],
    width: 126,
    height: 152,
    orbitRx: 495,
    orbitRy: 274,
    startAngleDeg: 194,
    orbitSpeedRadPerSec: 0.084,
    baseRotateDeg: -9,
    swayAmpDeg: 11,
    swayPeriodSec: 5.7,
    radialWaveAmp: 26,
    radialWavePeriodSec: 6.8,
    tilt3dAmpDeg: 15,
    phaseRad: 3.6,
    opacity: 0.64,
    photoFilter: 'blur(13px) grayscale(0.85) sepia(0.6) hue-rotate(15deg) contrast(1.6) brightness(0.58)',
    photoTransform: 'scale(2.15) rotate(32deg) translate(-6%, 8%)',
    tintCss: 'linear-gradient(140deg, rgba(94, 68, 32, 0.52), rgba(10, 12, 16, 0.48))',
  },
  {
    id: 'polaroid-06',
    layer: 'back',
    src: HEADER_CUTSCENE_ASSETS[5],
    width: 92,
    height: 110,
    orbitRx: 288,
    orbitRy: 184,
    startAngleDeg: 232,
    orbitSpeedRadPerSec: 0.132,
    baseRotateDeg: 26,
    swayAmpDeg: 17,
    swayPeriodSec: 4.5,
    radialWaveAmp: 21,
    radialWavePeriodSec: 5.6,
    tilt3dAmpDeg: 24,
    phaseRad: 4.3,
    opacity: 0.56,
    photoFilter: 'blur(11px) grayscale(0.8) sepia(0.5) hue-rotate(140deg) contrast(1.72) brightness(0.64)',
    photoTransform: 'scale(1.95) rotate(-28deg) translate(8%, -6%)',
    tintCss: 'linear-gradient(160deg, rgba(22, 74, 80, 0.56), rgba(9, 13, 18, 0.44))',
  },
  {
    id: 'polaroid-07',
    layer: 'back',
    src: HEADER_CUTSCENE_ASSETS[6],
    width: 114,
    height: 138,
    orbitRx: 382,
    orbitRy: 224,
    startAngleDeg: 278,
    orbitSpeedRadPerSec: 0.106,
    baseRotateDeg: -18,
    swayAmpDeg: 13,
    swayPeriodSec: 5.2,
    radialWaveAmp: 25,
    radialWavePeriodSec: 6.3,
    tilt3dAmpDeg: 18,
    phaseRad: 5.1,
    opacity: 0.66,
    photoFilter: 'blur(12px) grayscale(0.76) sepia(0.7) hue-rotate(220deg) contrast(1.58) brightness(0.62)',
    photoTransform: 'scale(2.0) rotate(19deg) translate(-10%, 10%)',
    tintCss: 'linear-gradient(145deg, rgba(44, 42, 76, 0.55), rgba(11, 13, 19, 0.45))',
  },
  {
    id: 'polaroid-08',
    layer: 'back',
    src: HEADER_CUTSCENE_ASSETS[7],
    width: 102,
    height: 122,
    orbitRx: 236,
    orbitRy: 152,
    startAngleDeg: 322,
    orbitSpeedRadPerSec: 0.152,
    baseRotateDeg: 14,
    swayAmpDeg: 15,
    swayPeriodSec: 4.9,
    radialWaveAmp: 18,
    radialWavePeriodSec: 5.7,
    tilt3dAmpDeg: 21,
    phaseRad: 5.8,
    opacity: 0.6,
    photoFilter: 'blur(11px) grayscale(0.84) sepia(0.58) hue-rotate(-10deg) contrast(1.64) brightness(0.65)',
    photoTransform: 'scale(2.1) rotate(-24deg) translate(12%, 4%)',
    tintCss: 'linear-gradient(150deg, rgba(82, 58, 30, 0.52), rgba(12, 14, 18, 0.44))',
  },
  {
    id: 'polaroid-09',
    layer: 'back',
    src: HEADER_CUTSCENE_ASSETS[8],
    width: 122,
    height: 146,
    orbitRx: 525,
    orbitRy: 286,
    startAngleDeg: 350,
    orbitSpeedRadPerSec: 0.088,
    baseRotateDeg: -24,
    swayAmpDeg: 12,
    swayPeriodSec: 6.4,
    radialWaveAmp: 27,
    radialWavePeriodSec: 7.1,
    tilt3dAmpDeg: 16,
    phaseRad: 0.85,
    opacity: 0.58,
    photoFilter: 'blur(13px) grayscale(0.78) sepia(0.48) hue-rotate(175deg) contrast(1.62) brightness(0.6)',
    photoTransform: 'scale(1.92) rotate(24deg) translate(-8%, -10%)',
    tintCss: 'linear-gradient(135deg, rgba(24, 58, 72, 0.56), rgba(9, 12, 16, 0.46))',
  },
  /* Три карточки переднего плана, проплывающие ближе к зрителю по краю вихря */
  {
    id: 'polaroid-10',
    layer: 'front',
    src: HEADER_CUTSCENE_ASSETS[0],
    width: 142,
    height: 170,
    orbitRx: 560,
    orbitRy: 296,
    startAngleDeg: 42,
    orbitSpeedRadPerSec: 0.112,
    baseRotateDeg: 16,
    swayAmpDeg: 14,
    swayPeriodSec: 5.5,
    radialWaveAmp: 30,
    radialWavePeriodSec: 6.6,
    tilt3dAmpDeg: 19,
    phaseRad: 1.75,
    opacity: 0.84,
    photoFilter: 'blur(12px) grayscale(0.8) sepia(0.62) hue-rotate(165deg) contrast(1.68) brightness(0.62)',
    photoTransform: 'scale(2.05) rotate(-18deg) translate(9%, -9%)',
    tintCss: 'linear-gradient(155deg, rgba(22, 66, 76, 0.58), rgba(10, 14, 20, 0.46))',
  },
  {
    id: 'polaroid-11',
    layer: 'front',
    src: HEADER_CUTSCENE_ASSETS[4],
    width: 136,
    height: 164,
    orbitRx: 540,
    orbitRy: 288,
    startAngleDeg: 162,
    orbitSpeedRadPerSec: 0.104,
    baseRotateDeg: -21,
    swayAmpDeg: 13,
    swayPeriodSec: 6.0,
    radialWaveAmp: 26,
    radialWavePeriodSec: 7.2,
    tilt3dAmpDeg: 17,
    phaseRad: 3.15,
    opacity: 0.82,
    photoFilter: 'blur(13px) grayscale(0.86) sepia(0.66) hue-rotate(-18deg) contrast(1.6) brightness(0.58)',
    photoTransform: 'scale(2.15) rotate(26deg) translate(-11%, 7%)',
    tintCss: 'linear-gradient(145deg, rgba(86, 58, 28, 0.56), rgba(12, 11, 14, 0.46))',
  },
  {
    id: 'polaroid-12',
    layer: 'front',
    src: HEADER_CUTSCENE_ASSETS[6],
    width: 130,
    height: 156,
    orbitRx: 552,
    orbitRy: 292,
    startAngleDeg: 296,
    orbitSpeedRadPerSec: 0.108,
    baseRotateDeg: 12,
    swayAmpDeg: 15,
    swayPeriodSec: 5.1,
    radialWaveAmp: 28,
    radialWavePeriodSec: 6.4,
    tilt3dAmpDeg: 20,
    phaseRad: 4.95,
    opacity: 0.8,
    photoFilter: 'blur(12px) grayscale(0.78) sepia(0.52) hue-rotate(235deg) contrast(1.65) brightness(0.62)',
    photoTransform: 'scale(2.0) rotate(-31deg) translate(7%, 9%)',
    tintCss: 'linear-gradient(140deg, rgba(54, 38, 74, 0.58), rgba(10, 12, 18, 0.46))',
  },
];

/**
 * Три спрайтовых слоя шапки для процедурной анимации:
 * - ancestor-secondary + ancestor-main: два слоя одного персонажа (Предка Вязеля — например, плащ/шляпа и фигура),
 *   двигающиеся со сдвигом фазы для живого эффекта невесомости и вторичной инерции;
 * - vyazel-main: фигура Вязеля справа, тянущаяся навстречу через вихрь времени.
 */
export const HEADER_SPRITE_LAYERS: HeaderSpriteLayerConfig[] = [
  {
    id: 'ancestor-secondary',
    characterId: 'ancestor',
    label: 'Предок Вязеля — вторичный слой (плащ)',
    src: '/assets/header/ancestor-cloak.png',
    leftPercent: 1.0,
    topPercent: 7.5,
    widthPercent: 55.82,
    heightPercent: 86.0,
    zIndex: 1,
    pivot: { xPercent: 37, yPercent: 48 },
    motion: {
      floatAmpX: 6,
      floatAmpY: 14,
      floatPeriodSec: 4.7,
      swayDeg: 1.5,
      swayPeriodSec: 4.7,
      breathAmp: 0.01,
      phaseRad: -0.55,
      parallaxStrength: 10,
    },
    controlPoints: [
      { id: 'ancestor-cloak-collar', xPercent: 22, yPercent: 31, weight: 1.0 },
      { id: 'ancestor-cloak-edge', xPercent: 74, yPercent: 43, weight: 0.85 },
    ],
  },
  {
    id: 'ancestor-main',
    characterId: 'ancestor',
    label: 'Предок Вязеля (Лин Сюань) — основной спрайт и парящая шляпа',
    src: '/assets/header/ancestor-body.png',
    leftPercent: 1.0,
    topPercent: 7.5,
    widthPercent: 55.82,
    heightPercent: 86.0,
    zIndex: 2,
    pivot: { xPercent: 37, yPercent: 48 },
    motion: {
      floatAmpX: 6,
      floatAmpY: 14,
      floatPeriodSec: 4.7,
      swayDeg: 1.5,
      swayPeriodSec: 4.7,
      breathAmp: 0.01,
      phaseRad: 0,
      parallaxStrength: 14,
    },
    controlPoints: [
      { id: 'ancestor-hat', xPercent: 26, yPercent: 11, weight: 1.0 },
      { id: 'ancestor-head', xPercent: 31, yPercent: 18, weight: 0.8 },
      { id: 'ancestor-hand', xPercent: 71, yPercent: 31, weight: 0.85 },
      { id: 'ancestor-feet', xPercent: 92, yPercent: 93, weight: 0.65 },
    ],
  },
  {
    id: 'vyazel-main',
    characterId: 'vyazel',
    label: 'Лин Вэй (Вязель) — основной спрайт',
    src: '/assets/header/vyazel-body.png',
    leftPercent: 56.5,
    topPercent: 3.0,
    widthPercent: 31.0,
    heightPercent: 91.0,
    zIndex: 3,
    pivot: { xPercent: 56, yPercent: 42 },
    motion: {
      floatAmpX: 5,
      floatAmpY: 13,
      floatPeriodSec: 4.0,
      swayDeg: 1.4,
      swayPeriodSec: 4.0,
      breathAmp: 0.01,
      phaseRad: 2.1,
      parallaxStrength: 17,
    },
    controlPoints: [
      { id: 'vyazel-head', xPercent: 58, yPercent: 11, weight: 0.65 },
      { id: 'vyazel-reach-hand', xPercent: 4, yPercent: 25, weight: 1.0 },
      { id: 'vyazel-feet', xPercent: 16, yPercent: 96, weight: 1.0 },
    ],
  },
];
