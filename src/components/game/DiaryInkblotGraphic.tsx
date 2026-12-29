/**
 * Переиспользуемый графический слой бурой чернильной кляксы и мазка для дневника Лин Сюаня.
 * Используется в читалке и фоне Акта I (разворот 24 ноября), на верстаке Акта III (разлитые и размазанные чернила)
 * и в мини-игре «Чернильная черта» (#5А). Если подключён готовый PNG-ассет (DIARY_INKBLOT_IMAGE),
 * рендерит его напрямую с режимом наложения multiply; иначе выводит акварельный SVG-мазок с потёками.
 */
import { DIARY_INKBLOT_IMAGE } from '../../data/actOneDiaryContent';
import { getPreloadedAssetUrl } from '../../services/gameAssetPreloader';

/** Параметры отображения графического слоя чернильной кляксы */
export interface DiaryInkblotGraphicProps {
  /** Дополнительный CSS-класс контейнера */
  className?: string;
  /** Доступная подпись для скринридеров (если клякса смысловая) */
  ariaLabel?: string;
}

/**
 * Рендерит жирный горизонтальный мазок чернил с акварельными потёками для страниц дневника.
 * @param props CSS-класс и опциональная подпись доступности.
 * @returns JSX-разметка PNG- или SVG-кляксы.
 */
export function DiaryInkblotGraphic({ className = '', ariaLabel }: DiaryInkblotGraphicProps) {
  if (DIARY_INKBLOT_IMAGE) {
    return (
      <img
        src={getPreloadedAssetUrl(DIARY_INKBLOT_IMAGE)}
        alt={ariaLabel ?? ''}
        aria-hidden={!ariaLabel}
        className={`act-diary-inkblot__img ${className}`.trim()}
        draggable={false}
      />
    );
  }

  return (
    <svg
      className={`act-diary-inkblot__svg ${className}`.trim()}
      viewBox="0 0 420 150"
      xmlns="http://www.w3.org/2000/svg"
      role={ariaLabel ? 'img' : undefined}
      aria-label={ariaLabel}
      aria-hidden={!ariaLabel}
    >
      <defs>
        <filter id="diary-watercolor-bleed" x="-10%" y="-15%" width="120%" height="135%">
          <feTurbulence type="fractalNoise" baseFrequency="0.032" numOctaves="3" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="5.5" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <linearGradient id="diary-brush-stroke" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#1b1512" stopOpacity="0.88" />
          <stop offset="22%" stopColor="#15100d" stopOpacity="0.96" />
          <stop offset="68%" stopColor="#221914" stopOpacity="0.9" />
          <stop offset="92%" stopColor="#2e231c" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#3b2c22" stopOpacity="0.16" />
        </linearGradient>
        <linearGradient id="diary-drip-wash" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#2a1f18" stopOpacity="0.78" />
          <stop offset="55%" stopColor="#4a382a" stopOpacity="0.52" />
          <stop offset="100%" stopColor="#6a523e" stopOpacity="0.34" />
        </linearGradient>
      </defs>

      {/* Левые и правые акварельные потёки, уходящие вниз от перечёркивающего мазка */}
      <g filter="url(#diary-watercolor-bleed)">
        {/* Левый вертикальный потёк с «каплей-опорой» снизу */}
        <path
          d="M96 42 C106 24 134 20 148 34 C162 48 164 76 154 102 C148 118 140 128 128 128 C124 138 134 140 132 144 C122 146 106 146 104 142 C104 138 114 136 112 122 C96 118 82 104 82 86 C82 70 98 62 96 42 Z"
          fill="url(#diary-drip-wash)"
          stroke="#2c2017"
          strokeOpacity="0.48"
          strokeWidth="1.2"
        />
        {/* Правый акварельный потёк с длинной тонкой струйкой */}
        <path
          d="M274 28 C290 18 310 34 316 56 C322 78 332 96 318 110 C306 120 294 118 292 142 C291 146 286 146 285 141 C284 120 272 112 252 110 C236 108 232 98 248 94 C264 90 272 78 268 58 C264 42 264 34 274 28 Z"
          fill="url(#diary-drip-wash)"
          stroke="#36271d"
          strokeOpacity="0.42"
          strokeWidth="1.1"
        />
        {/* Центральное влажное пятно под мазком */}
        <ellipse cx="222" cy="74" rx="22" ry="13" fill="#2b211a" opacity="0.62" />
      </g>

      {/* Основной горизонтальный яростный мазок щетинной кисти/пальца поперёк строки */}
      <g filter="url(#diary-watercolor-bleed)">
        <path
          d="M16 44 C82 38 192 40 288 45 C340 48 384 52 406 56 C378 60 326 62 266 64 C176 67 84 72 22 68 C10 66 8 46 16 44 Z"
          fill="url(#diary-brush-stroke)"
        />
        {/* Сухие продольные штрихи-волокна внутри мазка */}
        <path d="M22 50 C116 46 244 48 394 55" stroke="#0d0907" strokeWidth="3.2" strokeOpacity="0.72" fill="none" />
        <path d="M28 58 C134 55 268 54 380 60" stroke="#18120e" strokeWidth="2.4" strokeOpacity="0.64" fill="none" />
        <path d="M36 64 C118 64 218 60 350 63" stroke="#261c15" strokeWidth="1.6" strokeOpacity="0.54" fill="none" />
      </g>

      {/* Мелкие брызги чернил вокруг основного потёка */}
      <g fill="#251a13" opacity="0.76">
        <circle cx="338" cy="108" r="7.5" />
        <circle cx="352" cy="116" r="2.6" />
        <circle cx="348" cy="96" r="2.2" />
        <circle cx="204" cy="116" r="4.2" />
        <circle cx="188" cy="126" r="2.3" />
        <circle cx="242" cy="54" r="2.8" />
        <circle cx="308" cy="24" r="1.9" />
      </g>
    </svg>
  );
}
