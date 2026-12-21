/**
 * Комбинированный фон утренней гостиной для Сцены 2 Акта II:
 * базовый 16:9 фон гостиной дома Лин Вэя (без лужи, ведра и фонарика)
 * + тёплый дневной оверлей утреннего солнца (косые медово-золотистые полосы и пыльная взвесь).
 * Вынесен в отдельный модуль по принципу SRP.
 */
import { ACT_TWO_LIVING_ROOM_BG } from '../../data/actTwoScript';
import { getPreloadedAssetUrl } from '../../services/gameAssetPreloader';

/**
 * Рендерит базовый фон гостиной Лин Вэя с наложенным утренним солнечным светом.
 * @returns JSX-разметка фонового слоя Сцены 2 Акта II.
 */
export function ActTwoMorningLivingRoomBackdrop() {
  const livingRoomSrc = getPreloadedAssetUrl(ACT_TWO_LIVING_ROOM_BG);

  return (
    <div
      className="act-stage-backdrop"
      aria-label="Гостиная дома Лин Вэя, залитая утренним солнечным светом"
    >
      {/* Базовый 16:9 фон гостиной (остаётся в памяти после Акта I или загружается сжатым WebP) */}
      <img
        src={livingRoomSrc}
        alt="Гостиная дома Лин Вэя утром"
        className="game-bg-image"
        decoding="sync"
        loading="eager"
        draggable={false}
      />

      {/* Полупрозрачный дневной оверлей медово-тёплых солнечных лучей и золотистой пыльной взвеси */}
      <svg
        className="act-stage-backdrop__svg"
        viewBox="0 0 1280 720"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen', pointerEvents: 'none' }}
      >
        <defs>
          <linearGradient id="act2-morning-wash" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffe5a3" stopOpacity="0.22" />
            <stop offset="52%" stopColor="#e9b862" stopOpacity="0.11" />
            <stop offset="100%" stopColor="#b87c36" stopOpacity="0.04" />
          </linearGradient>

          <linearGradient id="act2-ray-primary" x1="18%" y1="0%" x2="62%" y2="100%">
            <stop offset="0%" stopColor="#fff1c4" stopOpacity="0.34" />
            <stop offset="48%" stopColor="#f3c978" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#d99d43" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="act2-ray-secondary" x1="48%" y1="0%" x2="86%" y2="100%">
            <stop offset="0%" stopColor="#ffebb5" stopOpacity="0.24" />
            <stop offset="56%" stopColor="#e8ba64" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#cf933c" stopOpacity="0" />
          </linearGradient>

          <radialGradient id="act2-floor-pool" cx="54%" cy="84%" r="36%">
            <stop offset="0%" stopColor="#ffdfa0" stopOpacity="0.24" />
            <stop offset="65%" stopColor="#e5b057" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Общее мягкое утреннее потепление сцены */}
        <rect width="1280" height="720" fill="url(#act2-morning-wash)" />

        {/* Косые медово-тёплые полосы утреннего солнца по диагонали комнаты */}
        <polygon points="150,0 385,0 780,720 430,720" fill="url(#act2-ray-primary)" />
        <polygon points="460,0 645,0 1055,720 790,720" fill="url(#act2-ray-secondary)" />
        <polygon points="0,0 120,0 410,720 180,720" fill="url(#act2-ray-secondary)" opacity="0.65" />

        {/* Тёплое световое пятно на полу */}
        <rect width="1280" height="720" fill="url(#act2-floor-pool)" />

        {/* Золотисто-пыльная взвесь, выхваченная утренним солнцем */}
        <g fill="#fff2cc" opacity="0.62">
          <circle cx="295" cy="168" r="2.1" />
          <circle cx="348" cy="244" r="1.5" />
          <circle cx="422" cy="192" r="2.3" />
          <circle cx="476" cy="312" r="1.8" />
          <circle cx="534" cy="264" r="1.4" />
          <circle cx="608" cy="356" r="2.2" />
          <circle cx="388" cy="404" r="1.7" />
          <circle cx="512" cy="462" r="2.0" />
          <circle cx="674" cy="292" r="1.6" />
          <circle cx="728" cy="418" r="1.9" />
          <circle cx="584" cy="528" r="1.5" />
          <circle cx="456" cy="554" r="2.1" />
          <circle cx="792" cy="496" r="1.4" />
        </g>
      </svg>
    </div>
  );
}
