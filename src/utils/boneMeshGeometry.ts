/**
 * Геометрический модуль 2D Bone-Mesh системы для спрайтов шапки crownvetch.
 * Отвечает за:
 * 1) подготовку текстур и разделение парящей шляпы Предка по линии среза (hatCut + smartIsland);
 * 2) построение триангулированной альфа-сетки только по непрозрачным областям PNG-спрайта;
 * 3) расчёт весов скиннинга костей (до 4 костей на вершину) с учётом радиуса, жёсткости (rigidity),
 *    изоляции связных силуэтов, блокировки обуви и барьеров швов (barriers).
 */
import type {
  HeaderBoneConfig,
  HeaderHatCutConfig,
  HeaderMeshPartConfig,
  HeaderSeamBarrier,
} from '../types/headerBoneMesh';

/** Максимальный размер рабочей текстуры по большей стороне (сохраняет Retina-чёткость без лишней нагрузки на VRAM) */
const MAX_TEXTURE_DIMENSION = 1440;

/** Порог альфа-канала (0..255), выше которого пиксель считается частью видимого силуэта */
const ALPHA_OCCUPANCY_THRESHOLD = 4;

/** Максимальное число влияющих костей на одну вершину (Linear Blend Skinning) */
export const MAX_BONES_PER_VERTEX = 4;

/** Результат разделения спрайта тела на основной силуэт и независимый остров шляпы */
export interface PreparedHatCutResult {
  /** Холст основного тела с вырезанными пикселями шляпы */
  bodyCanvas: HTMLCanvasElement;
  /** Холст отделённой шляпы (или null, если режим отделения не активен) */
  hatCanvas: HTMLCanvasElement | null;
  /** Нормализованный центр вращения выделенной шляпы (0..1) */
  hatPivot: { u: number; v: number };
}

/** Предрассчитанная триангулированная и привязанная к скелету 2D-сетка спрайта */
export interface SkinnedSpriteMesh {
  /** Источник текстуры для отрисовки (HTMLCanvasElement) */
  textureSource: HTMLCanvasElement;
  /** Ширина рабочей текстуры в пикселях */
  textureWidth: number;
  /** Высота рабочей текстуры в пикселях */
  textureHeight: number;
  /** Отношение ширины к высоте (textureWidth / textureHeight) для изотропных вращений */
  aspect: number;
  /** Количество активных вершин сетки */
  vertexCount: number;
  /** Текстурные координаты вершин [u0, v0, u1, v1, ...] в диапазоне 0..1 */
  uvs: Float32Array;
  /** Позиции вершин в позе покоя в изотропном пространстве [x0, y0, ...], где x = u * aspect, y = v */
  restPositions: Float32Array;
  /** Рабочий буфер деформированных позиций вершин в нормализованных координатах холста [u0, v0, ...] */
  deformedUvs: Float32Array;
  /** Индексы треугольников (по 3 индекса вершин на треугольник) */
  indices: Uint16Array;
  /** Индексы до 4 костей на каждую вершину (размер vertexCount * 4) */
  boneIndices: Uint8Array;
  /** Нормированные веса до 4 костей на каждую вершину (размер vertexCount * 4) */
  boneWeights: Float32Array;
}

/**
 * Масштабирует исходное изображение в рабочий HTMLCanvasElement с ограничением максимальной стороны.
 * @param image Загруженный HTMLImageElement спрайта.
 * @returns Рабочий холст с отрисованным изображением.
 */
export function createScaledTextureCanvas(image: HTMLImageElement): HTMLCanvasElement {
  const natW = Math.max(1, image.naturalWidth || image.width);
  const natH = Math.max(1, image.naturalHeight || image.height);
  const scale = Math.min(1, MAX_TEXTURE_DIMENSION / Math.max(natW, natH));
  const width = Math.max(1, Math.round(natW * scale));
  const height = Math.max(1, Math.round(natH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (ctx) {
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(image, 0, 0, width, height);
  }
  return canvas;
}

/**
 * Проверяет, лежит ли нормализованная точка (u, v) в зоне среза шляпы выше отрезка A—B и левее maxX.
 * @param u Нормализованная координата X (0..1).
 * @param v Нормализованная координата Y (0..1).
 * @param hatCut Параметры линии среза шляпы.
 * @returns true, если точка находится в полуплоскости шляпы.
 */
function isPointInHatCutZone(u: number, v: number, hatCut: HeaderHatCutConfig): boolean {
  if (u > hatCut.maxX) {
    return false;
  }
  // Векторное произведение AB × AP: при оси Y, направленной вниз, точки выше линии AB дают значение < 0
  const cross =
    (hatCut.bx - hatCut.ax) * (v - hatCut.ay) -
    (hatCut.by - hatCut.ay) * (u - hatCut.ax);
  return cross < 0;
}

/**
 * Отделяет парящую шляпу Предка от основного спрайта тела в отдельный холст с помощью маски среза
 * и поиска связной непрозрачной компоненты (smartIsland), чтобы шляпа не тянулась за ушами.
 * @param image Исходное изображение тела Предка.
 * @param hatCut Конфигурация линии среза шляпы (или undefined, если срез не требуется).
 * @returns Холст очищенного тела, холст шляпы и центр масс шляпы.
 */
export function prepareHatCutTextures(
  image: HTMLImageElement,
  hatCut?: HeaderHatCutConfig,
): PreparedHatCutResult {
  const bodyCanvas = createScaledTextureCanvas(image);
  if (!hatCut || hatCut.mode !== 'separate') {
    return {
      bodyCanvas,
      hatCanvas: null,
      hatPivot: { u: 0.26, v: 0.12 },
    };
  }

  const width = bodyCanvas.width;
  const height = bodyCanvas.height;
  const bodyCtx = bodyCanvas.getContext('2d', { willReadFrequently: true });
  if (!bodyCtx) {
    return {
      bodyCanvas,
      hatCanvas: null,
      hatPivot: { u: 0.26, v: 0.12 },
    };
  }

  const bodyData = bodyCtx.getImageData(0, 0, width, height);
  const pixels = bodyData.data;

  // Строим кандидатную маску пикселей в зоне выше линии среза A—B
  const totalPixels = width * height;
  const candidateMask = new Uint8Array(totalPixels);
  const maxCol = Math.min(width - 1, Math.ceil(hatCut.maxX * width) + 2);
  const maxRow = Math.min(
    height - 1,
    Math.ceil(Math.max(hatCut.ay, hatCut.by) * height) + 2,
  );

  for (let y = 0; y <= maxRow; y += 1) {
    const v = (y + 0.5) / height;
    const rowOffset = y * width;
    for (let x = 0; x <= maxCol; x += 1) {
      const u = (x + 0.5) / width;
      if (!isPointInHatCutZone(u, v, hatCut)) {
        continue;
      }
      const alpha = pixels[(rowOffset + x) * 4 + 3];
      if (alpha > ALPHA_OCCUPANCY_THRESHOLD) {
        candidateMask[rowOffset + x] = 1;
      }
    }
  }

  // Если включён smartIsland, оставляем самую крупную связную компоненту (остров котелка)
  let finalMask = candidateMask;
  if (hatCut.smartIsland) {
    const visited = new Uint8Array(totalPixels);
    const queue = new Int32Array(totalPixels);
    let bestComponent: number[] = [];

    for (let y = 0; y <= maxRow; y += 1) {
      const rowOffset = y * width;
      for (let x = 0; x <= maxCol; x += 1) {
        const startIdx = rowOffset + x;
        if (!candidateMask[startIdx] || visited[startIdx]) {
          continue;
        }

        visited[startIdx] = 1;
        let head = 0;
        let tail = 0;
        queue[tail] = startIdx;
        tail += 1;
        const currentComponent: number[] = [];

        while (head < tail) {
          const idx = queue[head];
          head += 1;
          currentComponent.push(idx);

          const cx = idx % width;
          const cy = (idx - cx) / width;

          for (let dy = -1; dy <= 1; dy += 1) {
            const ny = cy + dy;
            if (ny < 0 || ny > maxRow) {
              continue;
            }
            for (let dx = -1; dx <= 1; dx += 1) {
              if (dx === 0 && dy === 0) {
                continue;
              }
              const nx = cx + dx;
              if (nx < 0 || nx > maxCol) {
                continue;
              }
              const nIdx = ny * width + nx;
              if (candidateMask[nIdx] && !visited[nIdx]) {
                visited[nIdx] = 1;
                queue[tail] = nIdx;
                tail += 1;
              }
            }
          }
        }

        if (currentComponent.length > bestComponent.length) {
          bestComponent = currentComponent;
        }
      }
    }

    if (bestComponent.length > 0) {
      finalMask = new Uint8Array(totalPixels);
      for (let i = 0; i < bestComponent.length; i += 1) {
        finalMask[bestComponent[i]] = 1;
      }
    }
  }

  // Расширяем маску на expandPx пикселей для захвата полупрозрачной обводки по краю шляпы
  const expandRadius = Math.max(0, Math.round(hatCut.expandPx));
  let expandedMask = finalMask;
  if (expandRadius > 0) {
    expandedMask = new Uint8Array(finalMask);
    for (let y = 0; y <= maxRow; y += 1) {
      const rowOffset = y * width;
      for (let x = 0; x <= maxCol; x += 1) {
        if (!finalMask[rowOffset + x]) {
          continue;
        }
        for (let dy = -expandRadius; dy <= expandRadius; dy += 1) {
          const ny = y + dy;
          if (ny < 0 || ny > maxRow) {
            continue;
          }
          for (let dx = -expandRadius; dx <= expandRadius; dx += 1) {
            const nx = x + dx;
            if (nx < 0 || nx > maxCol) {
              continue;
            }
            const nu = (nx + 0.5) / width;
            const nv = (ny + 0.5) / height;
            if (isPointInHatCutZone(nu, nv, hatCut)) {
              expandedMask[ny * width + nx] = 1;
            }
          }
        }
      }
    }
  }

  // Переносим пиксели шляпы в отдельный буфер и стираем их из основного тела
  const hatCanvas = document.createElement('canvas');
  hatCanvas.width = width;
  hatCanvas.height = height;
  const hatCtx = hatCanvas.getContext('2d');
  if (!hatCtx) {
    return {
      bodyCanvas,
      hatCanvas: null,
      hatPivot: { u: 0.26, v: 0.12 },
    };
  }

  const hatImageData = hatCtx.createImageData(width, height);
  const hatPixels = hatImageData.data;

  let weightedSumX = 0;
  let weightedSumY = 0;
  let weightTotal = 0;

  for (let y = 0; y <= maxRow; y += 1) {
    const rowOffset = y * width;
    for (let x = 0; x <= maxCol; x += 1) {
      const idx = rowOffset + x;
      if (!expandedMask[idx]) {
        continue;
      }
      const p4 = idx * 4;
      const alpha = pixels[p4 + 3];
      if (alpha === 0) {
        continue;
      }
      hatPixels[p4] = pixels[p4];
      hatPixels[p4 + 1] = pixels[p4 + 1];
      hatPixels[p4 + 2] = pixels[p4 + 2];
      hatPixels[p4 + 3] = alpha;

      pixels[p4 + 3] = 0;

      weightedSumX += (x + 0.5) * alpha;
      weightedSumY += (y + 0.5) * alpha;
      weightTotal += alpha;
    }
  }

  if (weightTotal <= 0) {
    return {
      bodyCanvas,
      hatCanvas: null,
      hatPivot: { u: 0.26, v: 0.12 },
    };
  }

  bodyCtx.putImageData(bodyData, 0, 0);
  hatCtx.putImageData(hatImageData, 0, 0);

  return {
    bodyCanvas,
    hatCanvas,
    hatPivot: {
      u: weightedSumX / weightTotal / width,
      v: weightedSumY / weightTotal / height,
    },
  };
}

/**
 * Вычисляет кратчайшее расстояние и ближайшую точку от точки P(px, py) до отрезка AB(ax, ay -> bx, by)
 * в изотропном пространстве с учётом пропорций холста.
 * @param px Координата X точки.
 * @param py Координата Y точки.
 * @param ax Координата X начала отрезка.
 * @param ay Координата Y начала отрезка.
 * @param bx Координата X конца отрезка.
 * @param by Координата Y конца отрезка.
 * @returns Расстояние dist и координаты ближайшей точки (qx, qy) на отрезке.
 */
function closestPointOnSegment(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
): { dist: number; qx: number; qy: number } {
  const abx = bx - ax;
  const aby = by - ay;
  const lenSq = abx * abx + aby * aby;
  let t = 0;
  if (lenSq > 1e-8) {
    t = Math.max(0, Math.min(1, ((px - ax) * abx + (py - ay) * aby) / lenSq));
  }
  const qx = ax + abx * t;
  const qy = ay + aby * t;
  const dx = px - qx;
  const dy = py - qy;
  return {
    dist: Math.hypot(dx, dy),
    qx,
    qy,
  };
}

/**
 * Проверяет строгое пересечение двух 2D-отрезков P1—P2 и Q1—Q2.
 * Используется для проверки блокировки веса кости барьером шва.
 * @returns true, если отрезки пересекаются.
 */
function segmentsIntersect(
  p1x: number,
  p1y: number,
  p2x: number,
  p2y: number,
  q1x: number,
  q1y: number,
  q2x: number,
  q2y: number,
): boolean {
  const orient = (ax: number, ay: number, bx: number, by: number, cx: number, cy: number) =>
    (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);

  const d1 = orient(q1x, q1y, q2x, q2y, p1x, p1y);
  const d2 = orient(q1x, q1y, q2x, q2y, p2x, p2y);
  const d3 = orient(p1x, p1y, p2x, p2y, q1x, q1y);
  const d4 = orient(p1x, p1y, p2x, p2y, q2x, q2y);

  return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) &&
    ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
}

/**
 * Проверяет, пересекает ли луч привязки от вершины (u, v) к точке на кости (qu, qv) хотя бы один барьер шва.
 * @param u Нормализованная координата X вершины.
 * @param v Нормализованная координата Y вершины.
 * @param qu Нормализованная координата X ближайшей точки на кости.
 * @param qv Нормализованная координата Y ближайшей точки на кости.
 * @param barriers Массив барьеров швов данного слоя.
 * @returns true, если путь заблокирован барьером.
 */
function isBlockedBySeamBarrier(
  u: number,
  v: number,
  qu: number,
  qv: number,
  barriers: HeaderSeamBarrier[],
): boolean {
  for (let i = 0; i < barriers.length; i += 1) {
    const bar = barriers[i];
    if (segmentsIntersect(u, v, qu, qv, bar.x0, bar.y0, bar.x1, bar.y1)) {
      return true;
    }
  }
  return false;
}

/**
 * Строит триангулированную 2D-сетку по непрозрачным ячейкам спрайта и вычисляет веса костей
 * с учётом барьеров швов, изоляции силуэтных островов и сглаживания переходов в суставах.
 * @param textureSource Рабочий HTMLCanvasElement со спрайтом слоя.
 * @param partConfig Конфигурация меш-слоя (плотность сетки, кости, барьеры).
 * @returns Готовая структура SkinnedSpriteMesh для покадровой деформации и рендера.
 */
export function buildSkinnedSpriteMesh(
  textureSource: HTMLCanvasElement,
  partConfig: HeaderMeshPartConfig,
): SkinnedSpriteMesh {
  const width = textureSource.width;
  const height = textureSource.height;
  const aspect = width / Math.max(1, height);

  const density = Math.max(16, Math.min(80, Math.round(partConfig.meshDensity || 44)));
  const cols = width >= height ? density : Math.max(14, Math.round(density * aspect));
  const rows = height >= width ? density : Math.max(14, Math.round(density / aspect));

  const ctx = textureSource.getContext('2d', { willReadFrequently: true });
  const imgData = ctx ? ctx.getImageData(0, 0, width, height).data : null;

  // 1. Определяем непустые ячейки регулярной сетки cols × rows по альфа-каналу
  const rawCellActive = new Uint8Array(cols * rows);
  if (imgData) {
    for (let r = 0; r < rows; r += 1) {
      const yStart = Math.floor((r * height) / rows);
      const yEnd = Math.min(height, Math.ceil(((r + 1) * height) / rows));
      // Проверяем пиксели с небольшим шагом, гарантированно улавливая тонкие линии и свечение
      const stepY = Math.max(1, Math.floor((yEnd - yStart) / 6));

      for (let c = 0; c < cols; c += 1) {
        const xStart = Math.floor((c * width) / cols);
        const xEnd = Math.min(width, Math.ceil(((c + 1) * width) / cols));
        const stepX = Math.max(1, Math.floor((xEnd - xStart) / 6));

        let occupied = false;
        for (let py = yStart; py < yEnd && !occupied; py += stepY) {
          const rowBase = py * width;
          for (let px = xStart; px < xEnd; px += stepX) {
            if (imgData[(rowBase + px) * 4 + 3] > ALPHA_OCCUPANCY_THRESHOLD) {
              occupied = true;
              break;
            }
          }
        }
        // Дополнительно проверяем углы ячейки, чтобы не пропустить край тонкого контура
        if (!occupied && yEnd > yStart && xEnd > xStart) {
          const c1 = imgData[(yStart * width + xStart) * 4 + 3];
          const c2 = imgData[(yStart * width + (xEnd - 1)) * 4 + 3];
          const c3 = imgData[((yEnd - 1) * width + xStart) * 4 + 3];
          const c4 = imgData[((yEnd - 1) * width + (xEnd - 1)) * 4 + 3];
          if (
            c1 > ALPHA_OCCUPANCY_THRESHOLD ||
            c2 > ALPHA_OCCUPANCY_THRESHOLD ||
            c3 > ALPHA_OCCUPANCY_THRESHOLD ||
            c4 > ALPHA_OCCUPANCY_THRESHOLD
          ) {
            occupied = true;
          }
        }

        if (occupied) {
          rawCellActive[r * cols + c] = 1;
        }
      }
    }
  } else {
    rawCellActive.fill(1);
  }

  // Расширяем активные ячейки на 1 соседа вокруг силуэта для сохранения мягких теней и свечения при деформации
  const cellActive = new Uint8Array(cols * rows);
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (!rawCellActive[r * cols + c]) {
        continue;
      }
      for (let dr = -1; dr <= 1; dr += 1) {
        const nr = r + dr;
        if (nr < 0 || nr >= rows) {
          continue;
        }
        for (let dc = -1; dc <= 1; dc += 1) {
          const nc = c + dc;
          if (nc >= 0 && nc < cols) {
            cellActive[nr * cols + nc] = 1;
          }
        }
      }
    }
  }

  // Если вдруг изображение оказалось полностью пустым, активируем хотя бы центральную сетку
  let anyActive = false;
  for (let i = 0; i < cellActive.length; i += 1) {
    if (cellActive[i]) {
      anyActive = true;
      break;
    }
  }
  if (!anyActive) {
    cellActive.fill(1);
  }

  // 2. Индексируем используемые вершины регулярной решётки (cols + 1) × (rows + 1)
  const gridCols = cols + 1;
  const gridRows = rows + 1;
  const gridToVertex = new Int32Array(gridCols * gridRows).fill(-1);
  const tempUvs: number[] = [];

  const ensureVertex = (gc: number, gr: number): number => {
    const gIdx = gr * gridCols + gc;
    const existing = gridToVertex[gIdx];
    if (existing !== -1) {
      return existing;
    }
    const vIdx = tempUvs.length / 2;
    gridToVertex[gIdx] = vIdx;
    tempUvs.push(gc / cols, gr / rows);
    return vIdx;
  };

  const tempIndices: number[] = [];
  const vertexNeighbors: Array<Set<number>> = [];

  const registerEdge = (a: number, b: number) => {
    while (vertexNeighbors.length <= Math.max(a, b)) {
      vertexNeighbors.push(new Set<number>());
    }
    vertexNeighbors[a].add(b);
    vertexNeighbors[b].add(a);
  };

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (!cellActive[r * cols + c]) {
        continue;
      }
      const v00 = ensureVertex(c, r);
      const v10 = ensureVertex(c + 1, r);
      const v01 = ensureVertex(c, r + 1);
      const v11 = ensureVertex(c + 1, r + 1);

      // Чередуем диагональ в шахматном порядке для симметричной пластичной деформации без скоса
      if ((r + c) % 2 === 0) {
        tempIndices.push(v00, v10, v11, v00, v11, v01);
        registerEdge(v00, v11);
      } else {
        tempIndices.push(v00, v10, v01, v10, v11, v01);
        registerEdge(v10, v01);
      }
      registerEdge(v00, v10);
      registerEdge(v10, v11);
      registerEdge(v11, v01);
      registerEdge(v01, v00);
    }
  }

  const vertexCount = tempUvs.length / 2;
  const uvs = new Float32Array(tempUvs);
  const deformedUvs = new Float32Array(tempUvs);
  const restPositions = new Float32Array(vertexCount * 2);
  for (let v = 0; v < vertexCount; v += 1) {
    restPositions[v * 2] = uvs[v * 2] * aspect;
    restPositions[v * 2 + 1] = uvs[v * 2 + 1];
  }

  const indices = new Uint16Array(tempIndices);

  // 3. При включённом silhouetteIsolation размечаем связные компоненты вершин сетки,
  // чтобы кости одного острова не влияли на изолированный остров через пустоту
  const vertexIsland = new Int32Array(vertexCount).fill(-1);
  if (partConfig.silhouetteIsolation) {
    let currentIsland = 0;
    const bfs = new Int32Array(vertexCount);
    for (let v = 0; v < vertexCount; v += 1) {
      if (vertexIsland[v] !== -1) {
        continue;
      }
      vertexIsland[v] = currentIsland;
      let head = 0;
      let tail = 0;
      bfs[tail] = v;
      tail += 1;
      while (head < tail) {
        const cur = bfs[head];
        head += 1;
        const nbrs = vertexNeighbors[cur];
        if (!nbrs) {
          continue;
        }
        nbrs.forEach((nb) => {
          if (vertexIsland[nb] === -1) {
            vertexIsland[nb] = currentIsland;
            bfs[tail] = nb;
            tail += 1;
          }
        });
      }
      currentIsland += 1;
    }
  }

  // Находим ближайшую вершину-остров для каждой кости (по середине кости)
  const bones: HeaderBoneConfig[] = partConfig.bones;
  const boneCount = bones.length;
  const boneIsland = new Int32Array(boneCount).fill(-1);

  if (partConfig.silhouetteIsolation && vertexCount > 0) {
    for (let b = 0; b < boneCount; b += 1) {
      const mx = ((bones[b].x0 + bones[b].x1) * 0.5) * aspect;
      const my = (bones[b].y0 + bones[b].y1) * 0.5;
      let bestV = 0;
      let bestDistSq = Infinity;
      for (let v = 0; v < vertexCount; v += 1) {
        const dx = restPositions[v * 2] - mx;
        const dy = restPositions[v * 2 + 1] - my;
        const dSq = dx * dx + dy * dy;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          bestV = v;
        }
      }
      boneIsland[b] = vertexIsland[bestV];
    }
  }

  // 4. Вычисляем плотную матрицу сырых весов vertexCount × boneCount с учётом барьеров швов
  const rawWeights = new Float32Array(vertexCount * Math.max(1, boneCount));

  if (boneCount > 0) {
    for (let v = 0; v < vertexCount; v += 1) {
      const u = uvs[v * 2];
      const vv = uvs[v * 2 + 1];
      const px = restPositions[v * 2];
      const py = restPositions[v * 2 + 1];
      const vIsl = vertexIsland[v];

      let sumUnblocked = 0;
      let fallbackBestBone = 0;
      let fallbackBestScore = -1;

      for (let b = 0; b < boneCount; b += 1) {
        const bone = bones[b];
        if (bone.enabled === false) {
          continue;
        }

        // Проверяем расстояние до сегмента кости в нормализованной и изотропной метрике
        const seg = closestPointOnSegment(
          px,
          py,
          bone.x0 * aspect,
          bone.y0,
          bone.x1 * aspect,
          bone.y1,
        );
        const qu = seg.qx / Math.max(1e-5, aspect);
        const qv = seg.qy;

        const radiusScale = Math.max(0.018, bone.radius * ((1 + aspect) * 0.5));
        const normDist = seg.dist / radiusScale;
        const rigidity = Math.max(1.5, bone.rigidity || 6);

        // Комбинация плотного локального ядра внутри радиуса и мягкого спадающего хвоста
        const gaussian = Math.exp(-normDist * normDist * (0.32 * rigidity));
        const rational = 1 / (1 + Math.pow(normDist, Math.min(10, 1.6 + rigidity * 0.38)));
        let weight = 0.65 * gaussian + 0.35 * rational * Math.exp(-normDist * 0.55);

        // Изоляция отдельных островов силуэта
        if (
          partConfig.silhouetteIsolation &&
          vIsl !== -1 &&
          boneIsland[b] !== -1 &&
          vIsl !== boneIsland[b]
        ) {
          weight *= 0.0005;
        }

        if (weight > fallbackBestScore) {
          fallbackBestScore = weight;
          fallbackBestBone = b;
        }

        // Подавляем влияние кости, если отрезок от вершины к кости пересекает барьер шва
        if (isBlockedBySeamBarrier(u, vv, qu, qv, partConfig.barriers)) {
          weight = 0;
        }

        rawWeights[v * boneCount + b] = weight;
        sumUnblocked += weight;
      }

      // Если вершина оказалась в узком углу за всеми барьерами, привязываем к ближайшей кости
      if (sumUnblocked <= 1e-9) {
        rawWeights[v * boneCount + fallbackBestBone] = 1;
      } else {
        const inv = 1 / sumUnblocked;
        for (let b = 0; b < boneCount; b += 1) {
          rawWeights[v * boneCount + b] *= inv;
        }
      }
    }

    // 5. Один мягкий проход сглаживания весов по рёбрам сетки (без пересечения барьеров швов!),
    // чтобы исключить ступеньки деформации на сгибах локтей, коленей и основания хвоста
    const smoothedWeights = new Float32Array(rawWeights.length);
    for (let v = 0; v < vertexCount; v += 1) {
      const u1 = uvs[v * 2];
      const v1 = uvs[v * 2 + 1];
      const nbrs = vertexNeighbors[v];

      for (let b = 0; b < boneCount; b += 1) {
        smoothedWeights[v * boneCount + b] = rawWeights[v * boneCount + b] * 0.64;
      }
      let totalFactor = 0.64;

      if (nbrs && nbrs.size > 0) {
        const perNbr = 0.36 / nbrs.size;
        nbrs.forEach((nb) => {
          const u2 = uvs[nb * 2];
          const v2 = uvs[nb * 2 + 1];
          // Не размываем веса через линию барьера шва
          if (isBlockedBySeamBarrier(u1, v1, u2, v2, partConfig.barriers)) {
            return;
          }
          for (let b = 0; b < boneCount; b += 1) {
            smoothedWeights[v * boneCount + b] += rawWeights[nb * boneCount + b] * perNbr;
          }
          totalFactor += perNbr;
        });
      }

      if (totalFactor > 1e-6) {
        const inv = 1 / totalFactor;
        for (let b = 0; b < boneCount; b += 1) {
          smoothedWeights[v * boneCount + b] *= inv;
        }
      }
    }

    rawWeights.set(smoothedWeights);
  }

  // 6. Упаковываем топ-4 кости на каждую вершину и нормируем сумму весов к 1.0
  const boneIndices = new Uint8Array(vertexCount * MAX_BONES_PER_VERTEX);
  const boneWeights = new Float32Array(vertexCount * MAX_BONES_PER_VERTEX);

  for (let v = 0; v < vertexCount; v += 1) {
    if (boneCount === 0) {
      boneIndices[v * MAX_BONES_PER_VERTEX] = 0;
      boneWeights[v * MAX_BONES_PER_VERTEX] = 1;
      continue;
    }

    const topIdx = [0, 0, 0, 0];
    const topVal = [-1, -1, -1, -1];

    for (let b = 0; b < boneCount; b += 1) {
      const w = rawWeights[v * boneCount + b];
      if (w <= topVal[3]) {
        continue;
      }
      for (let slot = 0; slot < MAX_BONES_PER_VERTEX; slot += 1) {
        if (w > topVal[slot]) {
          for (let shift = MAX_BONES_PER_VERTEX - 1; shift > slot; shift -= 1) {
            topVal[shift] = topVal[shift - 1];
            topIdx[shift] = topIdx[shift - 1];
          }
          topVal[slot] = w;
          topIdx[slot] = b;
          break;
        }
      }
    }

    let sumTop = 0;
    for (let slot = 0; slot < MAX_BONES_PER_VERTEX; slot += 1) {
      if (topVal[slot] > 1e-5) {
        sumTop += topVal[slot];
      } else {
        topVal[slot] = 0;
      }
    }

    const baseOut = v * MAX_BONES_PER_VERTEX;
    if (sumTop <= 1e-6) {
      boneIndices[baseOut] = 0;
      boneWeights[baseOut] = 1;
    } else {
      const inv = 1 / sumTop;
      for (let slot = 0; slot < MAX_BONES_PER_VERTEX; slot += 1) {
        boneIndices[baseOut + slot] = topIdx[slot];
        boneWeights[baseOut + slot] = topVal[slot] * inv;
      }
    }
  }

  return {
    textureSource,
    textureWidth: width,
    textureHeight: height,
    aspect,
    vertexCount,
    uvs,
    restPositions,
    deformedUvs,
    indices,
    boneIndices,
    boneWeights,
  };
}
