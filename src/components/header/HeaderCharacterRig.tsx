/**
 * Процедурно анимируемый риг из трёх спрайтовых слоёв персонажей сборной шапки:
 * - два слоя одного персонажа слева (Предок Вязеля: вторичный слой плаща/шляпы + основной силуэт),
 *   двигающиеся с естественным фазовым запаздыванием вторичной инерции;
 * - один слой справа (Лин Вэй / Вязель), парящий навстречу через вихрь времени.
 * Готов к подключению финальных PNG и точных координат контрольных точек (controlPoints)
 * в headerConfig.ts; до загрузки PNG выводит аккуратные композиционные силуэты по скетчу шапки.
 */
import { useEffect, useRef } from 'react';
import {
  HEADER_SPRITE_LAYERS,
  type HeaderSpriteLayerConfig,
} from '../../data/headerConfig';
import { resolveAssetUrl } from '../../utils/assetUrl';

/** Свойства процедурного рига трёх спрайтов шапки */
export interface HeaderCharacterRigProps {
  /** Ссылка на контейнер шапки для мягкого параллакс-отклика от указателя мыши */
  stageRef: React.RefObject<HTMLDivElement | null>;
  /** Необязательный флаг подсветки контрольных точек анимации (по умолчанию выключен) */
  showControlPoints?: boolean;
}

/**
 * Рендерит композиционную векторную заглушку по скетчу шапки, пока финальные PNG спрайтов не подключены.
 * @param props Идентификатор одного из трёх слоёв рига.
 * @returns SVG-силуэт соответствующего слоя.
 */
function SpriteLayerPlaceholder({ id }: { id: HeaderSpriteLayerConfig['id'] }) {
  if (id === 'ancestor-secondary') {
    // Вторичный слой Предка Вязеля: парящая шляпа/кепка и развивающееся за спиной пальто
    return (
      <svg className="blog-header-sprite__placeholder-svg" viewBox="0 0 512 420" aria-hidden="true">
        <defs>
          <linearGradient id="hdr-cloak-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6f6a74" stopOpacity="0.46" />
            <stop offset="100%" stopColor="#262832" stopOpacity="0.62" />
          </linearGradient>
        </defs>
        {/* Парящее пальто / плащ за спиной Предка */}
        <path
          d="M54 218 C36 126 106 34 214 36 C318 38 416 112 454 202 C466 232 426 264 368 294 C312 324 276 376 232 372 C178 366 134 294 82 262 C58 248 58 238 54 218 Z"
          fill="url(#hdr-cloak-grad)"
          stroke="#c8c2ba"
          strokeOpacity="0.28"
          strokeWidth="2.5"
        />
        {/* Сорвавшаяся в невесомости шляпа / кепка сверху слева */}
        <g transform="translate(106 38) rotate(-22)">
          <ellipse cx="42" cy="24" rx="44" ry="18" fill="#595761" fillOpacity="0.64" stroke="#dfd8ce" strokeOpacity="0.42" strokeWidth="2" />
          <path d="M16 22 C20 -2 62 -2 68 22 Z" fill="#6f6c78" fillOpacity="0.72" stroke="#dfd8ce" strokeOpacity="0.38" strokeWidth="1.8" />
        </g>
      </svg>
    );
  }

  if (id === 'ancestor-main') {
    // Основной силуэт Предка Вязеля слева (лежит/парит в невесомости, тянется лапой к центру)
    return (
      <svg className="blog-header-sprite__placeholder-svg" viewBox="0 0 560 540" aria-hidden="true">
        <defs>
          <linearGradient id="hdr-ancestor-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#85838c" stopOpacity="0.68" />
            <stop offset="100%" stopColor="#353640" stopOpacity="0.78" />
          </linearGradient>
        </defs>
        <path
          d="M116 42 L130 90 L166 56 L160 110 C180 120 194 140 192 166 C188 184 176 198 164 206 C198 224 236 240 278 240 C306 238 336 216 364 204 C378 198 392 214 380 228 C356 254 318 282 276 286 C252 288 232 284 214 278 C240 310 286 332 346 346 C398 358 446 392 496 428 C518 444 504 470 478 462 C424 446 376 416 322 396 C260 374 202 350 154 316 C140 364 148 416 164 468 C172 492 140 504 126 482 C102 440 84 374 84 304 C84 252 96 202 114 166 C98 152 88 128 96 102 Z"
          fill="url(#hdr-ancestor-grad)"
          stroke="#e5dfd5"
          strokeOpacity="0.4"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  // Основной силуэт Лин Вэя (Вязеля) справа — тянется лапой к Предку
  return (
    <svg className="blog-header-sprite__placeholder-svg" viewBox="0 0 512 640" aria-hidden="true">
      <defs>
        <linearGradient id="hdr-vyazel-grad" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#c7c4be" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#5e626d" stopOpacity="0.78" />
        </linearGradient>
      </defs>
      <path
        d="M358 26 L340 86 L310 46 L310 104 C284 114 266 138 266 168 C266 186 278 202 292 212 C242 218 180 202 118 188 C92 182 80 204 102 216 C162 246 232 264 294 266 C284 318 258 358 214 388 C178 412 162 454 176 508 C184 542 154 576 132 608 C118 628 148 638 168 618 C206 578 228 524 234 466 C268 446 306 416 336 376 C378 344 416 304 426 254 C438 198 414 142 384 106 L388 46 Z"
        fill="url(#hdr-vyazel-grad)"
        stroke="#f0eadf"
        strokeOpacity="0.46"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Рендерит три процедурно анимируемых спрайтовых слоя персонажей сборной шапки.
 * @param props Ссылка на корневой контейнер шапки для параллакса и опция отображения точек привязки.
 * @returns JSX-разметка слоя персонажей шапки.
 */
export function HeaderCharacterRig({
  stageRef,
  showControlPoints = false,
}: HeaderCharacterRigProps) {
  const layerRefs = useRef<Array<HTMLDivElement | null>>([]);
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

    const startTs = performance.now();
    let rafId = 0;

    const frame = (nowTs: number) => {
      const elapsedSec = (nowTs - startTs) / 1000;

      // Плавное сглаживание смещения указателя для невесомого параллакса
      pointerCurrentRef.current.x +=
        (pointerTargetRef.current.x - pointerCurrentRef.current.x) * 0.06;
      pointerCurrentRef.current.y +=
        (pointerTargetRef.current.y - pointerCurrentRef.current.y) * 0.06;

      for (let i = 0; i < HEADER_SPRITE_LAYERS.length; i += 1) {
        const layer = HEADER_SPRITE_LAYERS[i];
        const node = layerRefs.current[i];
        if (!node) {
          continue;
        }
        const m = layer.motion;
        const floatPhase = (elapsedSec * Math.PI * 2) / m.floatPeriodSec + m.phaseRad;
        const swayPhase = (elapsedSec * Math.PI * 2) / m.swayPeriodSec + m.phaseRad * 1.15;

        const tx =
          Math.cos(floatPhase * 0.85) * m.floatAmpX +
          pointerCurrentRef.current.x * m.parallaxStrength;
        const ty =
          Math.sin(floatPhase) * m.floatAmpY +
          pointerCurrentRef.current.y * (m.parallaxStrength * 0.65);
        const rotDeg = Math.sin(swayPhase) * m.swayDeg;
        const scale = 1 + Math.sin(floatPhase * 1.12 + 0.6) * m.breathAmp;

        node.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(${rotDeg.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      stageNode?.removeEventListener('pointermove', handlePointerMove);
      stageNode?.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [stageRef]);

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
          {layer.src ? (
            <img
              src={resolveAssetUrl(layer.src)}
              alt={layer.label}
              className="blog-header-sprite__image"
              decoding="async"
              loading="eager"
              draggable={false}
            />
          ) : (
            <SpriteLayerPlaceholder id={layer.id} />
          )}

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
}
