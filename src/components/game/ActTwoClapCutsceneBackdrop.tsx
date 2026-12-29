/**
 * Атмосферный SVG-фон-заготовка финальной катсцены Сцены 5 Акта II:
 * крупный план на деревянную стойку фотоателье с раскрытым дневником Лин Сюаня,
 * передачей дагеротипа и коротким хлопком ладоней Чэн Сяоши и Лу Гуана прямо поверх пластинки.
 * Вынесен в отдельный модуль по принципу SRP.
 */

/** Свойства фоновой катсцены Сцены 5 Акта II */
export interface ActTwoClapCutsceneBackdropProps {
  /** Усиленная фаза хлопка и нарастания ослепительного белого света (шаг scene-5-02) */
  climaxActive: boolean;
}

/**
 * Рендерит крупный план стойки фотоателье в момент передачи дагеротипа и хлопка ладоней.
 * Правая часть мягко затемнена под текстовую колонку text_quest.
 * @param props Состояние фазы кульминации (до хлопка или момент вспышки).
 * @returns JSX-разметка фонового слоя Сцены 5 Акта II.
 */
export function ActTwoClapCutsceneBackdrop({ climaxActive }: ActTwoClapCutsceneBackdropProps) {
  return (
    <div
      className="act-stage-backdrop"
      aria-label="Крупный план стойки фотоателье в момент хлопка ладоней над дагеротипом и дневником"
    >
      <svg
        className="act-stage-backdrop__svg"
        viewBox="0 0 1280 720"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="act2-clap-wood" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3b2b1e" />
            <stop offset="55%" stopColor="#261b13" />
            <stop offset="100%" stopColor="#120d0a" />
          </linearGradient>

          <radialGradient id="act2-clap-glow" cx="34%" cy="46%" r="42%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity={climaxActive ? '0.94' : '0.32'} />
            <stop offset="32%" stopColor="#f5f8ff" stopOpacity={climaxActive ? '0.58' : '0.14'} />
            <stop offset="68%" stopColor="#c9e2f2" stopOpacity={climaxActive ? '0.2' : '0.04'} />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="act2-plate-silver" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#d9dfe6" />
            <stop offset="48%" stopColor="#8d98a3" />
            <stop offset="100%" stopColor="#464f57" />
          </linearGradient>

          <linearGradient id="act2-clap-right-scrim" x1="46%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#05080b" stopOpacity="0" />
            <stop offset="52%" stopColor="#05080b" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#04070a" stopOpacity="0.94" />
          </linearGradient>
        </defs>

        {/* Поверхность деревянной стойки фотоателье */}
        <rect width="1280" height="720" fill="url(#act2-clap-wood)" />
        <g stroke="#1b120c" strokeWidth="2" opacity="0.45">
          <line x1="0" y1="142" x2="1280" y2="128" />
          <line x1="0" y1="312" x2="1280" y2="328" />
          <line x1="0" y1="504" x2="1280" y2="486" />
        </g>

        {/* Раскрытый кожаный дневник Лин Сюаня слева внизу на стойке */}
        <g transform="translate(88, 398) rotate(-8)">
          <rect x="0" y="0" width="310" height="214" rx="6" fill="#2c1d15" stroke="#160e0a" strokeWidth="4" />
          <rect x="14" y="10" width="136" height="192" rx="2" fill="#d9c9a8" />
          <rect x="158" y="10" width="136" height="192" rx="2" fill="#dfd0b2" />
          {/* Корешок и строчки чернильных записей */}
          <line x1="154" y1="10" x2="154" y2="202" stroke="#7d674d" strokeWidth="3" />
          <g stroke="#6b5640" strokeWidth="2" opacity="0.55">
            <line x1="28" y1="42" x2="132" y2="42" />
            <line x1="28" y1="62" x2="126" y2="62" />
            <line x1="28" y1="82" x2="136" y2="82" />
            <line x1="174" y1="44" x2="274" y2="44" />
            <line x1="174" y1="64" x2="262" y2="64" />
          </g>
          {/* Буро-чёрная клякса и уголок телеграммы */}
          <circle cx="228" cy="128" r="24" fill="#2b1e19" opacity="0.72" />
          <polygon points="244,12 292,12 292,68" fill="#cbb68f" stroke="#857054" strokeWidth="1.5" />
        </g>

        {/* Посеребрённая пластинка дагеротипа в центре сцены */}
        <g transform="translate(362, 336) rotate(7)">
          <rect
            x="0"
            y="0"
            width="148"
            height="192"
            rx="4"
            fill="url(#act2-plate-silver)"
            stroke="#c5ccd4"
            strokeWidth="2.5"
          />
          <rect x="14" y="14" width="120" height="164" fill="#3a4046" opacity="0.58" />
          <ellipse cx="74" cy="94" rx="34" ry="48" fill="#635144" opacity="0.44" />
        </g>

        {/* Силуэты сходящихся ладоней над пластинкой (хлопок Сяоши и Лу Гуана) */}
        <g opacity={climaxActive ? '0.92' : '0.78'}>
          <path
            d="M170 96 C264 162 344 218 416 292 L374 334 C308 268 232 222 134 166 Z"
            fill="#8b5b3c"
            opacity="0.88"
          />
          <path
            d="M660 112 C568 176 498 228 432 296 L474 336 C546 270 612 228 702 178 Z"
            fill="#d9dfe6"
            opacity="0.88"
          />
        </g>

        {/* Точка хлопка: ударные кольца и вспышка света */}
        <g>
          <circle
            cx="428"
            cy="318"
            r={climaxActive ? 168 : 74}
            fill="none"
            stroke="#ffffff"
            strokeWidth={climaxActive ? '3' : '1.5'}
            opacity={climaxActive ? '0.68' : '0.28'}
          />
          <circle
            cx="428"
            cy="318"
            r={climaxActive ? 256 : 122}
            fill="none"
            stroke="#d8f0ff"
            strokeWidth={climaxActive ? '2' : '1'}
            opacity={climaxActive ? '0.42' : '0.16'}
          />
          <rect width="1280" height="720" fill="url(#act2-clap-glow)" />
        </g>

        {/* Правое затемнение под текстовую колонку text_quest */}
        <rect width="1280" height="720" fill="url(#act2-clap-right-scrim)" />
      </svg>
    </div>
  );
}
