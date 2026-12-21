/**
 * Атмосферный SVG-фон-заготовка утренней спальни для Сцены 2 Акта II
 * (до подключения финальной 16:9 катсцены пробуждения под золотистым лучом солнца).
 * Вынесен в отдельный модуль по принципу SRP.
 */

/**
 * Рендерит утреннюю спальню в полумраке с диагональным золотистым лучом солнца из окна,
 * падающим на скомканное одеяло и подушку в левой части кадра (правая часть затемнена под текстовый блок).
 * @returns JSX-разметка фонового слоя утренней спальни Акта II.
 */
export function ActTwoBedroomMorningBackdrop() {
  return (
    <div
      className="act-stage-backdrop"
      aria-label="Утренняя спальня Лин Вэя в золотистом солнечном луче"
    >
      <svg
        className="act-stage-backdrop__svg"
        viewBox="0 0 1280 720"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="act2-room-base" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1b242c" />
            <stop offset="46%" stopColor="#12181f" />
            <stop offset="100%" stopColor="#070a0e" />
          </linearGradient>

          <linearGradient id="act2-window-sky" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#7fb3d5" stopOpacity="0.72" />
            <stop offset="55%" stopColor="#d9c89e" stopOpacity="0.68" />
            <stop offset="100%" stopColor="#f3d48c" stopOpacity="0.82" />
          </linearGradient>

          <linearGradient id="act2-sunbeam" x1="12%" y1="10%" x2="58%" y2="86%">
            <stop offset="0%" stopColor="#ffe7a8" stopOpacity="0.34" />
            <stop offset="48%" stopColor="#e8b863" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#d49c46" stopOpacity="0" />
          </linearGradient>

          <radialGradient id="act2-pillow-glow" cx="36%" cy="66%" r="30%">
            <stop offset="0%" stopColor="#f6d58f" stopOpacity="0.36" />
            <stop offset="55%" stopColor="#c4944d" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#12181f" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="act2-right-scrim" x1="48%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#070a0e" stopOpacity="0" />
            <stop offset="52%" stopColor="#070a0e" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#05070a" stopOpacity="0.94" />
          </linearGradient>
        </defs>

        {/* Базовая стена спальни */}
        <rect width="1280" height="720" fill="url(#act2-room-base)" />

        {/* Окно слева сверху с ясным утренним небом */}
        <g>
          <rect x="64" y="42" width="236" height="296" fill="url(#act2-window-sky)" />
          {/* Мягкие кучерявые облака за стеклом */}
          <ellipse cx="144" cy="134" rx="52" ry="18" fill="#f7f1e1" opacity="0.46" />
          <ellipse cx="226" cy="166" rx="44" ry="15" fill="#f7f1e1" opacity="0.38" />
          {/* Деревянная оконная рама */}
          <rect
            x="64"
            y="42"
            width="236"
            height="296"
            fill="none"
            stroke="#2a241f"
            strokeWidth="12"
          />
          <line x1="182" y1="42" x2="182" y2="338" stroke="#2a241f" strokeWidth="8" />
          <line x1="64" y1="194" x2="300" y2="194" stroke="#2a241f" strokeWidth="8" />
          {/* Приоткрытая занавеска */}
          <path
            d="M46 34 C78 134 74 242 54 368 L112 368 C100 250 112 138 100 34 Z"
            fill="#1f2830"
            opacity="0.82"
          />
        </g>

        {/* Спинка кровати и скомканное после беспокойной ночи одеяло */}
        <g>
          <rect x="34" y="388" width="26" height="332" rx="4" fill="#221b17" />
          <rect x="52" y="438" width="676" height="282" fill="#171f27" />
          {/* Подушка в золотистом отблеске */}
          <ellipse cx="212" cy="496" rx="134" ry="52" fill="#3a3b42" />
          <ellipse cx="216" cy="492" rx="116" ry="40" fill="#504e52" opacity="0.78" />
          {/* Волны сбитого одеяла */}
          <path
            d="M78 552 C192 486 322 492 436 532 C538 568 632 542 746 576 L746 720 L58 720 Z"
            fill="#27323c"
          />
          <path
            d="M112 604 C234 538 378 548 504 592 C594 624 676 602 748 632 L748 720 L84 720 Z"
            fill="#1e2730"
          />
          {/* Складка сброшенного края одеяла у пола */}
          <path
            d="M272 628 C338 594 426 606 492 652 C532 680 562 702 588 720 L226 720 Z"
            fill="#32404d"
            opacity="0.72"
          />
        </g>

        {/* Золотистый утренний луч из окна через всю кровать */}
        <polygon points="74,64 294,48 740,560 326,720" fill="url(#act2-sunbeam)" />
        <rect width="1280" height="720" fill="url(#act2-pillow-glow)" />

        {/* Мелкие пылинки в солнечном луче */}
        <g fill="#ffefc2" opacity="0.58">
          <circle cx="242" cy="248" r="2.2" />
          <circle cx="318" cy="296" r="1.6" />
          <circle cx="372" cy="364" r="2.4" />
          <circle cx="286" cy="412" r="1.5" />
          <circle cx="446" cy="434" r="2" />
          <circle cx="394" cy="492" r="1.4" />
          <circle cx="512" cy="516" r="1.8" />
        </g>

        {/* Правое затемнение под текстовую колонку text_quest */}
        <rect width="1280" height="720" fill="url(#act2-right-scrim)" />
      </svg>
    </div>
  );
}
