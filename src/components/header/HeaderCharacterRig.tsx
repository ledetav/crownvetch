/**
 * Костно-сеточный (2D Bone-Mesh) риг персонажей сборной анимированной шапки блога:
 * - слева: Предок Вязеля (Лин Сюань) — двухслойный PNG-риг (плащ с бегущей волной ткани позади +
 *   основное тело с 17 костями и отделённой парящей шляпой сверху);
 * - справа: Лин Вэй (Сам Вязель) — PNG-риг с 17 костями и 3 барьерами швов, тянущийся навстречу через вихрь.
 * Также обрабатывает плавный параллакс-отклик обоих персонажей на движение курсора по области шапки.
 */
import { useEffect, useRef } from 'react';
import { ANCESTOR_BONE_RIG, VYAZEL_BONE_RIG } from '../../data/headerBoneRigs';
import {
  HEADER_SPRITE_LAYERS,
  type HeaderSpriteLayerConfig,
} from '../../data/headerConfig';
import type { HeaderCharacterBoneRig } from '../../types/headerBoneMesh';
import { HeaderBoneMeshCanvas } from './HeaderBoneMeshCanvas';

/** Свойства процедурного рига персонажей шапки */
export interface HeaderCharacterRigProps {
  /** Ссылка на контейнер шапки для мягкого параллакс-отклика от указателя мыши */
  stageRef: React.RefObject<HTMLDivElement | null>;
  /** Необязательный флаг подсветки контрольных точек анимации (по умолчанию выключен) */
  showControlPoints?: boolean;
}

/** Конфигурация размещения одного сводного костного холста персонажа на сцене 1280×720 */
interface CharacterStagePlacement {
  id: 'ancestor' | 'vyazel';
  rig: HeaderCharacterBoneRig;
  layerConfig: HeaderSpriteLayerConfig;
  phaseOffsetSec: number;
}

/**
 * Извлекает базовый геометрический слот персонажа из HEADER_SPRITE_LAYERS и связывает его с костным ригом.
 * @returns Упорядоченный список персонажей сцены (Предок слева и Лин Вэй справа).
 */
function getCharacterPlacements(): CharacterStagePlacement[] {
  const ancestorMain =
    HEADER_SPRITE_LAYERS.find((item) => item.id === 'ancestor-main') ??
    HEADER_SPRITE_LAYERS[0];
  const vyazelMain =
    HEADER_SPRITE_LAYERS.find((item) => item.id === 'vyazel-main') ??
    HEADER_SPRITE_LAYERS[HEADER_SPRITE_LAYERS.length - 1];

  return [
    {
      id: 'ancestor',
      rig: ANCESTOR_BONE_RIG,
      layerConfig: ancestorMain,
      phaseOffsetSec: 0,
    },
    {
      id: 'vyazel',
      rig: VYAZEL_BONE_RIG,
      layerConfig: vyazelMain,
      phaseOffsetSec: 1.65,
    },
  ];
}

const CHARACTER_PLACEMENTS = getCharacterPlacements();

/**
 * Рендерит костно-сеточные холсты Предка Вязеля (слева) и Лин Вэя (справа) в пространстве шапки.
 * @param props Ссылка на корневой контейнер шапки для параллакса и опция отображения контрольных точек.
 * @returns JSX-разметка слоя персонажей шапки.
 */
export function HeaderCharacterRig({
  stageRef,
  showControlPoints = false,
}: HeaderCharacterRigProps) {
  const pointerTargetRef = useRef({ x: 0, y: 0 });
  const pointerCurrentRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      return undefined;
    }

    const stageNode = stageRef.current;
    const handlePointerMove = (event: PointerEvent) => {
      if (!stageNode) {
        return;
      }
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

    stageNode?.addEventListener('pointermove', handlePointerMove, { passive: true });
    stageNode?.addEventListener('pointerleave', handlePointerLeave);

    let rafId = 0;
    const smoothPointerLoop = () => {
      pointerCurrentRef.current.x +=
        (pointerTargetRef.current.x - pointerCurrentRef.current.x) * 0.06;
      pointerCurrentRef.current.y +=
        (pointerTargetRef.current.y - pointerCurrentRef.current.y) * 0.06;
      rafId = requestAnimationFrame(smoothPointerLoop);
    };
    rafId = requestAnimationFrame(smoothPointerLoop);

    return () => {
      cancelAnimationFrame(rafId);
      stageNode?.removeEventListener('pointermove', handlePointerMove);
      stageNode?.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [stageRef]);

  return (
    <div className="blog-header-rig" aria-label="Персонажи сборной шапки">
      {CHARACTER_PLACEMENTS.map(({ id, rig, layerConfig, phaseOffsetSec }) => (
        <div
          key={id}
          className={`blog-header-sprite blog-header-sprite--${id} blog-header-sprite--${layerConfig.id}`}
          data-sprite-layer={layerConfig.id}
          data-character={id}
          style={{
            left: `${layerConfig.leftPercent}%`,
            top: `${layerConfig.topPercent}%`,
            width: `${layerConfig.widthPercent}%`,
            height: `${layerConfig.heightPercent}%`,
            zIndex: layerConfig.zIndex,
          }}
        >
          <HeaderBoneMeshCanvas
            rig={rig}
            pointerRef={pointerCurrentRef}
            parallaxStrength={layerConfig.motion.parallaxStrength}
            phaseOffsetSec={phaseOffsetSec}
          />

          {showControlPoints &&
            layerConfig.controlPoints.map((point) => (
              <span
                key={point.id}
                className="blog-header-sprite__point"
                style={{ left: `${point.xPercent}%`, top: `${point.yPercent}%` }}
                title={`${layerConfig.id} · ${point.id}`}
                aria-hidden="true"
              />
            ))}
        </div>
      ))}
    </div>
  );
}
