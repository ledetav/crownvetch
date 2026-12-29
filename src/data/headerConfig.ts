/**
 * Конфигурация анимированной сборной шапки блога crownvetch:
 * - реестр ультралёгких предразмытых WebP-миниатюр катсцен для полароид-карточек вихря (~6 КБ суммарно);
 * - параметры орбитального движения и искривления «как фотолистья» для 11 полароидов в двух планах глубины
 *   с разнесёнными орбитальными дорожками (в дополнение к жёсткому солверу анти-наложения);
 * - конфигурация 3 реальных оптимизированных WebP-спрайтов (плащ Предка, Предок, увеличенный Лин Вэй)
 *   с точками привязки (pivot / controlPoints) и параметрами вторичной инерции из BoneMesh-экспортов.
 */

/** Слой глубины полароид-карточки относительно спрайтов персонажей */
export type HeaderPolaroidLayer = 'back' | 'front';

/** Конфигурация одной парящей изогнутой полароид-карточки в вихре шапки */
export interface HeaderPolaroidCardConfig {
  /** Уникальный идентификатор карточки */
  id: string;
  /** Слой относительно спрайтов: 'back' (за персонажами, поверх часов) или 'front' (передний край вихря) */
  layer: HeaderPolaroidLayer;
  /** Путь к лёгкой предразмытой миниатюре в public/assets/header/polaroids/ */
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
  /** Начальный цвет вуали химпроявки поверх снимка */
  tintColorStart: string;
  /** Конечный цвет вуали химпроявки поверх снимка */
  tintColorEnd: string;
}

/** Точка привязки (сустав, край ткани или контрольный пин) для процедурной анимации */
export interface HeaderRigControlPoint {
  /** Идентификатор точки (например, 'ancestor-hand', 'vyazel-reach-hand') */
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
  /** К какому персонажу принадлежит слой (два слоя относятся к Предку: плащ и основная фигура) */
  characterId: HeaderCharacterId;
  /** Читаемое название слоя для доступности и отладки */
  label: string;
  /** Путь к оптимизированному WebP-спрайту в public/assets/header/ */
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
  /** Включает процедурную подсветку холодным светом от центра вихря (как на спрайте Предка) */
  proceduralLighting: 'vyazel-center-rim' | 'ancestor-shadow-only';
  /** Параметры процедурной невесомой анимации (парение, покачивание, дыхание, фазовое запаздывание) */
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
  /** Контрольные точки анимации (синхронизированы с BoneMesh-экспортами) */
  controlPoints: HeaderRigControlPoint[];
}

/** Оптимизированные предразмытые WebP-миниатюры катсцен для полароидов (~6 КБ на все 9 кадров) */
export const HEADER_POLAROID_THUMBNAILS = [
  '/assets/header/polaroids/photo-01.webp',
  '/assets/header/polaroids/photo-02.webp',
  '/assets/header/polaroids/photo-03.webp',
  '/assets/header/polaroids/photo-04.webp',
  '/assets/header/polaroids/photo-05.webp',
  '/assets/header/polaroids/photo-06.webp',
  '/assets/header/polaroids/photo-07.webp',
  '/assets/header/polaroids/photo-08.webp',
  '/assets/header/polaroids/photo-09.webp',
] as const;

/**
 * 11 полароид-карточек в двух гармоничных непересекающихся кольцах вокруг часов:
 * - Внутреннее кольцо (4 карточки, back, rx ~210..230, одинаковая угловая скорость 0.115 рад/с, шаг ~90°);
 * - Среднее кольцо (4 карточки, back, rx ~365..395, угловая скорость 0.092 рад/с, шаг ~90°);
 * - Внешний передний пояс (3 карточки, front, rx ~520..545, угловая скорость 0.076 рад/с, шаг ~120°).
 * В сочетании с покадровым солвером расталкивания карточки никогда не накладываются друг на друга.
 */
export const HEADER_POLAROID_CARDS: HeaderPolaroidCardConfig[] = [
  /* Внутреннее кольцо (задний план, шаг ~90°) */
  {
    id: 'polaroid-01',
    layer: 'back',
    src: HEADER_POLAROID_THUMBNAILS[0],
    width: 96,
    height: 116,
    orbitRx: 215,
    orbitRy: 142,
    startAngleDeg: 14,
    orbitSpeedRadPerSec: 0.115,
    baseRotateDeg: -14,
    swayAmpDeg: 11,
    swayPeriodSec: 4.8,
    radialWaveAmp: 12,
    radialWavePeriodSec: 5.9,
    tilt3dAmpDeg: 16,
    phaseRad: 0.2,
    opacity: 0.68,
    tintColorStart: 'rgba(24, 66, 80, 0.58)',
    tintColorEnd: 'rgba(9, 14, 20, 0.48)',
  },
  {
    id: 'polaroid-02',
    layer: 'back',
    src: HEADER_POLAROID_THUMBNAILS[3],
    width: 92,
    height: 110,
    orbitRx: 222,
    orbitRy: 146,
    startAngleDeg: 104,
    orbitSpeedRadPerSec: 0.115,
    baseRotateDeg: 16,
    swayAmpDeg: 13,
    swayPeriodSec: 4.4,
    radialWaveAmp: 12,
    radialWavePeriodSec: 5.3,
    tilt3dAmpDeg: 18,
    phaseRad: 1.9,
    opacity: 0.64,
    tintColorStart: 'rgba(66, 40, 82, 0.56)',
    tintColorEnd: 'rgba(13, 10, 18, 0.48)',
  },
  {
    id: 'polaroid-03',
    layer: 'back',
    src: HEADER_POLAROID_THUMBNAILS[5],
    width: 90,
    height: 108,
    orbitRx: 212,
    orbitRy: 138,
    startAngleDeg: 194,
    orbitSpeedRadPerSec: 0.115,
    baseRotateDeg: 22,
    swayAmpDeg: 14,
    swayPeriodSec: 4.6,
    radialWaveAmp: 11,
    radialWavePeriodSec: 5.6,
    tilt3dAmpDeg: 19,
    phaseRad: 3.4,
    opacity: 0.6,
    tintColorStart: 'rgba(22, 74, 82, 0.58)',
    tintColorEnd: 'rgba(8, 13, 18, 0.48)',
  },
  {
    id: 'polaroid-04',
    layer: 'back',
    src: HEADER_POLAROID_THUMBNAILS[7],
    width: 94,
    height: 112,
    orbitRx: 224,
    orbitRy: 148,
    startAngleDeg: 284,
    orbitSpeedRadPerSec: 0.115,
    baseRotateDeg: -19,
    swayAmpDeg: 12,
    swayPeriodSec: 5.0,
    radialWaveAmp: 12,
    radialWavePeriodSec: 5.8,
    tilt3dAmpDeg: 17,
    phaseRad: 5.1,
    opacity: 0.65,
    tintColorStart: 'rgba(88, 60, 32, 0.55)',
    tintColorEnd: 'rgba(12, 14, 18, 0.48)',
  },

  /* Среднее кольцо (задний план, шаг ~90°, сдвиг 45° относительно внутреннего) */
  {
    id: 'polaroid-05',
    layer: 'back',
    src: HEADER_POLAROID_THUMBNAILS[1],
    width: 110,
    height: 132,
    orbitRx: 378,
    orbitRy: 228,
    startAngleDeg: 52,
    orbitSpeedRadPerSec: 0.09,
    baseRotateDeg: 18,
    swayAmpDeg: 12,
    swayPeriodSec: 5.5,
    radialWaveAmp: 14,
    radialWavePeriodSec: 6.7,
    tilt3dAmpDeg: 16,
    phaseRad: 1.1,
    opacity: 0.66,
    tintColorStart: 'rgba(92, 62, 30, 0.56)',
    tintColorEnd: 'rgba(14, 10, 8, 0.48)',
  },
  {
    id: 'polaroid-06',
    layer: 'back',
    src: HEADER_POLAROID_THUMBNAILS[2],
    width: 116,
    height: 138,
    orbitRx: 392,
    orbitRy: 236,
    startAngleDeg: 142,
    orbitSpeedRadPerSec: 0.09,
    baseRotateDeg: -21,
    swayAmpDeg: 13,
    swayPeriodSec: 6.0,
    radialWaveAmp: 14,
    radialWavePeriodSec: 7.2,
    tilt3dAmpDeg: 15,
    phaseRad: 2.3,
    opacity: 0.72,
    tintColorStart: 'rgba(28, 42, 74, 0.60)',
    tintColorEnd: 'rgba(10, 14, 22, 0.50)',
  },
  {
    id: 'polaroid-07',
    layer: 'back',
    src: HEADER_POLAROID_THUMBNAILS[6],
    width: 108,
    height: 130,
    orbitRx: 374,
    orbitRy: 224,
    startAngleDeg: 232,
    orbitSpeedRadPerSec: 0.09,
    baseRotateDeg: -16,
    swayAmpDeg: 12,
    swayPeriodSec: 5.2,
    radialWaveAmp: 14,
    radialWavePeriodSec: 6.3,
    tilt3dAmpDeg: 17,
    phaseRad: 4.1,
    opacity: 0.68,
    tintColorStart: 'rgba(46, 44, 80, 0.58)',
    tintColorEnd: 'rgba(10, 12, 19, 0.48)',
  },
  {
    id: 'polaroid-08',
    layer: 'back',
    src: HEADER_POLAROID_THUMBNAILS[8],
    width: 112,
    height: 134,
    orbitRx: 386,
    orbitRy: 232,
    startAngleDeg: 322,
    orbitSpeedRadPerSec: 0.09,
    baseRotateDeg: 13,
    swayAmpDeg: 11,
    swayPeriodSec: 5.8,
    radialWaveAmp: 14,
    radialWavePeriodSec: 6.9,
    tilt3dAmpDeg: 15,
    phaseRad: 5.6,
    opacity: 0.64,
    tintColorStart: 'rgba(24, 62, 76, 0.58)',
    tintColorEnd: 'rgba(9, 12, 16, 0.48)',
  },

  /* Внешний передний пояс (перед спрайтами по краю вихря, шаг ~120°) */
  {
    id: 'polaroid-09',
    layer: 'front',
    src: HEADER_POLAROID_THUMBNAILS[0],
    width: 126,
    height: 152,
    orbitRx: 545,
    orbitRy: 282,
    startAngleDeg: 32,
    orbitSpeedRadPerSec: 0.074,
    baseRotateDeg: 15,
    swayAmpDeg: 12,
    swayPeriodSec: 5.6,
    radialWaveAmp: 14,
    radialWavePeriodSec: 6.6,
    tilt3dAmpDeg: 16,
    phaseRad: 1.75,
    opacity: 0.84,
    tintColorStart: 'rgba(22, 68, 78, 0.58)',
    tintColorEnd: 'rgba(10, 14, 20, 0.50)',
  },
  {
    id: 'polaroid-10',
    layer: 'front',
    src: HEADER_POLAROID_THUMBNAILS[4],
    width: 122,
    height: 146,
    orbitRx: 536,
    orbitRy: 276,
    startAngleDeg: 152,
    orbitSpeedRadPerSec: 0.074,
    baseRotateDeg: -19,
    swayAmpDeg: 12,
    swayPeriodSec: 6.1,
    radialWaveAmp: 14,
    radialWavePeriodSec: 7.1,
    tilt3dAmpDeg: 15,
    phaseRad: 3.25,
    opacity: 0.82,
    tintColorStart: 'rgba(90, 62, 30, 0.58)',
    tintColorEnd: 'rgba(12, 11, 14, 0.50)',
  },
  {
    id: 'polaroid-11',
    layer: 'front',
    src: HEADER_POLAROID_THUMBNAILS[6],
    width: 120,
    height: 144,
    orbitRx: 542,
    orbitRy: 280,
    startAngleDeg: 272,
    orbitSpeedRadPerSec: 0.074,
    baseRotateDeg: 11,
    swayAmpDeg: 13,
    swayPeriodSec: 5.3,
    radialWaveAmp: 14,
    radialWavePeriodSec: 6.4,
    tilt3dAmpDeg: 17,
    phaseRad: 4.95,
    opacity: 0.8,
    tintColorStart: 'rgba(54, 38, 78, 0.58)',
    tintColorEnd: 'rgba(10, 12, 18, 0.50)',
  },
];

/**
 * Три реальных спрайтовых слоя шапки с процедурной невесомой анимацией:
 * - ancestor-secondary + ancestor-main (3000×2600 -> WebP): совпадают 1:1 по координатной сетке,
 *   причём плащ позади двигается с естественным запаздыванием (cloakLag = 0.55 рад из экспорта Предка);
 * - vyazel-main (2119×3500 -> WebP): увеличен до гармоничного баланса с Предком и получает
 *   процедурный холодный контурный свет и свечение вытянутой руки от центрального вихря.
 */
export const HEADER_SPRITE_LAYERS: HeaderSpriteLayerConfig[] = [
  {
    id: 'ancestor-secondary',
    characterId: 'ancestor',
    label: 'Предок Вязеля — плащ в невесомости',
    src: '/assets/header/ancestor-cloak.webp',
    leftPercent: 0.5,
    topPercent: 10.5,
    widthPercent: 52.5,
    heightPercent: 81,
    zIndex: 1,
    pivot: { xPercent: 37, yPercent: 48 },
    proceduralLighting: 'ancestor-shadow-only',
    motion: {
      floatAmpX: 6.5,
      floatAmpY: 14.5,
      floatPeriodSec: 4.7,
      swayDeg: 2.3,
      swayPeriodSec: 5.2,
      breathAmp: 0.014,
      phaseRad: -0.55,
      parallaxStrength: 10,
    },
    controlPoints: [
      { id: 'ancestor-collar', xPercent: 22, yPercent: 31, weight: 0.4 },
      { id: 'ancestor-cloak-edge', xPercent: 74, yPercent: 43, weight: 1.0 },
    ],
  },
  {
    id: 'ancestor-main',
    characterId: 'ancestor',
    label: 'Предок Вязеля — основной спрайт',
    src: '/assets/header/ancestor-main.webp',
    leftPercent: 0.5,
    topPercent: 10.5,
    widthPercent: 52.5,
    heightPercent: 81,
    zIndex: 2,
    pivot: { xPercent: 37, yPercent: 48 },
    proceduralLighting: 'ancestor-shadow-only',
    motion: {
      floatAmpX: 5.5,
      floatAmpY: 13.5,
      floatPeriodSec: 4.7,
      swayDeg: 1.5,
      swayPeriodSec: 4.7,
      breathAmp: 0.008,
      phaseRad: 0,
      parallaxStrength: 14,
    },
    controlPoints: [
      { id: 'ancestor-hat', xPercent: 27, yPercent: 14, weight: 0.9 },
      { id: 'ancestor-head', xPercent: 31, yPercent: 24, weight: 0.55 },
      { id: 'ancestor-hand', xPercent: 71, yPercent: 31, weight: 0.95 },
      { id: 'ancestor-feet', xPercent: 92, yPercent: 93, weight: 0.7 },
    ],
  },
  {
    id: 'vyazel-main',
    characterId: 'vyazel',
    label: 'Лин Вэй (Вязель) — основной спрайт',
    src: '/assets/header/vyazel-main.webp',
    /* Увеличенный масштаб (34.1% × 100%, точное соотношение сторон 0.606) — визуально равен Предку без обрезки ботинка при парении */
    leftPercent: 58.2,
    topPercent: -2.5,
    widthPercent: 34.1,
    heightPercent: 100,
    zIndex: 3,
    pivot: { xPercent: 56, yPercent: 42 },
    proceduralLighting: 'vyazel-center-rim',
    motion: {
      floatAmpX: 5.2,
      floatAmpY: 13,
      floatPeriodSec: 4.4,
      swayDeg: 1.5,
      swayPeriodSec: 4.4,
      breathAmp: 0.009,
      phaseRad: 2.2,
      parallaxStrength: 16,
    },
    controlPoints: [
      { id: 'vyazel-head', xPercent: 58, yPercent: 17, weight: 0.55 },
      { id: 'vyazel-reach-hand', xPercent: 5, yPercent: 24, weight: 0.95 },
      { id: 'vyazel-feet', xPercent: 18, yPercent: 95, weight: 0.7 },
    ],
  },
];
