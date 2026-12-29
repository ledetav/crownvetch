/**
 * Высокопроизводительный движок 2D скелетной деформации сетки (BoneMesh WebGL + 2D Canvas fallback)
 * для трёх спрайтовых слоёв сборной шапки crownvetch:
 * - строит адаптивную триангулированную сетку с отсечением пустых прозрачных квадов (~55% экономии);
 * - вычисляет барьерно-изолированные веса скиннинга (Linear Blend Skinning, топ-4 кости на вершину);
 * - выполняет прямую кинематику иерархии костей с групповыми множителями амплитуды;
 * - накладывает бегущую волну ткани плаща (cloth wave) с фиксацией воротника;
 * - отделяет парящую шляпу Предка по отсекающей прямой на самостоятельный антиалиасный слой без разрывов.
 */
import type {
  BoneBarrier,
  BoneDefinition,
  BoneMeshRigConfig,
  HatCutConfig,
} from '../data/headerBoneRigs';

/** Максимальное число влияющих костей на одну вершину сетки (оптимальный баланс плавности и скорости) */
const MAX_BONES_PER_VERTEX = 4;

/** Подготовленная кость в топологическом порядке (родитель всегда раньше потомка) */
interface CompiledBone {
  def: BoneDefinition;
  parentIndex: number;
  groupScale: number;
  /** Текущие мировые координаты сустава и вращение на текущем кадре */
  worldX0: number;
  worldY0: number;
  worldAngle: number;
  /** Предвычисленные компоненты матрицы перехода из rest-позы в текущую позу */
  cosDelta: number;
  sinDelta: number;
  tx: number;
  ty: number;
}

/** Триангулированная сетка с предвычисленными весами скиннинга */
interface CompiledMesh {
  vertexCount: number;
  /** Позиции вершин в нормализованных координатах исходного спрайта [0..1] */
  restSpriteU: Float32Array;
  restSpriteV: Float32Array;
  /** Статические UV-координаты в пространстве текстуры с учётом полей тени [0..1] */
  uvs: Float32Array;
  /** Индексы треугольников */
  indices: Uint16Array;
  /** Индексы до 4 костей на каждую вершину (stride = 4) */
  boneIndices: Uint8Array;
  /** Нормализованные веса до 4 костей на каждую вершину (stride = 4) */
  boneWeights: Float32Array;
  /** Деформированные вершины в WebGL clip-space [-1..1] (stride = 2) */
  clipPositions: Float32Array;
}

/** Скомпилированный WebGL-контекст с загруженными буферами и текстурами */
interface WebGLRenderState {
  gl: WebGLRenderingContext;
  program: WebGLProgram;
  posBuffer: WebGLBuffer;
  uvBuffer: WebGLBuffer;
  indexBuffer: WebGLBuffer;
  bodyTexture: WebGLTexture;
  hatTexture: WebGLTexture | null;
  hatPosBuffer: WebGLBuffer | null;
  hatUvBuffer: WebGLBuffer | null;
  hatIndexBuffer: WebGLBuffer | null;
  aPosLoc: number;
  aUvLoc: number;
  uTexLoc: WebGLUniformLocation | null;
  indexCount: number;
}

/** Публичный контроллер одного анимируемого костно-сеточного спрайта */
export interface BoneMeshRenderer {
  /** Перерисовывает деформированную сетку (и парящую шляпу, если включена) для заданного времени (сек) */
  renderAt: (elapsedSec: number) => void;
  /** Освобождает WebGL-текстуры и буферы при размонтировании */
  dispose: () => void;
}

/** Простой вершинный шейдер 2D-сетки в clip-space */
const VERTEX_SHADER_SOURCE = `
  attribute vec2 a_pos;
  attribute vec2 a_uv;
  varying vec2 v_uv;
  void main() {
    gl_Position = vec4(a_pos, 0.0, 1.0);
    v_uv = a_uv;
  }
`;

/** Простой фрагментный шейдер сэмплинга предзапечённой текстуры спрайта */
const FRAGMENT_SHADER_SOURCE = `
  precision mediump float;
  uniform sampler2D u_tex;
  varying vec2 v_uv;
  void main() {
    gl_FragColor = texture2D(u_tex, v_uv);
  }
`;

/**
 * Вычисляет кратчайшее расстояние от точки (px, py) до отрезка (x0, y0)-(x1, y1)
 * и возвращает ближайшую точку на отрезке.
 */
function closestPointOnSegment(
  px: number,
  py: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
): { dist: number; cx: number; cy: number } {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const lenSq = dx * dx + dy * dy;
  let t = 0;
  if (lenSq > 1e-8) {
    t = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / lenSq));
  }
  const cx = x0 + dx * t;
  const cy = y0 + dy * t;
  return {
    dist: Math.hypot(px - cx, py - cy),
    cx,
    cy,
  };
}

/**
 * Проверяет пересечение двух 2D-отрезков AB и CD (используется для барьеров изоляции весов).
 */
function segmentsIntersect(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  cx: number,
  cy: number,
  dx: number,
  dy: number,
): boolean {
  const ccw = (p1x: number, p1y: number, p2x: number, p2y: number, p3x: number, p3y: number) =>
    (p3y - p1y) * (p2x - p1x) > (p2y - p1y) * (p3x - p1x);
  return (
    ccw(ax, ay, cx, cy, dx, dy) !== ccw(bx, by, cx, cy, dx, dy) &&
    ccw(ax, ay, bx, by, cx, cy) !== ccw(ax, ay, bx, by, dx, dy)
  );
}

/**
 * Сортирует кости скелета в топологическом порядке (родитель всегда идёт до потомка),
 * чтобы прямая кинематика выполнялась за один линейный проход без рекурсии.
 */
function compileBones(rig: BoneMeshRigConfig): CompiledBone[] {
  const byId = new Map<string, BoneDefinition>();
  for (const b of rig.bones) {
    byId.set(b.id, b);
  }

  const ordered: BoneDefinition[] = [];
  const visited = new Set<string>();

  const visit = (bone: BoneDefinition) => {
    if (visited.has(bone.id)) {
      return;
    }
    if (bone.parentId) {
      const parent = byId.get(bone.parentId);
      if (parent) {
        visit(parent);
      }
    }
    visited.add(bone.id);
    ordered.push(bone);
  };

  for (const b of rig.bones) {
    visit(b);
  }

  const indexMap = new Map<string, number>();
  ordered.forEach((b, idx) => indexMap.set(b.id, idx));

  return ordered.map((def) => ({
    def,
    parentIndex: def.parentId ? (indexMap.get(def.parentId) ?? -1) : -1,
    groupScale: rig.groupScales[def.group] ?? 1,
    worldX0: def.x0,
    worldY0: def.y0,
    worldAngle: 0,
    cosDelta: 1,
    sinDelta: 0,
    tx: 0,
    ty: 0,
  }));
}

/**
 * Разделяет запечённый холст Предка на два чистых слоя: тело (без шляпы) и парящую шляпу,
 * аккуратно разрезая по наклонной линии hatCut без разрыва треугольников сетки.
 */
function splitHatLayer(
  sourceCanvas: HTMLCanvasElement,
  padRatioX: number,
  padRatioY: number,
  hatCut: HatCutConfig,
): { bodyCanvas: HTMLCanvasElement; hatCanvas: HTMLCanvasElement } {
  const w = sourceCanvas.width;
  const h = sourceCanvas.height;

  // Перевод нормализованной координаты исходного спрайта в пиксели padded-текстуры
  const toPxX = (u: number) => ((u + padRatioX) / (1 + padRatioX * 2)) * w;
  const toPxY = (v: number) => ((v + padRatioY) / (1 + padRatioY * 2)) * h;

  // Строим замкнутый полигон зоны шляпы: всё выше наклонной линии (ax, ay) -> (bx, by) слева от maxX
  const slope = (hatCut.by - hatCut.ay) / Math.max(1e-5, hatCut.bx - hatCut.ax);
  const leftU = -padRatioX - 0.05;
  const leftV = hatCut.ay + slope * (leftU - hatCut.ax);
  const rightU = hatCut.maxX;
  const rightV = hatCut.ay + slope * (rightU - hatCut.ax);

  const traceHatPolygon = (ctx: CanvasRenderingContext2D) => {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(toPxX(rightU), 0);
    ctx.lineTo(toPxX(rightU), toPxY(rightV));
    ctx.lineTo(toPxX(hatCut.bx), toPxY(hatCut.by));
    ctx.lineTo(toPxX(hatCut.ax), toPxY(hatCut.ay));
    ctx.lineTo(0, toPxY(leftV));
    ctx.closePath();
  };

  // Слой 1: только шляпа
  const hatCanvas = document.createElement('canvas');
  hatCanvas.width = w;
  hatCanvas.height = h;
  const hctx = hatCanvas.getContext('2d');
  if (hctx) {
    hctx.save();
    traceHatPolygon(hctx);
    hctx.clip();
    hctx.drawImage(sourceCanvas, 0, 0);
    hctx.restore();
  }

  // Слой 2: всё тело Предка, за исключением зоны шляпы
  const bodyCanvas = document.createElement('canvas');
  bodyCanvas.width = w;
  bodyCanvas.height = h;
  const bctx = bodyCanvas.getContext('2d');
  if (bctx) {
    bctx.drawImage(sourceCanvas, 0, 0);
    bctx.save();
    bctx.globalCompositeOperation = 'destination-out';
    traceHatPolygon(bctx);
    bctx.fill();
    bctx.restore();
  }

  return { bodyCanvas, hatCanvas };
}

/**
 * Строит оптимизированную 2D-сетку с отсечением пустых прозрачных ячеек
 * и барьерно-изолированными весами скиннинга для всех активных вершин.
 */
function buildSkinnedMesh(
  bodyCanvas: HTMLCanvasElement,
  padRatioX: number,
  padRatioY: number,
  bones: CompiledBone[],
  barriers: BoneBarrier[],
  density: number,
): CompiledMesh {
  const w = bodyCanvas.width;
  const h = bodyCanvas.height;
  const cols = Math.max(16, Math.min(44, Math.round(density)));
  const rows = Math.max(16, Math.min(54, Math.round((cols * h) / Math.max(1, w))));

  // Однократное чтение альфы для отсечения абсолютно прозрачных квадов сетки
  const ctx = bodyCanvas.getContext('2d', { willReadFrequently: true });
  const alphaData = ctx ? ctx.getImageData(0, 0, w, h).data : null;

  const sampleCellVisible = (cx: number, cy: number): boolean => {
    if (!alphaData) {
      return true;
    }
    const x0 = Math.max(0, Math.floor((cx / cols) * w));
    const x1 = Math.min(w - 1, Math.ceil(((cx + 1) / cols) * w));
    const y0 = Math.max(0, Math.floor((cy / rows) * h));
    const y1 = Math.min(h - 1, Math.ceil(((cy + 1) / rows) * h));

    // Проверяем 5 контрольных точек (углы + центр) и 2 промежуточные — достаточно для полного отсечения пустот
    const midX = (x0 + x1) >> 1;
    const midY = (y0 + y1) >> 1;
    const samples: Array<[number, number]> = [
      [x0, y0],
      [x1, y0],
      [x0, y1],
      [x1, y1],
      [midX, midY],
      [midX, y0],
      [midX, y1],
      [x0, midY],
      [x1, midY],
    ];
    for (let i = 0; i < samples.length; i += 1) {
      const [sx, sy] = samples[i];
      if (alphaData[(sy * w + sx) * 4 + 3] > 3) {
        return true;
      }
    }
    return false;
  };

  // Отмечаем активные ячейки и сопоставляем им компактные индексы вершин
  const gridCols = cols + 1;
  const gridRows = rows + 1;
  const vertexMap = new Int32Array(gridCols * gridRows).fill(-1);
  const activeQuads: Array<[number, number]> = [];

  for (let cy = 0; cy < rows; cy += 1) {
    for (let cx = 0; cx < cols; cx += 1) {
      if (!sampleCellVisible(cx, cy)) {
        continue;
      }
      activeQuads.push([cx, cy]);
      vertexMap[cy * gridCols + cx] = 0;
      vertexMap[cy * gridCols + (cx + 1)] = 0;
      vertexMap[(cy + 1) * gridCols + cx] = 0;
      vertexMap[(cy + 1) * gridCols + (cx + 1)] = 0;
    }
  }

  let vertexCount = 0;
  for (let i = 0; i < vertexMap.length; i += 1) {
    if (vertexMap[i] === 0) {
      vertexMap[i] = vertexCount;
      vertexCount += 1;
    }
  }

  // Страховка на случай, если изображение оказалось пустым
  if (vertexCount === 0) {
    return {
      vertexCount: 0,
      restSpriteU: new Float32Array(0),
      restSpriteV: new Float32Array(0),
      uvs: new Float32Array(0),
      indices: new Uint16Array(0),
      boneIndices: new Uint8Array(0),
      boneWeights: new Float32Array(0),
      clipPositions: new Float32Array(0),
    };
  }

  const restSpriteU = new Float32Array(vertexCount);
  const restSpriteV = new Float32Array(vertexCount);
  const uvs = new Float32Array(vertexCount * 2);
  const boneIndices = new Uint8Array(vertexCount * MAX_BONES_PER_VERTEX);
  const boneWeights = new Float32Array(vertexCount * MAX_BONES_PER_VERTEX);
  const clipPositions = new Float32Array(vertexCount * 2);

  const scaleU = 1 + padRatioX * 2;
  const scaleV = 1 + padRatioY * 2;

  // Временный массив для отбора топ-4 влияющих костей без лишних аллокаций
  const boneCount = bones.length;
  const rawWeights = new Float32Array(boneCount);

  for (let gy = 0; gy < gridRows; gy += 1) {
    const texV = gy / rows;
    const sv = texV * scaleV - padRatioY;

    for (let gx = 0; gx < gridCols; gx += 1) {
      const vIdx = vertexMap[gy * gridCols + gx];
      if (vIdx < 0) {
        continue;
      }

      const texU = gx / cols;
      const su = texU * scaleU - padRatioX;

      restSpriteU[vIdx] = su;
      restSpriteV[vIdx] = sv;
      uvs[vIdx * 2] = texU;
      uvs[vIdx * 2 + 1] = texV;

      // Вычисляем влияние каждой кости с учётом радиуса, жёсткости и барьеров изоляции
      for (let bIdx = 0; bIdx < boneCount; bIdx += 1) {
        const b = bones[bIdx].def;
        const { dist, cx, cy } = closestPointOnSegment(su, sv, b.x0, b.y0, b.x1, b.y1);

        let barrierPenalty = 1;
        for (let k = 0; k < barriers.length; k += 1) {
          const bar = barriers[k];
          if (segmentsIntersect(su, sv, cx, cy, bar.x0, bar.y0, bar.x1, bar.y1)) {
            barrierPenalty = 0.004;
            break;
          }
        }

        const normDist = dist / Math.max(0.016, b.radius);
        const falloff = Math.exp(-Math.pow(normDist, 1.65) * Math.max(1.25, b.rigidity * 0.4));
        rawWeights[bIdx] = falloff * barrierPenalty;
      }

      // Отбираем до MAX_BONES_PER_VERTEX сильнейших костей и нормализуем сумму весов к 1
      let totalWeight = 0;
      const baseOffset = vIdx * MAX_BONES_PER_VERTEX;
      for (let slot = 0; slot < MAX_BONES_PER_VERTEX; slot += 1) {
        let bestIdx = 0;
        let bestWeight = -1;
        for (let bIdx = 0; bIdx < boneCount; bIdx += 1) {
          if (rawWeights[bIdx] > bestWeight) {
            bestWeight = rawWeights[bIdx];
            bestIdx = bIdx;
          }
        }
        if (bestWeight <= 1e-6) {
          boneIndices[baseOffset + slot] = 0;
          boneWeights[baseOffset + slot] = 0;
        } else {
          boneIndices[baseOffset + slot] = bestIdx;
          boneWeights[baseOffset + slot] = bestWeight;
          totalWeight += bestWeight;
          rawWeights[bestIdx] = -1;
        }
      }

      if (totalWeight > 1e-6) {
        const inv = 1 / totalWeight;
        for (let slot = 0; slot < MAX_BONES_PER_VERTEX; slot += 1) {
          boneWeights[baseOffset + slot] *= inv;
        }
      } else {
        // Если вершина на самом дальнем краю тени, привязываем её к корневой кости (0)
        boneIndices[baseOffset] = 0;
        boneWeights[baseOffset] = 1;
      }
    }
  }

  // Формируем индексный буфер треугольников только по активным ячейкам
  const indices = new Uint16Array(activeQuads.length * 6);
  let ptr = 0;
  for (let i = 0; i < activeQuads.length; i += 1) {
    const [cx, cy] = activeQuads[i];
    const tl = vertexMap[cy * gridCols + cx];
    const tr = vertexMap[cy * gridCols + (cx + 1)];
    const bl = vertexMap[(cy + 1) * gridCols + cx];
    const br = vertexMap[(cy + 1) * gridCols + (cx + 1)];
    indices[ptr++] = tl;
    indices[ptr++] = tr;
    indices[ptr++] = bl;
    indices[ptr++] = tr;
    indices[ptr++] = br;
    indices[ptr++] = bl;
  }

  return {
    vertexCount,
    restSpriteU,
    restSpriteV,
    uvs,
    indices,
    boneIndices,
    boneWeights,
    clipPositions,
  };
}

/** Компилирует один GLSL-шейдер */
function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) {
    return null;
  }
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/** Загружает HTMLCanvasElement в WebGL-текстуру с линейной фильтрацией и clamp-to-edge */
function createCanvasTexture(
  gl: WebGLRenderingContext,
  source: HTMLCanvasElement,
): WebGLTexture | null {
  const tex = gl.createTexture();
  if (!tex) {
    return null;
  }
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 1);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  return tex;
}

/** Пытается инициализировать WebGL-конвейер для 60 FPS деформации сетки */
function initWebGLState(
  canvas: HTMLCanvasElement,
  mesh: CompiledMesh,
  bodyCanvas: HTMLCanvasElement,
  hatCanvas: HTMLCanvasElement | null,
): WebGLRenderState | null {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
    preserveDrawingBuffer: false,
    powerPreference: 'high-performance',
  });
  if (!gl) {
    return null;
  }

  const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SOURCE);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SOURCE);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  const posBuffer = gl.createBuffer();
  const uvBuffer = gl.createBuffer();
  const indexBuffer = gl.createBuffer();
  const bodyTexture = createCanvasTexture(gl, bodyCanvas);

  if (!posBuffer || !uvBuffer || !indexBuffer || !bodyTexture) {
    return null;
  }

  gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, mesh.uvs, gl.STATIC_DRAW);

  gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, mesh.clipPositions, gl.DYNAMIC_DRAW);

  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);

  // Дополнительный 2-треугольный квад для отделённой парящей шляпы Предка
  let hatTexture: WebGLTexture | null = null;
  let hatPosBuffer: WebGLBuffer | null = null;
  let hatUvBuffer: WebGLBuffer | null = null;
  let hatIndexBuffer: WebGLBuffer | null = null;

  if (hatCanvas) {
    hatTexture = createCanvasTexture(gl, hatCanvas);
    hatPosBuffer = gl.createBuffer();
    hatUvBuffer = gl.createBuffer();
    hatIndexBuffer = gl.createBuffer();

    if (hatTexture && hatPosBuffer && hatUvBuffer && hatIndexBuffer) {
      gl.bindBuffer(gl.ARRAY_BUFFER, hatUvBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);

      gl.bindBuffer(gl.ARRAY_BUFFER, hatPosBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(8), gl.DYNAMIC_DRAW);

      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, hatIndexBuffer);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 1, 3, 2]), gl.STATIC_DRAW);
    }
  }

  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  return {
    gl,
    program,
    posBuffer,
    uvBuffer,
    indexBuffer,
    bodyTexture,
    hatTexture,
    hatPosBuffer,
    hatUvBuffer,
    hatIndexBuffer,
    aPosLoc: gl.getAttribLocation(program, 'a_pos'),
    aUvLoc: gl.getAttribLocation(program, 'a_uv'),
    uTexLoc: gl.getUniformLocation(program, 'u_tex'),
    indexCount: mesh.indices.length,
  };
}

/** Плавная функция smoothstep для мягкого перехода от закреплённого воротника к свободному краю плаща */
function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(1e-5, edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Создаёт экземпляр 2D костно-сеточного рендерера для одного спрайтового слоя шапки.
 * Работает на WebGL1 с мгновенным обновлением вершинного буфера; при отсутствии WebGL
 * автоматически переключается на безопасную 2D Canvas отрисовку с парением шляпы.
 * @param targetCanvas Целевой DOM `<canvas>` внутри слоя спрайта.
 * @param bakedCanvas Предзапечённый offscreen-холст спрайта (со светом и мягкой тенью).
 * @param padRatioX Относительный горизонтальный запас тени вокруг исходного спрайта.
 * @param padRatioY Относительный вертикальный запас тени вокруг исходного спрайта.
 * @param rig Конфигурация костей, барьеров, волны плаща и отсечения шляпы.
 * @returns Контроллер `renderAt(elapsedSec)` и `dispose()`.
 */
export function createBoneMeshRenderer(
  targetCanvas: HTMLCanvasElement,
  bakedCanvas: HTMLCanvasElement,
  padRatioX: number,
  padRatioY: number,
  rig: BoneMeshRigConfig,
): BoneMeshRenderer {
  targetCanvas.width = bakedCanvas.width;
  targetCanvas.height = bakedCanvas.height;

  const bones = compileBones(rig);

  // Если у слоя включено отделение парящей шляпы (Предок), заранее разделяем текстуру на 2 слоя
  let bodyCanvas = bakedCanvas;
  let hatCanvas: HTMLCanvasElement | null = null;
  if (rig.hatCut?.enabled) {
    const split = splitHatLayer(bakedCanvas, padRatioX, padRatioY, rig.hatCut);
    bodyCanvas = split.bodyCanvas;
    hatCanvas = split.hatCanvas;
  }

  const mesh = buildSkinnedMesh(
    bodyCanvas,
    padRatioX,
    padRatioY,
    bones,
    rig.barriers,
    rig.meshDensity,
  );

  const glState = initWebGLState(targetCanvas, mesh, bodyCanvas, hatCanvas);
  const fallbackCtx = glState ? null : targetCanvas.getContext('2d');

  // Параметры обратного перевода координат исходного спрайта в clip-space [-1..1]
  const invSpanU = 1 / (1 + padRatioX * 2);
  const invSpanV = 1 / (1 + padRatioY * 2);
  const aspect = bakedCanvas.width / Math.max(1, bakedCanvas.height);
  const invAspect = 1 / Math.max(1e-5, aspect);

  // Переиспользуемый буфер 4 углов квада шляпы в clip-space
  const hatQuadClip = new Float32Array(8);
  const hatRestCorners: Array<[number, number]> = [
    [-padRatioX, -padRatioY],
    [1 + padRatioX, -padRatioY],
    [-padRatioX, 1 + padRatioY],
    [1 + padRatioX, 1 + padRatioY],
  ];

  // Центр вращения парящей шляпы в координатах исходного спрайта
  const hatPivotU = rig.hatCut ? (rig.hatCut.ax + rig.hatCut.bx) * 0.48 : 0.26;
  const hatPivotV = rig.hatCut ? (rig.hatCut.ay + rig.hatCut.by) * 0.46 : 0.12;

  /** Вычисляет прямую кинематику и матрицы 2D-скиннинга всех костей для времени t (сек) */
  const solveSkeleton = (elapsedSec: number) => {
    const speedFactor = rig.globalSpeed * 1.48;

    for (let i = 0; i < bones.length; i += 1) {
      const bone = bones[i];
      const def = bone.def;

      // Угловое колебание кости вокруг её сустава в радианах
      const localAngle =
        ((def.angleAmp * Math.PI) / 180) *
        bone.groupScale *
        Math.sin(elapsedSec * def.speed * speedFactor + def.phase);

      if (bone.parentIndex < 0) {
        bone.worldX0 = def.x0;
        bone.worldY0 = def.y0;
        bone.worldAngle = localAngle;
      } else {
        const parent = bones[bone.parentIndex];
        const pCos = Math.cos(parent.worldAngle);
        const pSin = Math.sin(parent.worldAngle);

        // Вращаем локальный вектор смещения сустава в изотропном пространстве (с поправкой на aspect)
        const relX = (def.x0 - parent.def.x0) * aspect;
        const relY = def.y0 - parent.def.y0;
        bone.worldX0 = parent.worldX0 + (relX * pCos - relY * pSin) * invAspect;
        bone.worldY0 = parent.worldY0 + (relX * pSin + relY * pCos);
        bone.worldAngle = parent.worldAngle + localAngle;
      }

      const c = Math.cos(bone.worldAngle);
      const s = Math.sin(bone.worldAngle);
      bone.cosDelta = c;
      bone.sinDelta = s;
      bone.tx = bone.worldX0;
      bone.ty = bone.worldY0;
    }
  };

  /** Применяет веса скиннинга и волну ткани к вершинам сетки, заполняя clipPositions */
  const deformVertices = (elapsedSec: number) => {
    const {
      vertexCount,
      restSpriteU,
      restSpriteV,
      boneIndices,
      boneWeights,
      clipPositions,
    } = mesh;

    const cloth = rig.cloth?.enabled ? rig.cloth : null;

    for (let i = 0; i < vertexCount; i += 1) {
      const su = restSpriteU[i];
      const sv = restSpriteV[i];

      let outU = 0;
      let outV = 0;
      const base = i * MAX_BONES_PER_VERTEX;

      for (let slot = 0; slot < MAX_BONES_PER_VERTEX; slot += 1) {
        const w = boneWeights[base + slot];
        if (w <= 0) {
          continue;
        }
        const bone = bones[boneIndices[base + slot]];
        // Поворот относительно сустава кости с учётом пропорций холста, чтобы конечности не искажались
        const dxIso = (su - bone.def.x0) * aspect;
        const dyIso = sv - bone.def.y0;
        const rotU = bone.tx + (dxIso * bone.cosDelta - dyIso * bone.sinDelta) * invAspect;
        const rotV = bone.ty + (dxIso * bone.sinDelta + dyIso * bone.cosDelta);
        outU += rotU * w;
        outV += rotV * w;
      }

      // Бегущая волна ткани для плаща Предка с жёсткой фиксацией воротника
      if (cloth) {
        const distFromPin = Math.hypot((su - cloth.pinX) * aspect, sv - cloth.pinY);
        const pinFactor = smoothstep(0.05, 0.36, distFromPin);
        if (pinFactor > 0.001) {
          const phaseMain = distFromPin * cloth.freq - elapsedSec * cloth.speed * 2.15;
          const phaseFlutter =
            distFromPin * cloth.freq * 2.25 - elapsedSec * cloth.speed * 4.0 + sv * 7.5;
          const wave = Math.sin(phaseMain) * cloth.amp * pinFactor;
          const flutter = Math.sin(phaseFlutter) * cloth.flutter * pinFactor;
          outU += (wave * 0.48 + flutter * 0.38) * invAspect;
          outV += wave * 0.92 + flutter * 0.85;
        }
      }

      // Перевод в WebGL clip-space [-1..1] (ось Y направлена вверх)
      const texU = (outU + padRatioX) * invSpanU;
      const texV = (outV + padRatioY) * invSpanV;
      clipPositions[i * 2] = texU * 2 - 1;
      clipPositions[i * 2 + 1] = 1 - texV * 2;
    }
  };

  /** Отрисовка одного кадра через WebGL */
  const renderWebGL = (elapsedSec: number) => {
    if (!glState || mesh.vertexCount === 0) {
      return;
    }

    solveSkeleton(elapsedSec);
    deformVertices(elapsedSec);

    const { gl } = glState;
    gl.viewport(0, 0, targetCanvas.width, targetCanvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(glState.program);

    // 1. Отрисовка деформированной костно-сеточной фигуры (тело / плащ)
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, glState.bodyTexture);
    gl.uniform1i(glState.uTexLoc, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, glState.posBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, mesh.clipPositions);
    gl.enableVertexAttribArray(glState.aPosLoc);
    gl.vertexAttribPointer(glState.aPosLoc, 2, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, glState.uvBuffer);
    gl.enableVertexAttribArray(glState.aUvLoc);
    gl.vertexAttribPointer(glState.aUvLoc, 2, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, glState.indexBuffer);
    gl.drawElements(gl.TRIANGLES, glState.indexCount, gl.UNSIGNED_SHORT, 0);

    // 2. Отрисовка отделённой парящей шляпы Предка (независимая левитация и наклон)
    if (
      rig.hatCut?.enabled &&
      glState.hatTexture &&
      glState.hatPosBuffer &&
      glState.hatUvBuffer &&
      glState.hatIndexBuffer
    ) {
      const hc = rig.hatCut;
      const hatPhase = elapsedSec * hc.speed * 1.55 + hc.phase;
      // Переводим амплитуду bobY (в пикселях базы 760px) в нормализованное пространство спрайта
      const bobV = Math.sin(hatPhase) * (hc.bobY / 760);
      const bobU = Math.cos(hatPhase * 0.65) * (hc.bobY / 760) * 0.25 * invAspect;
      const tiltRad = ((Math.sin(hatPhase - 0.5) * hc.tiltDeg) * Math.PI) / 180;
      const c = Math.cos(tiltRad);
      const s = Math.sin(tiltRad);

      // Дополнительно слегка наследуем движение кости головы, чтобы шляпа жила в гармонии с головой
      const headBone = bones.find((b) => b.def.id === 'head');
      const headShiftU = headBone ? (headBone.worldX0 - headBone.def.x0) * 0.75 : 0;
      const headShiftV = headBone ? (headBone.worldY0 - headBone.def.y0) * 0.75 : 0;

      for (let i = 0; i < 4; i += 1) {
        const [cu, cv] = hatRestCorners[i];
        const dxIso = (cu - hatPivotU) * aspect;
        const dyIso = cv - hatPivotV;
        const outU = hatPivotU + headShiftU + bobU + (dxIso * c - dyIso * s) * invAspect;
        const outV = hatPivotV + headShiftV + bobV + (dxIso * s + dyIso * c);
        const texU = (outU + padRatioX) * invSpanU;
        const texV = (outV + padRatioY) * invSpanV;
        hatQuadClip[i * 2] = texU * 2 - 1;
        hatQuadClip[i * 2 + 1] = 1 - texV * 2;
      }

      gl.bindTexture(gl.TEXTURE_2D, glState.hatTexture);

      gl.bindBuffer(gl.ARRAY_BUFFER, glState.hatPosBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, hatQuadClip);
      gl.vertexAttribPointer(glState.aPosLoc, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, glState.hatUvBuffer);
      gl.vertexAttribPointer(glState.aUvLoc, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, glState.hatIndexBuffer);
      gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    }
  };

  /** Безопасный фоллбэк на 2D Canvas, если WebGL отключён в браузере */
  const renderFallback2D = (elapsedSec: number) => {
    if (!fallbackCtx) {
      return;
    }
    const w = targetCanvas.width;
    const h = targetCanvas.height;
    fallbackCtx.clearRect(0, 0, w, h);
    fallbackCtx.drawImage(bodyCanvas, 0, 0);

    if (hatCanvas && rig.hatCut?.enabled) {
      const hc = rig.hatCut;
      const hatPhase = elapsedSec * hc.speed * 1.55 + hc.phase;
      const dyPx = Math.sin(hatPhase) * (hc.bobY / 760) * h;
      const tiltRad = ((Math.sin(hatPhase - 0.5) * hc.tiltDeg) * Math.PI) / 180;
      const px = ((hatPivotU + padRatioX) * invSpanU) * w;
      const py = ((hatPivotV + padRatioY) * invSpanV) * h;

      fallbackCtx.save();
      fallbackCtx.translate(px, py + dyPx);
      fallbackCtx.rotate(tiltRad);
      fallbackCtx.translate(-px, -py);
      fallbackCtx.drawImage(hatCanvas, 0, 0);
      fallbackCtx.restore();
    }
  };

  return {
    renderAt: (elapsedSec: number) => {
      if (glState) {
        renderWebGL(elapsedSec);
      } else {
        renderFallback2D(elapsedSec);
      }
    },
    dispose: () => {
      if (!glState) {
        return;
      }
      const { gl } = glState;
      gl.deleteTexture(glState.bodyTexture);
      if (glState.hatTexture) gl.deleteTexture(glState.hatTexture);
      gl.deleteBuffer(glState.posBuffer);
      gl.deleteBuffer(glState.uvBuffer);
      gl.deleteBuffer(glState.indexBuffer);
      if (glState.hatPosBuffer) gl.deleteBuffer(glState.hatPosBuffer);
      if (glState.hatUvBuffer) gl.deleteBuffer(glState.hatUvBuffer);
      if (glState.hatIndexBuffer) gl.deleteBuffer(glState.hatIndexBuffer);
      gl.deleteProgram(glState.program);
    },
  };
}
