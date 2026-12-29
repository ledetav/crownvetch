/**
 * Вихрь парящих полароид-карточек для сборной шапки блога crownvetch.
 * Берёт реальные изображения катсцен, накладывает тяжёлые фильтры размытия, перекраски
 * и кроп-увеличения (чтобы исходные кадры оставались полностью неузнаваемыми) и оборачивает их
 * в белые полароидные рамки. Единый цикл requestAnimationFrame плавно кружит карточки
 * по эллиптической орбите вокруг часов и покачивает их туда-сюда, словно листья на ветру.
 */
import { useEffect, useMemo, useRef } from 'react';
import {
  HEADER_POLAROID_CARDS,
  type HeaderPolaroidCardConfig,
  type HeaderPolaroidLayer,
} from '../../data/headerConfig';
import { resolveAssetUrl } from '../../utils/assetUrl';

/** Свойства слоя вихря полароид-карточек */
export interface HeaderPolaroidVortexProps {
  /** План глубины: 'back' (позади спрайтов, поверх часов) или 'front' (передний край вихря) */
  layer: HeaderPolaroidLayer;
}

/**
 * Вычисляет и применяет CSS-трансформацию орбиты и «лиственного» покачивания к DOM-узлу карточки.
 * @param node DOM-элемент полароид-карточки.
 * @param card Конфигурация орбиты и колебаний карточки.
 * @param elapsedSec Прошедшее время в секундах.
 */
function applyPolaroidMotion(
  node: HTMLDivElement,
  card: HeaderPolaroidCardConfig,
  elapsedSec: number,
) {
  const startAngleRad = (card.startAngleDeg * Math.PI) / 180;
  const orbitAngle = startAngleRad + elapsedSec * card.orbitSpeedRadPerSec;

  // Мягкое «дыхание» радиуса орбиты создаёт живое покачивание к центру и от центра вихря
  const radialWave =
    Math.sin((elapsedSec * Math.PI * 2) / card.radialWavePeriodSec + card.phaseRad) *
    card.radialWaveAmp;
  const rx = card.orbitRx + radialWave;
  const ry = card.orbitRy + radialWave * 0.62;

  const x = Math.cos(orbitAngle) * rx;
  const y = Math.sin(orbitAngle) * ry;

  // Покачивание листа туда-сюда по плоскому углу и по 3D-осям (эффект парящей фотокарточки)
  const leafWave = Math.sin((elapsedSec * Math.PI * 2) / card.swayPeriodSec + card.phaseRad);
  const crossWave = Math.cos(
    (elapsedSec * Math.PI * 2) / (card.swayPeriodSec * 1.28) + card.phaseRad * 1.4,
  );
  const rotateZ = card.baseRotateDeg + leafWave * card.swayAmpDeg;
  const rotateX = crossWave * card.tilt3dAmpDeg;
  const rotateY = leafWave * (card.tilt3dAmpDeg * 0.85);

  // Лёгкая модуляция масштаба по вертикали орбиты усиливает ощущение глубины воронки
  const depthScale = 0.92 + ((Math.sin(orbitAngle) + 1) * 0.08);

  // На верхней и средней дугах вихря карточки всегда проходят позади лиц и рук персонажей (z-index: 8),
  // а карточки слоя 'front' выходят на передний план (z-index: 16) только на нижней внешней дуге у краёв кадра
  const isForegroundArc = card.layer === 'front' && Math.sin(orbitAngle) > 0.58;
  node.style.zIndex = isForegroundArc ? '16' : '8';

  node.style.transform = `perspective(980px) translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), 0) rotate(${rotateZ.toFixed(2)}deg) rotateX(${rotateX.toFixed(1)}deg) rotateY(${rotateY.toFixed(1)}deg) scale(${depthScale.toFixed(3)})`;
}

/**
 * Рендерит слой кружащихся и покачивающихся полароид-карточек с неузнаваемыми кадрами катсцен.
 * @param props План глубины слоя ('back' или 'front').
 * @returns JSX-разметка слоя вихря полароидов.
 */
export function HeaderPolaroidVortex({ layer }: HeaderPolaroidVortexProps) {
  const cards = useMemo(
    () => HEADER_POLAROID_CARDS.filter((card) => card.layer === layer),
    [layer],
  );
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Выставляем начальные позиции сразу при монтировании, чтобы не было скачка на первом кадре
    cards.forEach((card, idx) => {
      const node = cardRefs.current[idx];
      if (node) {
        applyPolaroidMotion(node, card, 0);
      }
    });

    if (prefersReduced) {
      return undefined;
    }

    const startTs = performance.now();
    let rafId = 0;

    const frame = (nowTs: number) => {
      const elapsedSec = (nowTs - startTs) / 1000;
      for (let i = 0; i < cards.length; i += 1) {
        const node = cardRefs.current[i];
        if (node) {
          applyPolaroidMotion(node, cards[i], elapsedSec);
        }
      }
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [cards]);

  return (
    <div
      className={`blog-header-vortex blog-header-vortex--${layer}`}
      aria-hidden="true"
    >
      {cards.map((card, idx) => (
        <div
          key={card.id}
          ref={(el) => {
            cardRefs.current[idx] = el;
          }}
          className="blog-header-polaroid"
          style={{
            width: `${card.width}px`,
            height: `${card.height}px`,
            opacity: card.opacity,
          }}
        >
          {/* Белая полароидная рамка со светонепроницаемым внутренним окном кадра */}
          <div className="blog-header-polaroid__photo-window">
            <img
              src={resolveAssetUrl(card.src)}
              alt=""
              className="blog-header-polaroid__image"
              style={{
                filter: card.photoFilter,
                transform: card.photoTransform,
              }}
              loading="eager"
              decoding="async"
              draggable={false}
            />
            {/* Вуаль химической проявки и зернистости полностью скрывает исходный сюжет */}
            <div
              className="blog-header-polaroid__veil"
              style={{ background: card.tintCss }}
            />
          </div>
          <div className="blog-header-polaroid__chin" />
        </div>
      ))}
    </div>
  );
}
