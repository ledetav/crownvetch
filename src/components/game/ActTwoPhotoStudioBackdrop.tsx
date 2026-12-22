/**
 * Атмосферный SVG-фон-заготовка интерьера фотоателье «Время» для Сцены 4 Акта II
 * (до подключения финального 16:9 фона первого этажа фотоателье).
 * Вынесен в отдельный модуль по принципу SRP.
 */

/**
 * Рендерит уютный интерьер фотоателье «Время» в мягком утреннем свете из витрины:
 * деревянные стены с рядами рамок и выцветших снимков, настенные часы, полки с камерами,
 * прилавок, настольную лампу с конусом света и часовую лупу.
 * @returns JSX-разметка фонового слоя Сцены 4 Акта II.
 */
export function ActTwoPhotoStudioBackdrop() {
  return (
    <div
      className="act-stage-backdrop"
      aria-label="Интерьер фотоателье «Время» в золотистом утреннем свете"
    >
      <svg
        className="act-stage-backdrop__svg"
        viewBox="0 0 1280 720"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="studio-wall" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#352a21" />
            <stop offset="54%" stopColor="#251e18" />
            <stop offset="100%" stopColor="#16120f" />
          </linearGradient>

          <linearGradient id="studio-window-glow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffeab0" stopOpacity="0.82" />
            <stop offset="55%" stopColor="#e8c279" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#b5884a" stopOpacity="0.2" />
          </linearGradient>

          <linearGradient id="studio-sun-beam" x1="6%" y1="12%" x2="66%" y2="86%">
            <stop offset="0%" stopColor="#ffefb8" stopOpacity="0.26" />
            <stop offset="52%" stopColor="#e5ba6a" stopOpacity="0.11" />
            <stop offset="100%" stopColor="#d49e48" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="studio-counter-top" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#4f3a2a" />
            <stop offset="100%" stopColor="#322319" />
          </linearGradient>

          <radialGradient id="studio-lamp-cone" cx="68%" cy="62%" r="24%">
            <stop offset="0%" stopColor="#fff2c8" stopOpacity="0.34" />
            <stop offset="58%" stopColor="#e2b462" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Тёплая деревянная стена фотоателье */}
        <rect width="1280" height="720" fill="url(#studio-wall)" />

        {/* Витринное окно слева с мягким утренним светом */}
        <g>
          <rect x="44" y="54" width="232" height="338" fill="url(#studio-window-glow)" />
          <rect
            x="44"
            y="54"
            width="232"
            height="338"
            fill="none"
            stroke="#2a2018"
            strokeWidth="12"
          />
          <line x1="160" y1="54" x2="160" y2="392" stroke="#2a2018" strokeWidth="7" />
          <line x1="44" y1="224" x2="276" y2="224" stroke="#2a2018" strokeWidth="7" />
          {/* Зеркальная надпись на витрине */}
          <text
            x="160"
            y="148"
            textAnchor="middle"
            fill="#2b2016"
            opacity="0.32"
            fontFamily="monospace"
            fontSize="20"
            letterSpacing="4"
          >
            ВРЕМЯ
          </text>
        </g>

        {/* Ряды рамок и выцветших снимков на задней стене */}
        <g stroke="#5b4532" strokeWidth="4">
          <rect x="348" y="88" width="96" height="122" fill="#2c2520" />
          <rect x="360" y="100" width="72" height="98" fill="#8b7a64" opacity="0.32" stroke="none" />

          <rect x="468" y="104" width="84" height="106" fill="#2c2520" />
          <rect x="478" y="114" width="64" height="86" fill="#7c6d5a" opacity="0.28" stroke="none" />

          <rect x="356" y="232" width="114" height="86" fill="#2b231d" />
          <rect x="368" y="242" width="90" height="66" fill="#9a886f" opacity="0.26" stroke="none" />

          <rect x="492" y="230" width="78" height="94" fill="#2c241e" />
          <rect x="502" y="240" width="58" height="74" fill="#736657" opacity="0.28" stroke="none" />

          <rect x="756" y="92" width="108" height="124" fill="#2a231e" />
          <rect x="768" y="104" width="84" height="100" fill="#8c7b66" opacity="0.26" stroke="none" />

          <rect x="888" y="114" width="92" height="104" fill="#2a231e" />
          <rect x="898" y="124" width="72" height="84" fill="#75685a" opacity="0.24" stroke="none" />
        </g>

        {/* Круглые настенные часы по центру задней стены */}
        <g>
          <circle cx="654" cy="144" r="46" fill="#1b1815" stroke="#7d6142" strokeWidth="6" />
          <circle cx="654" cy="144" r="38" fill="#dfd2b8" opacity="0.72" />
          <line x1="654" y1="144" x2="654" y2="118" stroke="#221b15" strokeWidth="3.2" strokeLinecap="round" />
          <line x1="654" y1="144" x2="676" y2="152" stroke="#221b15" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="654" cy="144" r="3.5" fill="#221b15" />
        </g>

        {/* Полка справа со стопкой картонных рамок и старыми камерами */}
        <g>
          <rect x="978" y="256" width="258" height="14" fill="#463325" />
          <rect x="978" y="366" width="258" height="14" fill="#463325" />
          {/* Старый фотоаппарат */}
          <rect x="1006" y="214" width="66" height="42" rx="4" fill="#1d2226" stroke="#5c6268" strokeWidth="2" />
          <circle cx="1039" cy="235" r="13" fill="#0d1114" stroke="#858e96" strokeWidth="2.5" />
          {/* Стопка картонных рамок */}
          <rect x="1102" y="226" width="94" height="30" fill="#7c6852" stroke="#423428" strokeWidth="2" />
          <line x1="1102" y1="236" x2="1196" y2="236" stroke="#423428" strokeWidth="2" />
          <line x1="1102" y1="246" x2="1196" y2="246" stroke="#423428" strokeWidth="2" />
          {/* Коробки с плёнками на нижней полке */}
          <rect x="1012" y="318" width="54" height="48" fill="#5e4b39" stroke="#30251c" strokeWidth="2" />
          <rect x="1078" y="328" width="76" height="38" fill="#3a454d" stroke="#21282d" strokeWidth="2" />
        </g>

        {/* Деревянная стойка-прилавок на переднем плане */}
        <g>
          <polygon points="108,494 1172,494 1236,568 44,568" fill="url(#studio-counter-top)" />
          <rect x="44" y="568" width="1192" height="152" fill="#231912" />
          <line x1="44" y1="568" x2="1236" y2="568" stroke="#6c513b" strokeWidth="3" />

          {/* Настольная лампа мастера справа на стойке */}
          <ellipse cx="944" cy="526" rx="34" ry="10" fill="#262c30" />
          <path d="M944 522 L958 432 L898 408" fill="none" stroke="#3b4348" strokeWidth="6" strokeLinecap="round" />
          <polygon points="872,396 922,418 898,448 854,424" fill="#2f4a46" stroke="#1b2a28" strokeWidth="2.5" />

          {/* Маленькая часовая лупа на дереве стойки */}
          <ellipse cx="812" cy="534" rx="16" ry="7" fill="#181c20" stroke="#98825d" strokeWidth="2" />
        </g>

        {/* Конус настольной лампы и золотистый утренний свет из витрины */}
        <polygon points="56,66 268,58 764,720 144,720" fill="url(#studio-sun-beam)" />
        <rect width="1280" height="720" fill="url(#studio-lamp-cone)" />

        {/* Золотисто-пыльная взвесь в утреннем луче */}
        <g fill="#fff0c2" opacity="0.54">
          <circle cx="212" cy="242" r="2.2" />
          <circle cx="288" cy="296" r="1.6" />
          <circle cx="334" cy="368" r="2.1" />
          <circle cx="412" cy="422" r="1.8" />
          <circle cx="256" cy="412" r="1.4" />
          <circle cx="486" cy="462" r="2.0" />
          <circle cx="378" cy="284" r="1.5" />
          <circle cx="552" cy="396" r="1.7" />
        </g>
      </svg>
    </div>
  );
}
