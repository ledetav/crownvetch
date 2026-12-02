/**
 * Анимированный SVG-компонент песочных часов для стартовой заглушки «СКОРО».
 * Выполнен в эстетике фотолаборатории и астрономического прибора XIX века
 * (тёмное стекло с бирюзовым бликом, янтарно-латунная оправа, сыпучий золотистый песок).
 * Использует физическую модель hourglassPhysics.ts для пересыпания и переворота на 180°.
 */
import { useEffect, useId, useState } from 'react';
import { computeHourglassFrame, type HourglassFrame } from '../../utils/hourglassPhysics';

/** Спокойный статический кадр для режима prefers-reduced-motion */
const REDUCED_MOTION_FRAME_MS = 1950;

/**
 * Отрисовывает анимированные песочные часы в стилистике проекта crownvetch.
 * @returns JSX-разметка SVG песочных часов с пересыпающимся песком и переворотом.
 */
export function ComingSoonHourglass() {
  const uid = useId().replace(/:/g, '');
  const [frame, setFrame] = useState<HourglassFrame>(() =>
    computeHourglassFrame(REDUCED_MOTION_FRAME_MS),
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) {
      setFrame(computeHourglassFrame(REDUCED_MOTION_FRAME_MS));
      return;
    }

    let animationFrameId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      // Начинаем со слегка уже запущенного пересыпания (450 мс), чтобы часы сразу жили в кадре
      setFrame(computeHourglassFrame(now - startTime + 450));
      animationFrameId = window.requestAnimationFrame(tick);
    };

    animationFrameId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const topClipId = `${uid}-top-bulb`;
  const bottomClipId = `${uid}-bottom-bulb`;
  const sandGradId = `${uid}-sand-grad`;
  const glassGradId = `${uid}-glass-grad`;
  const brassGradId = `${uid}-brass-grad`;

  return (
    <div className="coming-soon-hourglass" aria-hidden="true">
      <svg
        className="coming-soon-hourglass__svg"
        viewBox="0 0 180 260"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Маска внутренней верхней стеклянной колбы */}
          <clipPath id={topClipId}>
            <path d="M52 38H128V60C128 92 95 112 92.5 127H87.5C85 112 52 92 52 60V38Z" />
          </clipPath>

          {/* Маска внутренней нижней стеклянной колбы (точное зеркало верхней относительно 90, 130) */}
          <clipPath id={bottomClipId}>
            <path d="M87.5 133H92.5C95 148 128 168 128 200V222H52V200C52 168 85 148 87.5 133Z" />
          </clipPath>

          {/* Градиент тёплого янтарного песка */}
          <linearGradient id={sandGradId} x1="52" y1="54" x2="128" y2="222" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F2D28B" />
            <stop offset="48%" stopColor="#E8BE67" />
            <stop offset="100%" stopColor="#B88635" />
          </linearGradient>

          {/* Тёмное полупрозрачное стекло колбы с холодным оттенком */}
          <linearGradient id={glassGradId} x1="48" y1="36" x2="132" y2="224" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1B2B32" stopOpacity="0.62" />
            <stop offset="50%" stopColor="#0E171C" stopOpacity="0.46" />
            <stop offset="100%" stopColor="#16242A" stopOpacity="0.64" />
          </linearGradient>

          {/* Металлическая латунная оправа в тоне --accent-amber */}
          <linearGradient id={brassGradId} x1="34" y1="20" x2="146" y2="20" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8F6E35" />
            <stop offset="28%" stopColor="#E8BE67" />
            <stop offset="56%" stopColor="#F5DDA4" />
            <stop offset="82%" stopColor="#C99B48" />
            <stop offset="100%" stopColor="#7C5E2D" />
          </linearGradient>
        </defs>

        {/* Мягкое контровое свечение за песочными часами */}
        <ellipse cx="90" cy="130" rx="64" ry="86" fill="#34B9C8" fillOpacity="0.045" />

        {/* Вся конструкция часов вращается вокруг точного геометрического центра (90, 130) */}
        <g transform={`rotate(${frame.angleDeg.toFixed(2)} 90 130)`}>
          {/* Тонкие боковые латунные стойки с декоративными муфтами */}
          <line x1="43" y1="35" x2="43" y2="225" stroke={`url(#${brassGradId})`} strokeWidth="2.4" />
          <line x1="137" y1="35" x2="137" y2="225" stroke={`url(#${brassGradId})`} strokeWidth="2.4" />
          <rect x="40" y="126.5" width="6" height="7" rx="1.2" fill="#E8BE67" fillOpacity="0.82" />
          <rect x="134" y="126.5" width="6" height="7" rx="1.2" fill="#E8BE67" fillOpacity="0.82" />

          {/* Фоновый силуэт стеклянной колбы */}
          <path
            d="M50 36H130V60C130 93.5 96.5 113.5 94 130C96.5 146.5 130 166.5 130 200V224H50V200C50 166.5 83.5 146.5 86 130C83.5 113.5 50 93.5 50 60V36Z"
            fill={`url(#${glassGradId})`}
          />

          {/* Песок в верхней колбе */}
          {frame.topSandPath && (
            <g clipPath={`url(#${topClipId})`}>
              <path d={frame.topSandPath} fill={`url(#${sandGradId})`} />
            </g>
          )}

          {/* Песок в нижней колбе */}
          {frame.bottomSandPath && (
            <g clipPath={`url(#${bottomClipId})`}>
              <path d={frame.bottomSandPath} fill={`url(#${sandGradId})`} />
            </g>
          )}

          {/* Непрерывная тонкая струйка песка через горлышко */}
          {frame.streamOpacity > 0 && (
            <line
              x1="90"
              y1={frame.streamTopY.toFixed(1)}
              x2="90"
              y2={frame.streamBottomY.toFixed(1)}
              stroke="#F0CC7D"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeOpacity={frame.streamOpacity.toFixed(2)}
            />
          )}

          {/* Отдельные летящие и осыпающиеся песчинки */}
          {frame.grains.map((grain, idx) => (
            <circle
              key={`grain-${idx}`}
              cx={grain.x.toFixed(1)}
              cy={grain.y.toFixed(1)}
              r={grain.r}
              fill="#F6DDA2"
              fillOpacity={grain.opacity.toFixed(2)}
            />
          ))}

          {/* Внешний стеклянный контур и перетяжка горлышка */}
          <path
            d="M50 36H130V60C130 93.5 96.5 113.5 94 130C96.5 146.5 130 166.5 130 200V224H50V200C50 166.5 83.5 146.5 86 130C83.5 113.5 50 93.5 50 60V36Z"
            stroke="#EAE2D0"
            strokeOpacity="0.82"
            strokeWidth="1.65"
            strokeLinejoin="round"
          />

          {/* Бирюзовый блик на левой грани стекла (верх и низ) */}
          <path
            d="M57 47V61C57 83 74 99 83 114"
            stroke="#34B9C8"
            strokeOpacity="0.46"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M83 146C74 161 57 177 57 199V213"
            stroke="#34B9C8"
            strokeOpacity="0.34"
            strokeWidth="1.4"
            strokeLinecap="round"
          />

          {/* Тёплый блик на правой грани стекла */}
          <path
            d="M123 48V61C123 80 109 96 101 110"
            stroke="#EAE2D0"
            strokeOpacity="0.22"
            strokeWidth="1.1"
            strokeLinecap="round"
          />

          {/* Верхняя оправа с тонкой декоративной гравировкой */}
          <rect x="33" y="21" width="114" height="8.5" rx="1.6" fill={`url(#${brassGradId})`} />
          <rect x="40" y="29.5" width="100" height="6.5" rx="1" fill="#182227" stroke="#E8BE67" strokeOpacity="0.78" strokeWidth="1.2" />
          <line x1="46" y1="25.2" x2="134" y2="25.2" stroke="#0B1317" strokeOpacity="0.35" strokeWidth="1" />

          {/* Нижняя оправа (зеркальная копия верхней) */}
          <rect x="40" y="224" width="100" height="6.5" rx="1" fill="#182227" stroke="#E8BE67" strokeOpacity="0.78" strokeWidth="1.2" />
          <rect x="33" y="230.5" width="114" height="8.5" rx="1.6" fill={`url(#${brassGradId})`} />
          <line x1="46" y1="234.8" x2="134" y2="234.8" stroke="#0B1317" strokeOpacity="0.35" strokeWidth="1" />

          {/* Небольшие визирные засечки на уровне горлышка */}
          <line x1="68" y1="130" x2="77" y2="130" stroke="#EAE2D0" strokeOpacity="0.4" strokeWidth="1" />
          <line x1="103" y1="130" x2="112" y2="130" stroke="#EAE2D0" strokeOpacity="0.4" strokeWidth="1" />
        </g>
      </svg>
    </div>
  );
}
