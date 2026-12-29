/**
 * Холст HTML5 Canvas для рендера одного анимированного персонажа шапки crownvetch
 * на базе 2D Bone-Mesh скелета, барьеров швов, волны ткани (для плаща Предка)
 * и отделения независимой парящей шляпы (hatCut).
 */
import { useEffect, useRef, useState } from 'react';
import type { HeaderCharacterBoneRig } from '../../types/headerBoneMesh';
import { resolveAssetUrl } from '../../utils/assetUrl';
import {
  buildSkinnedSpriteMesh,
  createScaledTextureCanvas,
  prepareHatCutTextures,
  type SkinnedSpriteMesh,
} from '../../utils/boneMeshGeometry';
import {
  computeFloatingLayerPose,
  computeHatFloatingTransform,
  createBoneHierarchyRuntime,
  evaluateDeformedMeshFrame,
  type BoneHierarchyRuntime,
} from '../../utils/boneMeshKinematics';
import {
  createBoneMeshRenderer,
  type RigidIslandSprite,
} from '../../utils/boneMeshRenderer';

/** Доля безопасного поля вокруг области [0..1] спрайта (8% с каждой стороны = 116% габарита контейнера) */
const CANVAS_BLEED_RATIO = 0.08;

/** Внутреннее разрешение большей стороны холста персонажа (обеспечивает чёткий лайн на Retina-экранах) */
const TARGET_CANVAS_MAX_SIDE = 1120;

/** Свойства компонента костного холста персонажа */
export interface HeaderBoneMeshCanvasProps {
  /** Полная конфигурация костного рига персонажа (Предок или Лин Вэй) */
  rig: HeaderCharacterBoneRig;
  /** Ссылка на сглаженное положение курсора [-1..1] для невесомого параллакса */
  pointerRef: React.RefObject<{ x: number; y: number }>;
  /** Сила параллакс-отклика данного персонажа в эталонных пикселях */
  parallaxStrength: number;
  /** Сдвиг начальной фазы времени в секундах для асинхронного парения двух персонажей */
  phaseOffsetSec?: number;
}

/** Собранное состояние подготовленных мешей и иерархий персонажа после загрузки PNG */
interface BuiltCharacterRuntime {
  bodyMesh: SkinnedSpriteMesh;
  bodyHierarchy: BoneHierarchyRuntime;
  cloakMesh: SkinnedSpriteMesh | null;
  cloakHierarchy: BoneHierarchyRuntime | null;
  hatSprite: RigidIslandSprite | null;
  hatPivot: { u: number; v: number };
}

/**
 * Загружает HTMLImageElement по URL с поддержкой декодирования в памяти.
 * @param url Разрешённый URL PNG-спрайта.
 * @returns Промис с готовым изображением.
 */
function loadSpriteImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = url;
  });
}

/**
 * Рендерит анимированный костный риг персонажа на WebGL / 2D Canvas холсте.
 * Учитывает системную настройку prefers-reduced-motion (отрисовывает статичный кадр без цикла анимации).
 * @param props Конфигурация рига, ссылка на параллакс курсора и фазовый сдвиг.
 * @returns JSX-элемент с предзагрузкой текстур и расширенным <canvas>.
 */
export function HeaderBoneMeshCanvas({
  rig,
  pointerRef,
  parallaxStrength,
  phaseOffsetSec = 0,
}: HeaderBoneMeshCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isReady, setIsReady] = useState(false);

  const resolvedBodyUrl = resolveAssetUrl(rig.body.src);
  const resolvedCloakUrl = rig.cloak ? resolveAssetUrl(rig.cloak.src) : null;

  useEffect(() => {
    let cancelled = false;
    let rafId = 0;
    const canvasNode = canvasRef.current;
    if (!canvasNode) {
      return undefined;
    }

    const renderer = createBoneMeshRenderer(canvasNode, CANVAS_BLEED_RATIO);
    let runtime: BuiltCharacterRuntime | null = null;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /**
     * Отрисовывает один полный кадр персонажа (задний плащ -> тело -> парящая шляпа).
     * @param elapsedSec Прошедшее время анимации в секундах.
     */
    const renderCharacterAtTime = (elapsedSec: number) => {
      if (!runtime) {
        return;
      }

      const timeSec = elapsedSec + phaseOffsetSec;
      const aspect = runtime.bodyMesh.aspect;
      const span = 1 + 2 * CANVAS_BLEED_RATIO;
      const targetMax = Math.round(TARGET_CANVAS_MAX_SIDE * span);
      const canvasW =
        aspect >= 1 ? targetMax : Math.max(2, Math.round(targetMax * aspect));
      const canvasH =
        aspect >= 1 ? Math.max(2, Math.round(targetMax / aspect)) : targetMax;

      const pointer = pointerRef.current ?? { x: 0, y: 0 };

      // 1. Деформация основного тела
      const bodyFloatingPose = computeFloatingLayerPose(
        rig.floating,
        timeSec,
        rig.globalSpeed,
        0,
        aspect,
        pointer,
        parallaxStrength,
      );

      evaluateDeformedMeshFrame(
        runtime.bodyMesh,
        runtime.bodyHierarchy,
        timeSec,
        rig.globalSpeed,
        rig.groupScales,
        rig.body.lockBoots,
        bodyFloatingPose,
      );

      // 2. Деформация плаща (если присутствует у персонажа) с отставанием фазы cloakLag и волной ткани
      if (rig.cloak && runtime.cloakMesh && runtime.cloakHierarchy) {
        const cloakPose = computeFloatingLayerPose(
          rig.floating,
          timeSec,
          rig.globalSpeed,
          rig.floating.cloakLag ?? 0.55,
          runtime.cloakMesh.aspect,
          pointer,
          parallaxStrength * 0.82,
        );

        evaluateDeformedMeshFrame(
          runtime.cloakMesh,
          runtime.cloakHierarchy,
          timeSec,
          rig.globalSpeed,
          rig.groupScales,
          rig.cloak.lockBoots,
          cloakPose,
          rig.cloak.cloth,
        );
      }

      // 3. Отрисовка всех слоёв в порядке глубины
      renderer.beginFrame(canvasW, canvasH);

      const drawCloakLayer = () => {
        if (rig.cloak && runtime?.cloakMesh) {
          renderer.drawSkinnedMesh(
            `${rig.characterId}-cloak`,
            runtime.cloakMesh,
            rig.cloak.opacity,
          );
        }
      };

      if (rig.cloak?.behindBody !== false) {
        drawCloakLayer();
      }

      renderer.drawSkinnedMesh(
        `${rig.characterId}-body`,
        runtime.bodyMesh,
        rig.body.opacity,
      );

      if (rig.cloak && rig.cloak.behindBody === false) {
        drawCloakLayer();
      }

      // 4. Независимая парящая шляпа Предка поверх основного силуэта
      if (rig.hatCut && rig.hatCut.mode === 'separate' && runtime.hatSprite) {
        const hatGroup = rig.groupScales.hat;
        const hatScale = hatGroup ? (hatGroup.enabled ? hatGroup.scale : 0) : 1;
        const hatTr = computeHatFloatingTransform(
          rig.floating,
          rig.hatCut,
          runtime.hatPivot,
          timeSec,
          rig.globalSpeed,
          hatScale,
          aspect,
          pointer,
          parallaxStrength,
        );

        renderer.drawRigidIsland(
          `${rig.characterId}-hat`,
          runtime.hatSprite,
          aspect,
          {
            basePose: hatTr.basePose,
            localOffsetU: hatTr.localBobU,
            localOffsetV: hatTr.localBobV,
            localRotationRad: hatTr.localTiltRad,
            islandPivot: hatTr.hatPivot,
          },
        );
      }
    };

    const initializeAndStart = async () => {
      try {
        const [bodyImg, cloakImg] = await Promise.all([
          loadSpriteImage(resolvedBodyUrl),
          resolvedCloakUrl ? loadSpriteImage(resolvedCloakUrl) : Promise.resolve(null),
        ]);

        if (cancelled) {
          return;
        }

        const preparedBody = prepareHatCutTextures(bodyImg, rig.hatCut);
        const bodyMesh = buildSkinnedSpriteMesh(preparedBody.bodyCanvas, rig.body);
        const bodyHierarchy = createBoneHierarchyRuntime(
          rig.body.bones,
          bodyMesh.aspect,
        );

        let cloakMesh: SkinnedSpriteMesh | null = null;
        let cloakHierarchy: BoneHierarchyRuntime | null = null;

        if (rig.cloak && cloakImg) {
          const cloakCanvas = createScaledTextureCanvas(cloakImg);
          cloakMesh = buildSkinnedSpriteMesh(cloakCanvas, rig.cloak);
          cloakHierarchy = createBoneHierarchyRuntime(
            rig.cloak.bones,
            cloakMesh.aspect,
          );
        }

        const hatSprite: RigidIslandSprite | null = preparedBody.hatCanvas
          ? {
              textureSource: preparedBody.hatCanvas,
              opacity: rig.body.opacity,
            }
          : null;

        runtime = {
          bodyMesh,
          bodyHierarchy,
          cloakMesh,
          cloakHierarchy,
          hatSprite,
          hatPivot: preparedBody.hatPivot,
        };

        // Сразу рендерим стартовый кадр до показа холста
        renderCharacterAtTime(0);
        setIsReady(true);

        if (prefersReducedMotion) {
          return;
        }

        const startTs = performance.now();
        const tick = (nowTs: number) => {
          if (cancelled) {
            return;
          }
          renderCharacterAtTime((nowTs - startTs) / 1000);
          rafId = requestAnimationFrame(tick);
        };
        rafId = requestAnimationFrame(tick);
      } catch (error) {
        console.error(`Ошибка инициализации костного рига ${rig.characterId}:`, error);
      }
    };

    void initializeAndStart();

    return () => {
      cancelled = true;
      if (rafId) {
        cancelAnimationFrame(rafId);
      }
      renderer.dispose();
    };
  }, [
    parallaxStrength,
    phaseOffsetSec,
    pointerRef,
    resolvedBodyUrl,
    resolvedCloakUrl,
    rig,
  ]);

  const bleedPercent = CANVAS_BLEED_RATIO * 100;
  const spanPercent = 100 + bleedPercent * 2;

  return (
    <>
      {/* Скрытая предзагрузка PNG гарантирует ранний старт скачивания и ожидание networkidle в аудите */}
      <img
        src={resolvedBodyUrl}
        alt=""
        aria-hidden="true"
        className="blog-header-preload-img"
        loading="eager"
      />
      {resolvedCloakUrl && (
        <img
          src={resolvedCloakUrl}
          alt=""
          aria-hidden="true"
          className="blog-header-preload-img"
          loading="eager"
        />
      )}
      <canvas
        ref={canvasRef}
        className="blog-header-bone-canvas"
        data-character-canvas={rig.characterId}
        data-ready={isReady ? 'true' : 'false'}
        aria-label={rig.label}
        style={{
          left: `-${bleedPercent}%`,
          top: `-${bleedPercent}%`,
          width: `${spanPercent}%`,
          height: `${spanPercent}%`,
        }}
      />
    </>
  );
}
