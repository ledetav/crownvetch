/**
 * Точные скелетные конфигурации (кости, барьеры весов, группы масштабирования, волна плаща
 * и отсечение парящей шляпы) для трёх спрайтовых слоёв сборной шапки crownvetch.
 * Данные перенесены из авторских экспортов BoneMesh Studio:
 * - ancestor-export_cfd505d1.html (Предок Вязеля: 17 костей + парящая шляпа; плащ: 8 костей + волна ткани);
 * - bonemesh-export_c7d13b2e.html (Лин Вэй: 17 костей + 3 барьера для рук, хвоста, рубашки и ног).
 */

/** Режим деформации отдельной кости скелета */
export type BoneSkinMode = 'anchor' | 'rigid' | 'soft';

/** Описание одной кости 2D-скелета в нормализованных координатах исходного спрайта [0..1] */
export interface BoneDefinition {
  /** Уникальный идентификатор кости */
  id: string;
  /** Читаемое название кости на русском */
  name: string;
  /** Группа управления амплитудой движения */
  group: string;
  /** Идентификатор родительской кости (или null для корня иерархии) */
  parentId: string | null;
  /** Нормализованная координата X начала кости (сустава) */
  x0: number;
  /** Нормализованная координата Y начала кости (сустава) */
  y0: number;
  /** Нормализованная координата X конца кости */
  x1: number;
  /** Нормализованная координата Y конца кости */
  y1: number;
  /** Тип кости: якорь, жёсткий сегмент или мягкий элемент */
  mode: BoneSkinMode;
  /** Радиус влияния кости на вершины сетки (в долях размера спрайта) */
  radius: number;
  /** Жёсткость затухания весов скиннинга */
  rigidity: number;
  /** Амплитуда углового покачивания кости (в градусах) */
  angleAmp: number;
  /** Множитель скорости колебания кости */
  speed: number;
  /** Начальный сдвиг фазы колебания (радианы) */
  phase: number;
}

/** Отрезок-барьер, запрещающий перетекание весов костей между соседними частями силуэта */
export interface BoneBarrier {
  /** Уникальный идентификатор барьера */
  id: string;
  /** Нормализованная координата X начала барьера */
  x0: number;
  /** Нормализованная координата Y начала барьера */
  y0: number;
  /** Нормализованная координата X конца барьера */
  x1: number;
  /** Нормализованная координата Y конца барьера */
  y1: number;
}

/** Параметры бегущей волны ткани для плаща Предка */
export interface ClothWaveConfig {
  /** Включена ли дополнительная волна полотна ткани */
  enabled: boolean;
  /** Основная амплитуда волны в долях ширины спрайта */
  amp: number;
  /** Скорость бегущей волны ткани */
  speed: number;
  /** Пространственная частота складок ткани */
  freq: number;
  /** Высокочастотная мелкая дрожь краёв ткани */
  flutter: number;
  /** Нормализованная X-точка крепления воротника (нулевая амплитуда) */
  pinX: number;
  /** Нормализованная Y-точка крепления воротника (нулевая амплитуда) */
  pinY: number;
}

/** Параметры отдельной левитирующей шляпы Предка */
export interface HatCutConfig {
  /** Включено ли отделение острова шляпы */
  enabled: boolean;
  /** Координаты отсекающей прямой (ax, ay) -> (bx, by) в пространстве [0..1] */
  ax: number;
  ay: number;
  bx: number;
  by: number;
  /** Максимальный X зоны шляпы, чтобы отсечение не задевало правую часть спрайта */
  maxX: number;
  /** Вертикальная амплитуда левитации шляпы (в базовых пикселях на высоте 760px) */
  bobY: number;
  /** Амплитуда покачивания шляпы (градусы) */
  tiltDeg: number;
  /** Скорость левитации шляпы */
  speed: number;
  /** Начальная фаза левитации шляпы (радианы) */
  phase: number;
}

/** Полная конфигурация 2D костно-сеточного рига одного слоя шапки */
export interface BoneMeshRigConfig {
  /** Идентификатор спрайтового слоя шапки */
  layerId: 'ancestor-secondary' | 'ancestor-main' | 'vyazel-main';
  /** Общий множитель скорости скелетной анимации */
  globalSpeed: number;
  /** Плотность сетки триангуляции по ширине (оптимизирована для 60 FPS в WebGL) */
  meshDensity: number;
  /** Множители амплитуды по именованным группам костей */
  groupScales: Record<string, number>;
  /** Иерархия костей скелета */
  bones: BoneDefinition[];
  /** Барьеры изоляции весов между конечностями и хвостом */
  barriers: BoneBarrier[];
  /** Опциональная волна ткани для плаща */
  cloth?: ClothWaveConfig;
  /** Опциональная левитация отделённой шляпы */
  hatCut?: HatCutConfig;
}

/** Скелетная конфигурация плаща Предка Вязеля (8 мягких костей + волна полотна) */
export const ANCESTOR_CLOAK_RIG: BoneMeshRigConfig = {
  layerId: 'ancestor-secondary',
  globalSpeed: 0.9,
  meshDensity: 30,
  groupScales: {
    cape: 1.0,
  },
  cloth: {
    enabled: true,
    amp: 0.025,
    speed: 1.15,
    freq: 9,
    flutter: 0.011,
    pinX: 0.22,
    pinY: 0.32,
  },
  barriers: [{ id: 'cb_fold', x0: 0.2, y0: 0.44, x1: 0.16, y1: 0.74 }],
  bones: [
    {
      id: 'c_collar',
      name: 'Воротник (корень)',
      group: 'cape',
      parentId: null,
      x0: 0.22,
      y0: 0.31,
      x1: 0.24,
      y1: 0.37,
      mode: 'anchor',
      radius: 0.11,
      rigidity: 12,
      angleAmp: 0,
      speed: 1,
      phase: 0,
    },
    {
      id: 'c_left_top',
      name: 'Передняя пола (верх)',
      group: 'cape',
      parentId: 'c_collar',
      x0: 0.19,
      y0: 0.39,
      x1: 0.14,
      y1: 0.6,
      mode: 'soft',
      radius: 0.095,
      rigidity: 5.5,
      angleAmp: 3.2,
      speed: 1,
      phase: 0.4,
    },
    {
      id: 'c_left_tip',
      name: 'Передняя пола (низ)',
      group: 'cape',
      parentId: 'c_left_top',
      x0: 0.14,
      y0: 0.6,
      x1: 0.19,
      y1: 0.85,
      mode: 'soft',
      radius: 0.095,
      rigidity: 4.5,
      angleAmp: 5.2,
      speed: 1,
      phase: 1.2,
    },
    {
      id: 'c_main_1',
      name: 'Полотно (плечо)',
      group: 'cape',
      parentId: 'c_collar',
      x0: 0.26,
      y0: 0.37,
      x1: 0.42,
      y1: 0.39,
      mode: 'soft',
      radius: 0.14,
      rigidity: 5,
      angleAmp: 2.2,
      speed: 1,
      phase: 0.5,
    },
    {
      id: 'c_main_2',
      name: 'Полотно (середина)',
      group: 'cape',
      parentId: 'c_main_1',
      x0: 0.42,
      y0: 0.39,
      x1: 0.58,
      y1: 0.41,
      mode: 'soft',
      radius: 0.16,
      rigidity: 4.2,
      angleAmp: 3.5,
      speed: 1,
      phase: 1.2,
    },
    {
      id: 'c_main_3',
      name: 'Полотно (край)',
      group: 'cape',
      parentId: 'c_main_2',
      x0: 0.58,
      y0: 0.41,
      x1: 0.74,
      y1: 0.43,
      mode: 'soft',
      radius: 0.14,
      rigidity: 3.8,
      angleAmp: 4.8,
      speed: 1,
      phase: 2,
    },
    {
      id: 'c_low_1',
      name: 'Нижняя складка',
      group: 'cape',
      parentId: 'c_main_1',
      x0: 0.35,
      y0: 0.54,
      x1: 0.49,
      y1: 0.65,
      mode: 'soft',
      radius: 0.13,
      rigidity: 4.2,
      angleAmp: 4,
      speed: 1,
      phase: 1.6,
    },
    {
      id: 'c_low_2',
      name: 'Нижний край',
      group: 'cape',
      parentId: 'c_low_1',
      x0: 0.49,
      y0: 0.65,
      x1: 0.62,
      y1: 0.6,
      mode: 'soft',
      radius: 0.12,
      rigidity: 3.8,
      angleAmp: 5.2,
      speed: 1,
      phase: 2.4,
    },
  ],
};

/** Скелетная конфигурация основной фигуры Предка Вязеля (17 костей + парящая шляпа) */
export const ANCESTOR_MAIN_RIG: BoneMeshRigConfig = {
  layerId: 'ancestor-main',
  globalSpeed: 0.9,
  meshDensity: 34,
  groupScales: {
    torso: 1.0,
    head: 0.8,
    armFront: 0.85,
    armBack: 0.55,
    tail: 1.1,
    legFront: 0.65,
    legBack: 0.18,
  },
  hatCut: {
    enabled: true,
    ax: 0.175,
    ay: 0.215,
    bx: 0.362,
    by: 0.068,
    maxX: 0.365,
    bobY: 9,
    tiltDeg: 3.8,
    speed: 1.15,
    phase: 0.8,
  },
  barriers: [
    { id: 'ab_legs', x0: 0.62, y0: 0.68, x1: 0.78, y1: 0.77 },
    { id: 'ab_tail_hip', x0: 0.365, y0: 0.635, x1: 0.415, y1: 0.795 },
    { id: 'ab_tail_arm', x0: 0.295, y0: 0.65, x1: 0.32, y1: 0.805 },
  ],
  bones: [
    {
      id: 'torso',
      name: 'Торс (корень)',
      group: 'torso',
      parentId: null,
      x0: 0.37,
      y0: 0.56,
      x1: 0.37,
      y1: 0.37,
      mode: 'anchor',
      radius: 0.14,
      rigidity: 9,
      angleAmp: 0.8,
      speed: 1,
      phase: 0,
    },
    {
      id: 'head',
      name: 'Голова и уши',
      group: 'head',
      parentId: 'torso',
      x0: 0.35,
      y0: 0.33,
      x1: 0.31,
      y1: 0.18,
      mode: 'rigid',
      radius: 0.13,
      rigidity: 12,
      angleAmp: 2,
      speed: 1,
      phase: 0.35,
    },
    {
      id: 'ear_fur',
      name: 'Шерсть / воротник',
      group: 'head',
      parentId: 'head',
      x0: 0.34,
      y0: 0.3,
      x1: 0.27,
      y1: 0.24,
      mode: 'soft',
      radius: 0.065,
      rigidity: 6,
      angleAmp: 2.6,
      speed: 1,
      phase: 1,
    },
    {
      id: 'armBack_upper',
      name: 'Плечо (задняя рука)',
      group: 'armBack',
      parentId: 'torso',
      x0: 0.26,
      y0: 0.42,
      x1: 0.22,
      y1: 0.58,
      mode: 'rigid',
      radius: 0.072,
      rigidity: 10,
      angleAmp: 1.5,
      speed: 1,
      phase: 0.6,
    },
    {
      id: 'armBack_forearm',
      name: 'Предплечье (задн.)',
      group: 'armBack',
      parentId: 'armBack_upper',
      x0: 0.22,
      y0: 0.58,
      x1: 0.28,
      y1: 0.72,
      mode: 'rigid',
      radius: 0.065,
      rigidity: 11,
      angleAmp: 2.2,
      speed: 1,
      phase: 1.2,
    },
    {
      id: 'armBack_hand',
      name: 'Кисть (задн.)',
      group: 'armBack',
      parentId: 'armBack_forearm',
      x0: 0.28,
      y0: 0.72,
      x1: 0.24,
      y1: 0.8,
      mode: 'rigid',
      radius: 0.065,
      rigidity: 11,
      angleAmp: 2.8,
      speed: 1,
      phase: 1.8,
    },
    {
      id: 'armFront_upper',
      name: 'Плечо (поднятое)',
      group: 'armFront',
      parentId: 'torso',
      x0: 0.47,
      y0: 0.4,
      x1: 0.51,
      y1: 0.47,
      mode: 'rigid',
      radius: 0.07,
      rigidity: 10,
      angleAmp: 2,
      speed: 1,
      phase: 0.2,
    },
    {
      id: 'armFront_forearm',
      name: 'Предплечье (свет.)',
      group: 'armFront',
      parentId: 'armFront_upper',
      x0: 0.51,
      y0: 0.47,
      x1: 0.65,
      y1: 0.34,
      mode: 'rigid',
      radius: 0.068,
      rigidity: 11,
      angleAmp: 3,
      speed: 1,
      phase: 0.85,
    },
    {
      id: 'armFront_hand',
      name: 'Кисть (свет.)',
      group: 'armFront',
      parentId: 'armFront_forearm',
      x0: 0.65,
      y0: 0.34,
      x1: 0.71,
      y1: 0.31,
      mode: 'rigid',
      radius: 0.075,
      rigidity: 11,
      angleAmp: 3.8,
      speed: 1,
      phase: 1.5,
    },
    {
      id: 'tail_base',
      name: 'Хвост (основание)',
      group: 'tail',
      parentId: 'torso',
      x0: 0.35,
      y0: 0.64,
      x1: 0.36,
      y1: 0.72,
      mode: 'soft',
      radius: 0.065,
      rigidity: 5,
      angleAmp: 4,
      speed: 1,
      phase: 0.5,
    },
    {
      id: 'tail_tip',
      name: 'Хвост (кончик)',
      group: 'tail',
      parentId: 'tail_base',
      x0: 0.36,
      y0: 0.72,
      x1: 0.38,
      y1: 0.81,
      mode: 'soft',
      radius: 0.068,
      rigidity: 4.2,
      angleAmp: 6.5,
      speed: 1,
      phase: 1.6,
    },
    {
      id: 'legBack_thigh',
      name: 'Бедро (дальнее)',
      group: 'legBack',
      parentId: 'torso',
      x0: 0.43,
      y0: 0.56,
      x1: 0.64,
      y1: 0.49,
      mode: 'rigid',
      radius: 0.085,
      rigidity: 10,
      angleAmp: 1,
      speed: 1,
      phase: 1.1,
    },
    {
      id: 'legBack_shin',
      name: 'Голень (дальняя)',
      group: 'legBack',
      parentId: 'legBack_thigh',
      x0: 0.64,
      y0: 0.49,
      x1: 0.68,
      y1: 0.68,
      mode: 'rigid',
      radius: 0.072,
      rigidity: 11,
      angleAmp: 1.1,
      speed: 1,
      phase: 1.7,
    },
    {
      id: 'legBack_boot',
      name: 'Ботинок (дальний)',
      group: 'legBack',
      parentId: 'legBack_shin',
      x0: 0.68,
      y0: 0.68,
      x1: 0.74,
      y1: 0.79,
      mode: 'rigid',
      radius: 0.078,
      rigidity: 12,
      angleAmp: 0,
      speed: 1,
      phase: 2.1,
    },
    {
      id: 'legFront_thigh',
      name: 'Бедро (переднее)',
      group: 'legFront',
      parentId: 'torso',
      x0: 0.37,
      y0: 0.6,
      x1: 0.59,
      y1: 0.73,
      mode: 'rigid',
      radius: 0.088,
      rigidity: 9.5,
      angleAmp: 1.8,
      speed: 1,
      phase: 0.4,
    },
    {
      id: 'legFront_shin',
      name: 'Голень (передняя)',
      group: 'legFront',
      parentId: 'legFront_thigh',
      x0: 0.59,
      y0: 0.73,
      x1: 0.81,
      y1: 0.87,
      mode: 'rigid',
      radius: 0.075,
      rigidity: 10.5,
      angleAmp: 2.3,
      speed: 1,
      phase: 1,
    },
    {
      id: 'legFront_boot',
      name: 'Ботинок (передний)',
      group: 'legFront',
      parentId: 'legFront_shin',
      x0: 0.81,
      y0: 0.87,
      x1: 0.92,
      y1: 0.93,
      mode: 'rigid',
      radius: 0.08,
      rigidity: 12,
      angleAmp: 0,
      speed: 1,
      phase: 1.5,
    },
  ],
};

/** Скелетная конфигурация Лин Вэя / Вязеля (17 костей + 3 барьера для ботинок, бёдер и хвоста) */
export const VYAZEL_MAIN_RIG: BoneMeshRigConfig = {
  layerId: 'vyazel-main',
  globalSpeed: 1.0,
  meshDensity: 34,
  groupScales: {
    torso: 1.0,
    head: 0.65,
    fur: 0.65,
    armL: 1.0,
    armR: 1.0,
    shirt: 1.0,
    tail: 1.0,
    legFront: 1.0,
    legBack: 0.15,
  },
  barriers: [
    { id: 'bar_boot', x0: 0.27, y0: 0.61, x1: 0.27808, y1: 0.84463 },
    { id: 'bar_thigh', x0: 0.3, y0: 0.57, x1: 0.47, y1: 0.49 },
    { id: 'bar_tail', x0: 0.71, y0: 0.55, x1: 0.75956, y1: 0.56295 },
  ],
  bones: [
    {
      id: 'torso',
      name: 'Торс (корень)',
      group: 'torso',
      parentId: null,
      x0: 0.61,
      y0: 0.3,
      x1: 0.52,
      y1: 0.48,
      mode: 'anchor',
      radius: 0.13,
      rigidity: 9,
      angleAmp: 0,
      speed: 1,
      phase: 0,
    },
    {
      id: 'head',
      name: 'Голова',
      group: 'head',
      parentId: 'torso',
      x0: 0.64,
      y0: 0.23,
      x1: 0.58,
      y1: 0.11,
      mode: 'rigid',
      radius: 0.1,
      rigidity: 9,
      angleAmp: 1.4,
      speed: 1,
      phase: 0.3,
    },
    {
      id: 'fur_back',
      name: 'Шерсть и перо',
      group: 'fur',
      parentId: 'head',
      x0: 0.66579,
      y0: 0.14261,
      x1: 0.78842,
      y1: 0.15244,
      mode: 'soft',
      radius: 0.08,
      rigidity: 4.5,
      angleAmp: 4.5,
      speed: 2,
      phase: 0.9,
    },
    {
      id: 'armL_upper',
      name: 'Плечо (вытянутое)',
      group: 'armL',
      parentId: 'torso',
      x0: 0.48,
      y0: 0.27,
      x1: 0.32,
      y1: 0.27,
      mode: 'rigid',
      radius: 0.075,
      rigidity: 9,
      angleAmp: 2.5,
      speed: 1,
      phase: 0,
    },
    {
      id: 'armL_forearm',
      name: 'Предплечье',
      group: 'armL',
      parentId: 'armL_upper',
      x0: 0.32,
      y0: 0.27,
      x1: 0.16,
      y1: 0.24,
      mode: 'rigid',
      radius: 0.065,
      rigidity: 10,
      angleAmp: 3.2,
      speed: 1,
      phase: 0.75,
    },
    {
      id: 'armL_hand',
      name: 'Кисть',
      group: 'armL',
      parentId: 'armL_forearm',
      x0: 0.16,
      y0: 0.24,
      x1: 0.04,
      y1: 0.25,
      mode: 'rigid',
      radius: 0.06,
      rigidity: 11,
      angleAmp: 3.8,
      speed: 1,
      phase: 1.4,
    },
    {
      id: 'armR_upper',
      name: 'Плечо (согнутое)',
      group: 'armR',
      parentId: 'torso',
      x0: 0.76,
      y0: 0.29,
      x1: 0.91,
      y1: 0.4,
      mode: 'anchor',
      radius: 0.08,
      rigidity: 9,
      angleAmp: 0,
      speed: 1,
      phase: 0.4,
    },
    {
      id: 'armR_forearm',
      name: 'Предплечье (у груди)',
      group: 'armR',
      parentId: 'armR_upper',
      x0: 0.91,
      y0: 0.4,
      x1: 0.63,
      y1: 0.42,
      mode: 'rigid',
      radius: 0.07,
      rigidity: 9,
      angleAmp: 2.8,
      speed: 1,
      phase: 1.5,
    },
    {
      id: 'shirt_hem',
      name: 'Пола рубашки',
      group: 'shirt',
      parentId: 'torso',
      x0: 0.76,
      y0: 0.45,
      x1: 0.85334,
      y1: 0.52583,
      mode: 'soft',
      radius: 0.07,
      rigidity: 4.5,
      angleAmp: 4.5,
      speed: 2,
      phase: 1.2,
    },
    {
      id: 'tail_base',
      name: 'Хвост (основание)',
      group: 'tail',
      parentId: 'torso',
      x0: 0.64,
      y0: 0.55,
      x1: 0.71,
      y1: 0.62,
      mode: 'soft',
      radius: 0.06,
      rigidity: 4.5,
      angleAmp: 4,
      speed: 1,
      phase: 1.5,
    },
    {
      id: 'tail_tip',
      name: 'Хвост (кончик)',
      group: 'tail',
      parentId: 'tail_base',
      x0: 0.71,
      y0: 0.62,
      x1: 0.81,
      y1: 0.63,
      mode: 'soft',
      radius: 0.065,
      rigidity: 4,
      angleAmp: 6,
      speed: 1,
      phase: 2.2,
    },
    {
      id: 'legFront_thigh',
      name: 'Переднее бедро',
      group: 'legFront',
      parentId: 'torso',
      x0: 0.54,
      y0: 0.51,
      x1: 0.34,
      y1: 0.67,
      mode: 'rigid',
      radius: 0.085,
      rigidity: 9,
      angleAmp: 1.8,
      speed: 1,
      phase: 0.6,
    },
    {
      id: 'legFront_shin',
      name: 'Передняя голень',
      group: 'legFront',
      parentId: 'legFront_thigh',
      x0: 0.34,
      y0: 0.67,
      x1: 0.28169,
      y1: 0.82934,
      mode: 'rigid',
      radius: 0.075,
      rigidity: 10,
      angleAmp: 2.4,
      speed: 1,
      phase: 1.2,
    },
    {
      id: 'legFront_boot',
      name: 'Передний ботинок',
      group: 'legFront',
      parentId: 'legFront_shin',
      x0: 0.28169,
      y0: 0.82934,
      x1: 0.16,
      y1: 0.96,
      mode: 'rigid',
      radius: 0.075,
      rigidity: 12,
      angleAmp: 1.5,
      speed: 1,
      phase: 1.6,
    },
    {
      id: 'legBack_thigh',
      name: 'Дальнее бедро',
      group: 'legBack',
      parentId: 'torso',
      x0: 0.43,
      y0: 0.48,
      x1: 0.15,
      y1: 0.57,
      mode: 'rigid',
      radius: 0.08,
      rigidity: 9,
      angleAmp: 1,
      speed: 1,
      phase: 0.2,
    },
    {
      id: 'legBack_shin',
      name: 'Дальняя голень',
      group: 'legBack',
      parentId: 'legBack_thigh',
      x0: 0.15,
      y0: 0.57,
      x1: 0.25,
      y1: 0.69,
      mode: 'rigid',
      radius: 0.075,
      rigidity: 10,
      angleAmp: 1,
      speed: 1,
      phase: 0.7,
    },
    {
      id: 'legBack_boot',
      name: 'Дальний ботинок',
      group: 'legBack',
      parentId: 'legBack_shin',
      x0: 0.25,
      y0: 0.69,
      x1: 0.21,
      y1: 0.8,
      mode: 'rigid',
      radius: 0.08,
      rigidity: 12,
      angleAmp: 0,
      speed: 1,
      phase: 1,
    },
  ],
};

/** Словарь скелетных конфигураций по идентификатору слоя спрайта */
export const HEADER_BONE_RIGS: Record<
  'ancestor-secondary' | 'ancestor-main' | 'vyazel-main',
  BoneMeshRigConfig
> = {
  'ancestor-secondary': ANCESTOR_CLOAK_RIG,
  'ancestor-main': ANCESTOR_MAIN_RIG,
  'vyazel-main': VYAZEL_MAIN_RIG,
};
