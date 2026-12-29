/**
 * Высокопроизводительный рендерер деформированных 2D Bone-Mesh сеток для HTML5 Canvas.
 * Основной контур использует WebGL (бесшовная билинейная фильтрация текстурированных треугольников
 * с корректным смешиванием альфа-канала и нулевой нагрузкой на CPU).
 * При отсутствии WebGL автоматически переключается на аффинный 2D-Canvas фолбэк.
 */
import type { SkinnedSpriteMesh } from './boneMeshGeometry';
import type { LayerFloatingPose } from './boneMeshKinematics';

/** Описание отдельного жёсткого спрайтового острова (например, отделённой шляпы Предка) */
export interface RigidIslandSprite {
  /** Источник текстуры острова */
  textureSource: HTMLCanvasElement;
  /** Прозрачность острова (0..1) */
  opacity: number;
}

/** Параметры отрисовки жёсткого острова на текущем кадре */
export interface RigidIslandDrawParams {
  /** Базовая трансформация парения фигуры */
  basePose: LayerFloatingPose;
  /** Дополнительное локальное смещение острова по X (в долях ширины холста) */
  localOffsetU: number;
  /** Дополнительное локальное смещение острова по Y (в долях высоты холста) */
  localOffsetV: number;
  /** Дополнительный локальный поворот острова вокруг собственного центра масс (рад) */
  localRotationRad: number;
  /** Собственный центр масс острова (0..1) */
  islandPivot: { u: number; v: number };
}

/** Унифицированный интерфейс рендерера персонажа (WebGL или 2D Canvas fallback) */
export interface BoneMeshCanvasRenderer {
  /** Поле безопасного выхода за границы [0..1] в долях размера спрайта (например, 0.08 = 8% с каждой стороны) */
  readonly bleed: number;
  /** Начинает новый кадр и очищает цветовой буфер холста */
  beginFrame: (width: number, height: number) => void;
  /** Отрисовывает деформированную костную сетку слоя */
  drawSkinnedMesh: (meshId: string, mesh: SkinnedSpriteMesh, opacity: number) => void;
  /** Отрисовывает независимый жёсткий остров (парящую шляпу Предка) */
  drawRigidIsland: (
    islandId: string,
    sprite: RigidIslandSprite,
    aspect: number,
    params: RigidIslandDrawParams,
  ) => void;
  /** Освобождает GPU-буферы и текстуры при размонтировании компонента */
  dispose: () => void;
}

const VERTEX_SHADER_SRC = `
attribute vec2 aPosition;
attribute vec2 aTexCoord;
uniform float uBleed;
varying vec2 vTexCoord;

void main() {
  float span = 1.0 + 2.0 * uBleed;
  vec2 normPos = (aPosition + vec2(uBleed)) / span;
  // Переводим нормализованные экранные координаты (ось Y вниз) в clip-space [-1..1]
  vec2 clip = vec2(normPos.x * 2.0 - 1.0, 1.0 - normPos.y * 2.0);
  gl_Position = vec4(clip, 0.0, 1.0);
  vTexCoord = aTexCoord;
}
`;

const FRAGMENT_SHADER_SRC = `
precision mediump float;
varying vec2 vTexCoord;
uniform sampler2D uTexture;
uniform float uOpacity;

void main() {
  vec4 texColor = texture2D(uTexture, vTexCoord);
  float outAlpha = texColor.a * uOpacity;
  // Premultiplied alpha исключает тёмные ореолы вокруг мягкого свечения ладони и шерсти
  gl_FragColor = vec4(texColor.rgb * outAlpha, outAlpha);
}
`;

/**
 * Компилирует отдельный WebGL-шейдер и проверяет статус компиляции.
 * @param gl Контекст WebGL.
 * @param type Тип шейдера (VERTEX_SHADER или FRAGMENT_SHADER).
 * @param source Исходный код GLSL.
 * @returns Скомпилированный WebGLShader или null при ошибке.
 */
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

/** Внутренний кэш GPU-ресурсов одного меш-слоя */
interface GlMeshResources {
  texture: WebGLTexture;
  posBuffer: WebGLBuffer;
  uvBuffer: WebGLBuffer;
  indexBuffer: WebGLBuffer;
  indexCount: number;
}

/** Внутренний кэш GPU-ресурсов жёсткого четырёхугольника шляпы */
interface GlQuadResources {
  texture: WebGLTexture;
  posBuffer: WebGLBuffer;
  uvBuffer: WebGLBuffer;
  quadPositions: Float32Array;
}

/**
 * Создаёт WebGL-реализацию рендерера костной сетки на переданном холсте.
 * @param canvas Целевой HTMLCanvasElement.
 * @returns Экземпляр рендерера или null, если WebGL недоступен.
 */
function createWebGlBoneMeshRenderer(
  canvas: HTMLCanvasElement,
  bleed: number,
): BoneMeshCanvasRenderer | null {
  const gl = (canvas.getContext('webgl', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  }) ||
    canvas.getContext('experimental-webgl', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
    })) as WebGLRenderingContext | null;

  if (!gl) {
    return null;
  }

  const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
  if (!vs || !fs) {
    return null;
  }

  const program = gl.createProgram();
  if (!program) {
    return null;
  }
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  const aPositionLoc = gl.getAttribLocation(program, 'aPosition');
  const aTexCoordLoc = gl.getAttribLocation(program, 'aTexCoord');
  const uBleedLoc = gl.getUniformLocation(program, 'uBleed');
  const uTextureLoc = gl.getUniformLocation(program, 'uTexture');
  const uOpacityLoc = gl.getUniformLocation(program, 'uOpacity');

  const meshCache = new Map<string, GlMeshResources>();
  const quadCache = new Map<string, GlQuadResources>();

  const uploadTexture = (source: HTMLCanvasElement): WebGLTexture | null => {
    const tex = gl.createTexture();
    if (!tex) {
      return null;
    }
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    return tex;
  };

  const getOrCreateMeshResources = (
    meshId: string,
    mesh: SkinnedSpriteMesh,
  ): GlMeshResources | null => {
    const cached = meshCache.get(meshId);
    if (cached) {
      return cached;
    }

    const texture = uploadTexture(mesh.textureSource);
    const posBuffer = gl.createBuffer();
    const uvBuffer = gl.createBuffer();
    const indexBuffer = gl.createBuffer();
    if (!texture || !posBuffer || !uvBuffer || !indexBuffer) {
      return null;
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.uvs, gl.STATIC_DRAW);

    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.deformedUvs, gl.DYNAMIC_DRAW);

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);

    const res: GlMeshResources = {
      texture,
      posBuffer,
      uvBuffer,
      indexBuffer,
      indexCount: mesh.indices.length,
    };
    meshCache.set(meshId, res);
    return res;
  };

  const getOrCreateQuadResources = (
    islandId: string,
    sprite: RigidIslandSprite,
  ): GlQuadResources | null => {
    const cached = quadCache.get(islandId);
    if (cached) {
      return cached;
    }

    const texture = uploadTexture(sprite.textureSource);
    const posBuffer = gl.createBuffer();
    const uvBuffer = gl.createBuffer();
    if (!texture || !posBuffer || !uvBuffer) {
      return null;
    }

    const quadUvs = new Float32Array([
      0, 0,
      1, 0,
      0, 1,
      0, 1,
      1, 0,
      1, 1,
    ]);
    const quadPositions = new Float32Array(12);

    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, quadUvs, gl.STATIC_DRAW);

    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, quadPositions, gl.DYNAMIC_DRAW);

    const res: GlQuadResources = {
      texture,
      posBuffer,
      uvBuffer,
      quadPositions,
    };
    quadCache.set(islandId, res);
    return res;
  };

  return {
    bleed,

    beginFrame(width: number, height: number) {
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      // Режим смешивания для premultiplied alpha выхода фрагментного шейдера
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(program);
      gl.uniform1f(uBleedLoc, bleed);
    },

    drawSkinnedMesh(meshId: string, mesh: SkinnedSpriteMesh, opacity: number) {
      const res = getOrCreateMeshResources(meshId, mesh);
      if (!res) {
        return;
      }

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, res.texture);
      gl.uniform1i(uTextureLoc, 0);
      gl.uniform1f(uOpacityLoc, opacity);

      gl.bindBuffer(gl.ARRAY_BUFFER, res.posBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, mesh.deformedUvs);
      gl.enableVertexAttribArray(aPositionLoc);
      gl.vertexAttribPointer(aPositionLoc, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, res.uvBuffer);
      gl.enableVertexAttribArray(aTexCoordLoc);
      gl.vertexAttribPointer(aTexCoordLoc, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, res.indexBuffer);
      gl.drawElements(gl.TRIANGLES, res.indexCount, gl.UNSIGNED_SHORT, 0);
    },

    drawRigidIsland(
      islandId: string,
      sprite: RigidIslandSprite,
      aspect: number,
      params: RigidIslandDrawParams,
    ) {
      const res = getOrCreateQuadResources(islandId, sprite);
      if (!res) {
        return;
      }

      const invAspect = 1 / Math.max(1e-5, aspect);
      const localCos = Math.cos(params.localRotationRad);
      const localSin = Math.sin(params.localRotationRad);
      const baseCos = Math.cos(params.basePose.rotationRad);
      const baseSin = Math.sin(params.basePose.rotationRad);

      const hatPivX = params.islandPivot.u * aspect;
      const hatPivY = params.islandPivot.v;
      const basePivX = params.basePose.pivotU * aspect;
      const basePivY = params.basePose.pivotV;

      const corners = [
        [0, 0],
        [1, 0],
        [0, 1],
        [0, 1],
        [1, 0],
        [1, 1],
      ];

      for (let i = 0; i < 6; i += 1) {
        const cu = corners[i][0] * aspect;
        const cv = corners[i][1];

        // 1. Локальный наклон и всплытие шляпы вокруг собственного центра масс
        const lx = cu - hatPivX;
        const ly = cv - hatPivY;
        const afterLocalX =
          hatPivX + (lx * localCos - ly * localSin) + params.localOffsetU * aspect;
        const afterLocalY =
          hatPivY + (lx * localSin + ly * localCos) + params.localOffsetV;

        // 2. Общее парение фигуры Предка вокруг pivot фигуры
        const bx = afterLocalX - basePivX;
        const by = afterLocalY - basePivY;
        const finalX =
          basePivX + (bx * baseCos - by * baseSin) + params.basePose.offsetU * aspect;
        const finalY =
          basePivY + (bx * baseSin + by * baseCos) + params.basePose.offsetV;

        res.quadPositions[i * 2] = finalX * invAspect;
        res.quadPositions[i * 2 + 1] = finalY;
      }

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, res.texture);
      gl.uniform1i(uTextureLoc, 0);
      gl.uniform1f(uOpacityLoc, sprite.opacity);

      gl.bindBuffer(gl.ARRAY_BUFFER, res.posBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, res.quadPositions);
      gl.enableVertexAttribArray(aPositionLoc);
      gl.vertexAttribPointer(aPositionLoc, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, res.uvBuffer);
      gl.enableVertexAttribArray(aTexCoordLoc);
      gl.vertexAttribPointer(aTexCoordLoc, 2, gl.FLOAT, false, 0, 0);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    },

    dispose() {
      meshCache.forEach((res) => {
        gl.deleteTexture(res.texture);
        gl.deleteBuffer(res.posBuffer);
        gl.deleteBuffer(res.uvBuffer);
        gl.deleteBuffer(res.indexBuffer);
      });
      meshCache.clear();
      quadCache.forEach((res) => {
        gl.deleteTexture(res.texture);
        gl.deleteBuffer(res.posBuffer);
        gl.deleteBuffer(res.uvBuffer);
      });
      quadCache.clear();
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    },
  };
}

/**
 * Создаёт резервный 2D-Canvas рендерер текстурированной треугольной сетки на случай,
 * если в окружении пользователя аппаратный WebGL отключён.
 * @param canvas Целевой HTMLCanvasElement.
 * @returns Экземпляр рендерера на базе CanvasRenderingContext2D.
 */
function createCanvas2dFallbackRenderer(
  canvas: HTMLCanvasElement,
  bleed: number,
): BoneMeshCanvasRenderer {
  const ctx = canvas.getContext('2d');
  const span = 1 + 2 * bleed;

  return {
    bleed,

    beginFrame(width: number, height: number) {
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      ctx?.clearRect(0, 0, width, height);
    },

    drawSkinnedMesh(_meshId: string, mesh: SkinnedSpriteMesh, opacity: number) {
      if (!ctx) {
        return;
      }
      const cw = canvas.width;
      const ch = canvas.height;
      const tw = mesh.textureWidth;
      const th = mesh.textureHeight;
      const { indices, uvs, deformedUvs, textureSource } = mesh;

      ctx.save();
      ctx.globalAlpha = opacity;

      for (let t = 0; t < indices.length; t += 3) {
        const i0 = indices[t];
        const i1 = indices[t + 1];
        const i2 = indices[t + 2];

        const x0 = ((deformedUvs[i0 * 2] + bleed) / span) * cw;
        const y0 = ((deformedUvs[i0 * 2 + 1] + bleed) / span) * ch;
        const x1 = ((deformedUvs[i1 * 2] + bleed) / span) * cw;
        const y1 = ((deformedUvs[i1 * 2 + 1] + bleed) / span) * ch;
        const x2 = ((deformedUvs[i2 * 2] + bleed) / span) * cw;
        const y2 = ((deformedUvs[i2 * 2 + 1] + bleed) / span) * ch;

        const sx0 = uvs[i0 * 2] * tw;
        const sy0 = uvs[i0 * 2 + 1] * th;
        const sx1 = uvs[i1 * 2] * tw;
        const sy1 = uvs[i1 * 2 + 1] * th;
        const sx2 = uvs[i2 * 2] * tw;
        const sy2 = uvs[i2 * 2 + 1] * th;

        const denom = sx0 * (sy1 - sy2) - sy0 * (sx1 - sx2) + (sx1 * sy2 - sx2 * sy1);
        if (Math.abs(denom) < 1e-5) {
          continue;
        }
        const invDenom = 1 / denom;

        const a = (x0 * (sy1 - sy2) - sy0 * (x1 - x2) + (x1 * sy2 - x2 * sy1)) * invDenom;
        const b = (y0 * (sy1 - sy2) - sy0 * (y1 - y2) + (y1 * sy2 - y2 * sy1)) * invDenom;
        const c = (sx0 * (x1 - x2) - x0 * (sx1 - sx2) + (sx1 * x2 - sx2 * x1)) * invDenom;
        const d = (sx0 * (y1 - y2) - y0 * (sx1 - sx2) + (sx1 * y2 - sx2 * y1)) * invDenom;
        const e =
          (sx0 * (sy1 * x2 - sy2 * x1) -
            sy0 * (sx1 * x2 - sx2 * x1) +
            x0 * (sx1 * sy2 - sx2 * sy1)) *
          invDenom;
        const f =
          (sx0 * (sy1 * y2 - sy2 * y1) -
            sy0 * (sx1 * y2 - sx2 * y1) +
            y0 * (sx1 * sy2 - sx2 * sy1)) *
          invDenom;

        // Микро-расширение контура треугольника от его центроида устраняет 1px зазоры антиалиасинга в 2D Canvas
        const cx = (x0 + x1 + x2) / 3;
        const cy = (y0 + y1 + y2) / 3;
        const expand = (px: number, py: number) => {
          const dx = px - cx;
          const dy = py - cy;
          const len = Math.hypot(dx, dy) || 1;
          return [px + (dx / len) * 0.45, py + (dy / len) * 0.45] as const;
        };
        const [ex0, ey0] = expand(x0, y0);
        const [ex1, ey1] = expand(x1, y1);
        const [ex2, ey2] = expand(x2, y2);

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(ex0, ey0);
        ctx.lineTo(ex1, ey1);
        ctx.lineTo(ex2, ey2);
        ctx.closePath();
        ctx.clip();
        ctx.transform(a, b, c, d, e, f);
        ctx.drawImage(textureSource, 0, 0);
        ctx.restore();
      }

      ctx.restore();
    },

    drawRigidIsland(
      _islandId: string,
      sprite: RigidIslandSprite,
      _aspect: number,
      params: RigidIslandDrawParams,
    ) {
      if (!ctx) {
        return;
      }
      const cw = canvas.width;
      const ch = canvas.height;
      const innerW = cw / span;
      const innerH = ch / span;

      ctx.save();
      ctx.globalAlpha = sprite.opacity;
      ctx.translate((bleed / span) * cw, (bleed / span) * ch);
      ctx.translate(
        (params.basePose.pivotU + params.basePose.offsetU) * innerW,
        (params.basePose.pivotV + params.basePose.offsetV) * innerH,
      );
      ctx.rotate(params.basePose.rotationRad);
      ctx.translate(-params.basePose.pivotU * innerW, -params.basePose.pivotV * innerH);

      ctx.translate(
        (params.islandPivot.u + params.localOffsetU) * innerW,
        (params.islandPivot.v + params.localOffsetV) * innerH,
      );
      ctx.rotate(params.localRotationRad);
      ctx.translate(-params.islandPivot.u * innerW, -params.islandPivot.v * innerH);

      ctx.drawImage(sprite.textureSource, 0, 0, innerW, innerH);
      ctx.restore();
    },

    dispose() {
      // 2D контекст не требует ручного освобождения GPU-буферов
    },
  };
}

/**
 * Инициализирует оптимальный рендерер костной сетки для заданного HTMLCanvasElement
 * (приоритетно WebGL с автоматическим фолбэком на Canvas 2D).
 * @param canvas Элемент <canvas> персонажа шапки.
 * @returns Унифицированный рендерер BoneMeshCanvasRenderer.
 */
export function createBoneMeshRenderer(
  canvas: HTMLCanvasElement,
  bleed = 0.08,
): BoneMeshCanvasRenderer {
  return (
    createWebGlBoneMeshRenderer(canvas, bleed) ??
    createCanvas2dFallbackRenderer(canvas, bleed)
  );
}
