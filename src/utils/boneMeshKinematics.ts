/**
 * Кинематический решатель 2D Bone-Mesh ригов персонажей шапки crownvetch.
 * Отвечает за:
 * 1) прямую иерархическую кинематику скелета (Forward Kinematics) в изотропном пространстве;
 * 2) Linear Blend Skinning (LBS) деформируемых вершин тела и плаща;
 * 3) наложение бегущей волны ткани и высокочастотного трепетания (cloth + flutter) на плащ Предка;
 * 4) вычисление траектории общего невесомого парения (floating + cloakLag) и отдельной шляпы (hatCut).
 */
import type {
  HeaderBoneConfig,
  HeaderBoneGroupScale,
  HeaderClothWaveConfig,
  HeaderFloatingMotionConfig,
  HeaderHatCutConfig,
} from '../types/headerBoneMesh';
import {
  MAX_BONES_PER_VERTEX,
  type SkinnedSpriteMesh,
} from './boneMeshGeometry';

/** Базовая циклическая частота дыхания/колебания костей скелета (период ~4 секунды, как в экспорте BoneMesh) */
const BASE_BONE_ANGULAR_SPEED = (Math.PI * 2) / 4;

/** Коэффициент перевода градусов в радианы */
const DEG_TO_RAD = Math.PI / 180;

/** Эталонная высота холста BoneMesh для масштабирования пиксельных амплитуд floating и hatCut */
const REFERENCE_STAGE_HEIGHT = 800;

/** Предрассчитанный топологический порядок и рабочие буферы мировых трансформаций скелета */
export interface BoneHierarchyRuntime {
  /** Исходный массив костей слоя */
  bones: HeaderBoneConfig[];
  /** Индекс родительской кости в массиве bones (-1 для корневых костей) */
  parentIndices: Int32Array;
  /** Порядок обхода костей от корней к дочерним узлам */
  evaluationOrder: Int32Array;
  /** Координаты начала костей в позе покоя в изотропном пространстве [x0, y0, ...] */
  restStarts: Float32Array;
  /** Мировые координаты начала костей на текущем кадре [wx0, wy0, ...] */
  worldStarts: Float32Array;
  /** Накопленный угол поворота каждой кости в радианах на текущем кадре */
  worldAngles: Float32Array;
  /** Косинусы накопленных мировых углов костей */
  worldCos: Float32Array;
  /** Синусы накопленных мировых углов костей */
  worldSin: Float32Array;
}

/** Итоговая 2D-трансформация парения всего слоя или отдельной шляпы в нормализованных долях холста */
export interface LayerFloatingPose {
  /** Смещение по горизонтали в долях ширины холста */
  offsetU: number;
  /** Смещение по вертикали в долях высоты холста */
  offsetV: number;
  /** Угол поворота вокруг опорной точки в радианах */
  rotationRad: number;
  /** Нормализованная координата X центра вращения (0..1) */
  pivotU: number;
  /** Нормализованная координата Y центра вращения (0..1) */
  pivotV: number;
}

/**
 * Создаёт предрассчитанную иерархию скелета с топологической сортировкой от корней к листьям.
 * @param bones Массив конфигураций костей слоя.
 * @param aspect Отношение ширины текстуры к высоте.
 * @returns Структура BoneHierarchyRuntime с готовыми типизированными буферами без аллокаций в цикле кадра.
 */
export function createBoneHierarchyRuntime(
  bones: HeaderBoneConfig[],
  aspect: number,
): BoneHierarchyRuntime {
  const count = bones.length;
  const idToIndex = new Map<string, number>();
  for (let i = 0; i < count; i += 1) {
    idToIndex.set(bones[i].id, i);
  }

  const parentIndices = new Int32Array(count).fill(-1);
  for (let i = 0; i < count; i += 1) {
    const pid = bones[i].parentId;
    if (pid && idToIndex.has(pid)) {
      parentIndices[i] = idToIndex.get(pid)!;
    }
  }

  // Топологический порядок обхода, гарантирующий расчёт родителя строго до всех его потомков
  const visited = new Uint8Array(count);
  const order: number[] = [];

  const visit = (idx: number) => {
    if (visited[idx]) {
      return;
    }
    visited[idx] = 1;
    const p = parentIndices[idx];
    if (p !== -1 && p !== idx) {
      visit(p);
    }
    order.push(idx);
  };

  for (let i = 0; i < count; i += 1) {
    visit(i);
  }

  const restStarts = new Float32Array(count * 2);
  for (let i = 0; i < count; i += 1) {
    restStarts[i * 2] = bones[i].x0 * aspect;
    restStarts[i * 2 + 1] = bones[i].y0;
  }

  return {
    bones,
    parentIndices,
    evaluationOrder: new Int32Array(order),
    restStarts,
    worldStarts: new Float32Array(count * 2),
    worldAngles: new Float32Array(count),
    worldCos: new Float32Array(count).fill(1),
    worldSin: new Float32Array(count).fill(0),
  };
}

/**
 * Плавная эрмитова интерполяция (smoothstep) в диапазоне [0..1].
 * @param edge0 Нижний порог.
 * @param edge1 Верхний порог.
 * @param x Входное значение.
 * @returns Сглаженное значение от 0 до 1.
 */
function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(1e-6, edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Вычисляет мировые трансформации костей и деформирует вершины сетки методом Linear Blend Skinning
 * с опциональным наложением бегущей волны ткани (cloth) и общего парения фигуры (floatingPose).
 * @param mesh Предрассчитанная сетка слоя.
 * @param hierarchy Предрассчитанная иерархия костей слоя.
 * @param timeSec Текущее время анимации в секундах.
 * @param globalSpeed Глобальный множитель скорости персонажа.
 * @param groupScales Карта множителей амплитуды групп костей.
 * @param lockBoots Флаг блокировки собственного сгибания костей обуви.
 * @param floatingPose Общая трансформация парения данного слоя.
 * @param clothConfig Опциональная конфигурация бегущей волны ткани (для плаща).
 */
export function evaluateDeformedMeshFrame(
  mesh: SkinnedSpriteMesh,
  hierarchy: BoneHierarchyRuntime,
  timeSec: number,
  globalSpeed: number,
  groupScales: Record<string, HeaderBoneGroupScale>,
  lockBoots: boolean,
  floatingPose: LayerFloatingPose,
  clothConfig?: HeaderClothWaveConfig,
): void {
  const {
    bones,
    parentIndices,
    evaluationOrder,
    restStarts,
    worldStarts,
    worldAngles,
    worldCos,
    worldSin,
  } = hierarchy;
  const boneCount = bones.length;
  const aspect = mesh.aspect;
  const invAspect = 1 / Math.max(1e-5, aspect);

  // 1. Прямая кинематика скелета в топологическом порядке
  for (let k = 0; k < boneCount; k += 1) {
    const i = evaluationOrder[k];
    const bone = bones[i];
    const p = parentIndices[i];

    let localAngleRad = 0;
    const isLockedBoot = lockBoots && bone.id.endsWith('_boot') && bone.angleAmp === 0;
    if (bone.enabled !== false && !isLockedBoot && bone.angleAmp !== 0) {
      const grp = groupScales[bone.group];
      const groupMultiplier = grp ? (grp.enabled ? grp.scale : 0) : 1;
      // Для опорных костей (anchor) уменьшаем собственное угловое отклонение до мягкого дыхания
      const modeFactor = bone.mode === 'anchor' ? 0.35 : 1;
      const omega = timeSec * globalSpeed * bone.speed * BASE_BONE_ANGULAR_SPEED + bone.phase;

      // Мягкие элементы (шерсть, хвост, ткань) получают лёгкую вторую гармонику для пластики в невесомости
      const wave =
        bone.mode === 'soft'
          ? Math.sin(omega) + 0.16 * Math.sin(omega * 2 - 0.65)
          : Math.sin(omega);

      localAngleRad = bone.angleAmp * groupMultiplier * modeFactor * DEG_TO_RAD * wave;
    }

    if (p === -1) {
      worldAngles[i] = localAngleRad;
      worldStarts[i * 2] = restStarts[i * 2];
      worldStarts[i * 2 + 1] = restStarts[i * 2 + 1];
    } else {
      const parentAngle = worldAngles[p];
      const pCos = worldCos[p];
      const pSin = worldSin[p];

      const relX = restStarts[i * 2] - restStarts[p * 2];
      const relY = restStarts[i * 2 + 1] - restStarts[p * 2 + 1];

      worldStarts[i * 2] = worldStarts[p * 2] + (relX * pCos - relY * pSin);
      worldStarts[i * 2 + 1] = worldStarts[p * 2 + 1] + (relX * pSin + relY * pCos);
      worldAngles[i] = parentAngle + localAngleRad;
    }

    worldCos[i] = Math.cos(worldAngles[i]);
    worldSin[i] = Math.sin(worldAngles[i]);
  }

  // Предрасчёт параметров парения фигуры в изотропных координатах
  const floatCos = Math.cos(floatingPose.rotationRad);
  const floatSin = Math.sin(floatingPose.rotationRad);
  const pivotIsoX = floatingPose.pivotU * aspect;
  const pivotIsoY = floatingPose.pivotV;
  const offsetIsoX = floatingPose.offsetU * aspect;
  const offsetIsoY = floatingPose.offsetV;

  const hasCloth = Boolean(clothConfig && clothConfig.enabled && clothConfig.amp > 0);
  const pinIsoX = hasCloth ? clothConfig!.pinX * aspect : 0;
  const pinIsoY = hasCloth ? clothConfig!.pinY : 0;

  // 2. Скиннинг каждой вершины + волна ткани + общее парение слоя
  const { vertexCount, restPositions, deformedUvs, boneIndices, boneWeights } = mesh;

  for (let v = 0; v < vertexCount; v += 1) {
    const rx = restPositions[v * 2];
    const ry = restPositions[v * 2 + 1];

    let sx = 0;
    let sy = 0;

    if (boneCount === 0) {
      sx = rx;
      sy = ry;
    } else {
      const baseSlot = v * MAX_BONES_PER_VERTEX;
      for (let slot = 0; slot < MAX_BONES_PER_VERTEX; slot += 1) {
        const w = boneWeights[baseSlot + slot];
        if (w <= 0) {
          continue;
        }
        const b = boneIndices[baseSlot + slot];
        const dx = rx - restStarts[b * 2];
        const dy = ry - restStarts[b * 2 + 1];
        const tx = worldStarts[b * 2] + (dx * worldCos[b] - dy * worldSin[b]);
        const ty = worldStarts[b * 2 + 1] + (dx * worldSin[b] + dy * worldCos[b]);
        sx += tx * w;
        sy += ty * w;
      }
    }

    // Бегущая синусоидальная волна ткани для плаща, закреплённого у воротника (pinX, pinY)
    if (hasCloth && clothConfig) {
      const cdx = rx - pinIsoX;
      const cdy = ry - pinIsoY;
      const distFromPin = Math.hypot(cdx, cdy);
      const pinFreedom = smoothstep(0.035, 0.38, distFromPin);

      if (pinFreedom > 0) {
        const phase =
          distFromPin * clothConfig.freq -
          timeSec * globalSpeed * clothConfig.speed * 2.35;
        const primaryWave = Math.sin(phase + ry * 2.1) * clothConfig.amp;
        const secondaryFlutter =
          Math.sin(phase * 2.15 - rx * 5.2) * clothConfig.flutter;

        sx += pinFreedom * (primaryWave * 0.38 + secondaryFlutter * 0.45);
        sy += pinFreedom * (Math.cos(phase * 0.92 + rx * 1.8) * clothConfig.amp * 0.82 + secondaryFlutter * 0.75);
      }
    }

    // Глобальный поворот и левитирующий сдвиг относительно pivot фигуры
    const relPx = sx - pivotIsoX;
    const relPy = sy - pivotIsoY;
    const finalIsoX = pivotIsoX + (relPx * floatCos - relPy * floatSin) + offsetIsoX;
    const finalIsoY = pivotIsoY + (relPx * floatSin + relPy * floatCos) + offsetIsoY;

    deformedUvs[v * 2] = finalIsoX * invAspect;
    deformedUvs[v * 2 + 1] = finalIsoY;
  }
}

/**
 * Вычисляет текущую трансформацию невесомого парения слоя (тела или запаздывающего плаща)
 * строго по тригонометрической модели из экспортов BoneMesh, дополненной мягким параллаксом курсора.
 * @param floating Параметры floating персонажа.
 * @param timeSec Текущее время в секундах.
 * @param globalSpeed Глобальный множитель скорости персонажа.
 * @param phaseLagRad Фазовое отставание слоя в радианах (0 для тела, cloakLag для плаща).
 * @param aspect Отношение ширины холста персонажа к высоте.
 * @param pointer Параллакс-смещение указателя мыши в диапазоне [-1..1].
 * @param parallaxPx Амплитуда параллакса в пикселях эталонного холста.
 * @returns Нормализованное смещение и угол крена слоя.
 */
export function computeFloatingLayerPose(
  floating: HeaderFloatingMotionConfig,
  timeSec: number,
  globalSpeed: number,
  phaseLagRad: number,
  aspect: number,
  pointer: { x: number; y: number },
  parallaxPx: number,
): LayerFloatingPose {
  if (!floating.enabled) {
    return {
      offsetU: 0,
      offsetV: 0,
      rotationRad: 0,
      pivotU: floating.pivot.x,
      pivotV: floating.pivot.y,
    };
  }

  const fp = timeSec * BASE_BONE_ANGULAR_SPEED * floating.speed * globalSpeed - phaseLagRad;
  const refWidth = REFERENCE_STAGE_HEIGHT * Math.max(0.4, aspect);

  const dxPx = Math.sin(fp * 0.5 + Math.PI * 0.5) * floating.ampX + pointer.x * parallaxPx;
  const dyPx = Math.sin(fp) * floating.ampY + pointer.y * (parallaxPx * 0.65);
  const rotRad = Math.sin(fp - 0.55) * floating.rollDeg * DEG_TO_RAD;

  return {
    offsetU: dxPx / refWidth,
    offsetV: dyPx / REFERENCE_STAGE_HEIGHT,
    rotationRad: rotRad,
    pivotU: floating.pivot.x,
    pivotV: floating.pivot.y,
  };
}

/**
 * Вычисляет комбинированную трансформацию независимой парящей шляпы Предка:
 * шляпа наследует плавную левитацию фигуры с лёгким инерционным запаздыванием
 * и добавляет собственное покачивание bobY и наклон tiltDeg из конфигурации hatCut.
 * @param floating Параметры общего парения Предка.
 * @param hatCut Параметры среза и собственного покачивания шляпы.
 * @param hatPivot Вычисленный центр масс шляпы (u, v).
 * @param timeSec Текущее время в секундах.
 * @param globalSpeed Глобальный множитель скорости Предка.
 * @param hatGroupScale Множитель группы 'hat' из конфига рига.
 * @param aspect Отношение ширины холста Предка к высоте.
 * @param pointer Параллакс-смещение указателя мыши [-1..1].
 * @param parallaxPx Амплитуда параллакса в пикселях эталонного холста.
 * @returns Параметры базового парения тела и собственной локальной добавки шляпы.
 */
export function computeHatFloatingTransform(
  floating: HeaderFloatingMotionConfig,
  hatCut: HeaderHatCutConfig,
  hatPivot: { u: number; v: number },
  timeSec: number,
  globalSpeed: number,
  hatGroupScale: number,
  aspect: number,
  pointer: { x: number; y: number },
  parallaxPx: number,
): {
  basePose: LayerFloatingPose;
  localBobV: number;
  localBobU: number;
  localTiltRad: number;
  hatPivot: { u: number; v: number };
} {
  // Лёгкое отставание шляпы по фазе (0.28 рад) создаёт ощущение невесомости относительно головы
  const basePose = computeFloatingLayerPose(
    floating,
    timeSec,
    globalSpeed,
    0.28,
    aspect,
    pointer,
    parallaxPx * 1.08,
  );

  const hatOmega =
    timeSec * BASE_BONE_ANGULAR_SPEED * hatCut.speed * globalSpeed + hatCut.phase;
  const refWidth = REFERENCE_STAGE_HEIGHT * Math.max(0.4, aspect);

  const localBobYpx =
    (Math.sin(hatOmega) * hatCut.bobY + hatCut.offsetY) * hatGroupScale;
  const localBobXpx = Math.cos(hatOmega * 0.65) * (hatCut.bobY * 0.28) * hatGroupScale;
  const localTiltRad =
    Math.sin(hatOmega - 0.45) * hatCut.tiltDeg * hatGroupScale * DEG_TO_RAD;

  return {
    basePose,
    localBobU: localBobXpx / refWidth,
    localBobV: localBobYpx / REFERENCE_STAGE_HEIGHT,
    localTiltRad,
    hatPivot,
  };
}
