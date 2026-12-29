/**
 * Процедурно анимируемый костно-сеточный риг из трёх спрайтовых слоёв сборной шапки crownvetch:
 * - два слоя Предка Вязеля слева: плащ (8 костей + бегущая волна ткани с запаздыванием)
 *   и основная фигура (17 костей + независимая левитирующая шляпа);
 * - увеличенный спрайт Лин Вэя (Вязеля) справа (17 костей + 3 барьера швов для рук, хвоста,
 *   рубашки, шерсти и ног) с процедурно запечённым холодным контурным светом и ледяным ореолом кисти.
 * Освещение и мягкие тени запекаются один раз в offscreen-холст при загрузке,
 * а покадровая костная деформация и парение выполняются в едином 60 FPS цикле шапки (WebGL + GPU transform).
 */
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { HEADER_BONE_RIGS } from '../../data/headerBoneRigs';
import {
  HEADER_SPRITE_LAYERS,
  type HeaderSpriteLayerConfig,
} from '../../data/headerConfig';
import { resolveAssetUrl } from '../../utils/assetUrl';
import {
  createBoneMeshRenderer,
  type BoneMeshRenderer,
} from '../../utils/headerBoneMeshEngine';
import {
  ANCESTOR_BAKED_SHADOW_CONFIG,
  VYAZEL_PROCEDURAL_LIGHTING,
  bakeLitSpriteCanvas,
} from '../../utils/headerSpriteLighting';

/** Императивный интерфейс обновления рига из единого цикла requestAnimationFrame шапки */
export interface HeaderCharacterRigHandle {
  /** Обновляет скелетные сетки (WebGL) и GPU-трансформации парения всех трёх слоёв для времени t (сек) */
  renderAt: (elapsedSec: number) => void;
}

/** Свойства процедурного костно-сеточного рига трёх спрайтов шапки */
export interface HeaderCharacterRigProps {
  /** Ссылка на контейнер шапки для мягкого параллакс-отклика от указателя мыши */
  stageRef: React.RefObject<HTMLDivElement | null>;
  /** Необязательный флаг подсветки контрольных точек анимации (по умолчанию выключен) */
  showControlPoints?: boolean;
}

/** Геометрия отступов запечённого холста для пиксельно-точного совмещения со спрайтом */
interface MeshInsetState {
  padRatioX: number;
  padRatioY: number;
}

/** Свойства одного скелетно-анимируемого спрайтового слоя */
interface SkinnedLitSpriteProps {
  /** Конфигурация слоя спрайта */
  layer: HeaderSpriteLayerConfig;
  /** Регистрация готового WebGL-рендерера сетки в родительском цикле кадров */
  onRendererChange: (renderer: BoneMeshRenderer | null) => void;
}

/**
 * Загружает WebP-спрайт, однократно запекает процедурное освещение и мягкую тень,
 * а затем передаёт текстуру в 2D костно-сеточный WebGL-рендерер (BoneMesh).
 * До готовности WebGL-слоя без мерцания показывает исходный WebP.
 * @param props Конфигурация слоя и колбэк регистрации рендерера.
 * @returns JSX-разметка холста скелетной анимации и вспомогательного свечения руки.
 */
function SkinnedLitSprite({ layer, onRendererChange }: SkinnedLitSpriteProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [meshInset, setMeshInset] = useState<MeshInsetState | null>(null);
  const resolvedSrc = layer.src ? resolveAssetUrl(layer.src) : null;

  useEffect(() => {
    if (!resolvedSrc) {
      return undefined;
    }

    let cancelled = false;
    let renderer: BoneMeshRenderer | null = null;

    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (cancelled || !canvasRef.current) {
        return;
      }

      const lightingConfig =
        layer.proceduralLighting === 'vyazel-center-rim'
          ? VYAZEL_PROCEDURAL_LIGHTING
          : ANCESTOR_BAKED_SHADOW_CONFIG;
      const maxDim = layer.id === 'ancestor-secondary' ? 920 : 1080;
      const baked = bakeLitSpriteCanvas(img, lightingConfig, maxDim);

      const rigConfig = HEADER_BONE_RIGS[layer.id];
      renderer = createBoneMeshRenderer(
        canvasRef.current,
        baked.canvas,
        baked.padRatioX,
        baked.padRatioY,
        rigConfig,
      );

      // Сразу рисуем стартовый кадр, чтобы даже при prefers-reduced-motion спрайт был виден с запечённым светом
      renderer.renderAt(0);
      onRendererChange(renderer);
      setMeshInset({
        padRatioX: baked.padRatioX,
        padRatioY: baked.padRatioY,
      });
    };

    img.src = resolvedSrc;

    return () => {
      cancelled = true;
      onRendererChange(null);
      if (renderer) {
        renderer.dispose();
        renderer = null;
      }
    };
  }, [layer.id, layer.proceduralLighting, onRendererChange, resolvedSrc]);

  if (!resolvedSrc) {
    return null;
  }

  // Компенсируем технологический запас тени/ореола, чтобы поза, pivot и кости совпадали 1:1
  const insetStyle = meshInset
    ? {
        left: `${(-meshInset.padRatioX * 100).toFixed(2)}%`,
        top: `${(-meshInset.padRatioY * 100).toFixed(2)}%`,
        width: `${((1 + meshInset.padRatioX * 2) * 100).toFixed(2)}%`,
        height: `${((1 + meshInset.padRatioY * 2) * 100).toFixed(2)}%`,
      }
    : undefined;

  return (
    <>
      {/* Плавный фоллбэк до первого готового кадра WebGL-сетки */}
      {!meshInset && (
        <img
          src={resolvedSrc}
          alt={layer.label}
          className="blog-header-sprite__image"
          decoding="async"
          loading="eager"
          draggable={false}
        />
      )}

      {/* Интерактивный WebGL-холст 2D костно-сеточной анимации спрайта */}
      <canvas
        ref={canvasRef}
        className={`blog-header-sprite__canvas ${
          meshInset ? 'blog-header-sprite__canvas--ready' : ''
        }`}
        style={insetStyle}
        role="img"
        aria-label={layer.label}
      />

      {/* Живой мягко дышащий ледяной ореол на вытянутой кисти Лин Вэя (синхронизирован со светом Предка) */}
      {layer.proceduralLighting === 'vyazel-center-rim' && (
        <span className="blog-header-sprite__hand-aura" aria-hidden="true" />
      )}
    </>
  );
}

/**
 * Рендерит три костно-анимируемых спрайтовых слоя персонажей сборной шапки.
 * Управляется из единого кадрового цикла BlogAnimatedHeader через императивный ref.
 */
export const HeaderCharacterRig = forwardRef<HeaderCharacterRigHandle, HeaderCharacterRigProps>(
  function HeaderCharacterRig({ stageRef, showControlPoints = false }, ref) {
    const layerRefs = useRef<Array<HTMLDivElement | null>>([]);
    const meshRenderersRef = useRef<Array<BoneMeshRenderer | null>>([null, null, null]);
    const pointerTargetRef = useRef({ x: 0, y: 0 });
    const pointerCurrentRef = useRef({ x: 0, y: 0 });

    // Стабильные регистраторы для каждого из 3 слоёв, чтобы не пересоздавать WebGL-контексты при ре-рендере
    const registerCloakRenderer = useCallback((renderer: BoneMeshRenderer | null) => {
      meshRenderersRef.current[0] = renderer;
    }, []);
    const registerAncestorRenderer = useCallback((renderer: BoneMeshRenderer | null) => {
      meshRenderersRef.current[1] = renderer;
    }, []);
    const registerVyazelRenderer = useCallback((renderer: BoneMeshRenderer | null) => {
      meshRenderersRef.current[2] = renderer;
    }, []);

    const rendererRegistrars = [
      registerCloakRenderer,
      registerAncestorRenderer,
      registerVyazelRenderer,
    ];

    // Отслеживаем мягкий параллакс от указателя без запуска отдельного rAF-цикла
    useEffect(() => {
      const stageNode = stageRef.current;
      if (!stageNode) {
        return undefined;
      }

      const handlePointerMove = (event: PointerEvent) => {
        const rect = stageNode.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) {
          return;
        }
        const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
        const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
        pointerTargetRef.current.x = Math.max(-1, Math.min(1, nx));
        pointerTargetRef.current.y = Math.max(-1, Math.min(1, ny));
      };

      const handlePointerLeave = () => {
        pointerTargetRef.current.x = 0;
        pointerTargetRef.current.y = 0;
      };

      stageNode.addEventListener('pointermove', handlePointerMove, { passive: true });
      stageNode.addEventListener('pointerleave', handlePointerLeave);

      return () => {
        stageNode.removeEventListener('pointermove', handlePointerMove);
        stageNode.removeEventListener('pointerleave', handlePointerLeave);
      };
    }, [stageRef]);

    useImperativeHandle(ref, () => ({
      renderAt: (elapsedSec: number) => {
        // Плавное сглаживание смещения указателя для невесомого параллакса
        pointerCurrentRef.current.x +=
          (pointerTargetRef.current.x - pointerCurrentRef.current.x) * 0.06;
        pointerCurrentRef.current.y +=
          (pointerTargetRef.current.y - pointerCurrentRef.current.y) * 0.06;

        for (let i = 0; i < HEADER_SPRITE_LAYERS.length; i += 1) {
          const layer = HEADER_SPRITE_LAYERS[i];
          const node = layerRefs.current[i];

          // 1. Обновляем 2D скелетную сетку (кости, барьеры, волну плаща и парящую шляпу)
          meshRenderersRef.current[i]?.renderAt(elapsedSec);

          if (!node) {
            continue;
          }

          // 2. Накладываем общее невесомое парение, покачивание, дыхание и параллакс слоя
          const m = layer.motion;
          const floatPhase = (elapsedSec * Math.PI * 2) / m.floatPeriodSec + m.phaseRad;
          const swayPhase = (elapsedSec * Math.PI * 2) / m.swayPeriodSec + m.phaseRad * 1.15;

          const tx =
            Math.sin(floatPhase * 0.5 + Math.PI * 0.5) * m.floatAmpX +
            pointerCurrentRef.current.x * m.parallaxStrength;
          const ty =
            Math.sin(floatPhase) * m.floatAmpY +
            pointerCurrentRef.current.y * (m.parallaxStrength * 0.65);
          const rotDeg = Math.sin(swayPhase - 0.55) * m.swayDeg;
          const scale = 1 + Math.sin(floatPhase * 1.1 + 0.6) * m.breathAmp;

          node.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(${rotDeg.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        }
      },
    }));

    return (
      <div className="blog-header-rig" aria-label="Персонажи сборной шапки">
        {HEADER_SPRITE_LAYERS.map((layer, idx) => (
          <div
            key={layer.id}
            ref={(el) => {
              layerRefs.current[idx] = el;
            }}
            className={`blog-header-sprite blog-header-sprite--${layer.characterId} blog-header-sprite--${layer.id}`}
            data-sprite-layer={layer.id}
            data-character={layer.characterId}
            style={{
              left: `${layer.leftPercent}%`,
              top: `${layer.topPercent}%`,
              width: `${layer.widthPercent}%`,
              height: `${layer.heightPercent}%`,
              zIndex: layer.zIndex,
              transformOrigin: `${layer.pivot.xPercent}% ${layer.pivot.yPercent}%`,
            }}
          >
            <SkinnedLitSprite
              layer={layer}
              onRendererChange={rendererRegistrars[idx]}
            />

            {showControlPoints &&
              layer.controlPoints.map((point) => (
                <span
                  key={point.id}
                  className="blog-header-sprite__point"
                  style={{ left: `${point.xPercent}%`, top: `${point.yPercent}%` }}
                  title={`${layer.id} · ${point.id}`}
                  aria-hidden="true"
                />
              ))}
          </div>
        ))}
      </div>
    );
  },
);
