/**
 * Атмосферный SVG-фон-заготовка утренней улочки старого района после дождя для Сцены 3 Акта II
 * (до подключения финальной 16:9 катсцены дороги к фотоателье «Время»).
 * Вынесен в отдельный модуль по принципу SRP.
 */

/**
 * Рендерит тихую улочку после дождя: лазурное небо с кучерявыми облаками, переплетение проводов
 * между крышами невысоких домов, голые позднеосенние деревья, сверкающие лужи и вывеску «Время» впереди.
 * Правая часть мягко затемнена под текстовую колонку text_quest.
 * @returns JSX-разметка фонового слоя Сцены 3 Акта II.
 */
export function ActTwoStreetMorningBackdrop() {
  return (
    <div
      className="act-stage-backdrop"
      aria-label="Утренняя улочка старого района после дождя по пути к фотоателье «Время»"
    >
      <svg
        className="act-stage-backdrop__svg"
        viewBox="0 0 1280 720"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="act2-street-sky" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#4f88b8" />
            <stop offset="52%" stopColor="#8bb7d6" />
            <stop offset="100%" stopColor="#e8d4a2" />
          </linearGradient>

          <linearGradient id="act2-street-asphalt" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#262e36" />
            <stop offset="45%" stopColor="#1b2229" />
            <stop offset="100%" stopColor="#10151a" />
          </linearGradient>

          <linearGradient id="act2-puddle-sky" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#a7d2ec" stopOpacity="0.62" />
            <stop offset="55%" stopColor="#f5dfa9" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#6c9cc2" stopOpacity="0.34" />
          </linearGradient>

          <linearGradient id="act2-street-sun" x1="15%" y1="0%" x2="64%" y2="75%">
            <stop offset="0%" stopColor="#fff0bd" stopOpacity="0.3" />
            <stop offset="55%" stopColor="#f0c97a" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#f0c97a" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="act2-street-right-scrim" x1="46%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#060b0f" stopOpacity="0" />
            <stop offset="50%" stopColor="#060b0f" stopOpacity="0.68" />
            <stop offset="100%" stopColor="#05090d" stopOpacity="0.94" />
          </linearGradient>
        </defs>

        {/* Лазурное утреннее небо */}
        <rect width="1280" height="420" fill="url(#act2-street-sky)" />

        {/* Мягкие кучерявые облака */}
        <g fill="#f8f2e4" opacity="0.76">
          <ellipse cx="185" cy="112" rx="84" ry="26" />
          <ellipse cx="238" cy="102" rx="54" ry="22" />
          <ellipse cx="142" cy="122" rx="46" ry="18" />

          <ellipse cx="478" cy="88" rx="74" ry="22" opacity="0.72" />
          <ellipse cx="526" cy="96" rx="48" ry="16" opacity="0.65" />

          <ellipse cx="348" cy="182" rx="58" ry="16" opacity="0.54" />
        </g>

        {/* Мокрый асфальт и брусчатка переулка */}
        <rect x="0" y="388" width="1280" height="332" fill="url(#act2-street-asphalt)" />

        {/* Линии тротуара и перспективы переулка */}
        <polygon points="0,468 538,396 588,396 296,720 0,720" fill="#2e353d" opacity="0.74" />
        <line x1="0" y1="468" x2="538" y2="396" stroke="#454e57" strokeWidth="3" />
        <line x1="296" y1="720" x2="588" y2="396" stroke="#39424b" strokeWidth="2.5" />

        {/* Старенькие невысокие домики слева и в глубине переулка */}
        <g>
          {/* Ближний дом слева */}
          <polygon points="0,148 228,224 228,482 0,534" fill="#3a332d" />
          <polygon points="0,148 242,216 228,228 0,164" fill="#231e1b" />
          {/* Зашторенные окна с горшочками на подоконниках */}
          <rect x="44" y="246" width="54" height="74" fill="#1d262e" stroke="#625447" strokeWidth="4" />
          <rect x="128" y="272" width="48" height="66" fill="#222c35" stroke="#625447" strokeWidth="4" />
          <line x1="71" y1="246" x2="71" y2="320" stroke="#625447" strokeWidth="3" />
          <line x1="152" y1="272" x2="152" y2="338" stroke="#625447" strokeWidth="3" />

          {/* Средний дом чуть глубже */}
          <polygon points="228,248 416,296 416,442 228,482" fill="#4b3f35" />
          <polygon points="224,244 424,292 416,302 228,256" fill="#29231e" />
          <rect x="262" y="316" width="38" height="52" fill="#202a33" stroke="#756454" strokeWidth="3" />
          <rect x="332" y="330" width="36" height="48" fill="#202a33" stroke="#756454" strokeWidth="3" />

          {/* Домик с фотоателье «Время» в перспективе */}
          <rect x="416" y="308" width="166" height="122" fill="#52463a" />
          <polygon points="408,308 590,308 574,284 424,284" fill="#2b2520" />
          {/* Аккуратная вывеска фотоателье «Время» */}
          <rect
            x="448"
            y="330"
            width="102"
            height="26"
            rx="2"
            fill="#141e24"
            stroke="#e0be78"
            strokeWidth="1.6"
          />
          <text
            x="499"
            y="347"
            textAnchor="middle"
            fill="#f2e2be"
            fontFamily="monospace"
            fontSize="12"
            letterSpacing="2.4"
          >
            ВРЕМЯ
          </text>
          {/* Тёплая витрина и дверь */}
          <rect x="444" y="366" width="54" height="44" fill="#d9b26f" opacity="0.42" stroke="#2c241d" strokeWidth="2.5" />
          <rect x="510" y="366" width="34" height="64" fill="#27323b" stroke="#2c241d" strokeWidth="2.5" />

          {/* Дома справа, уходящие под текстовый блок */}
          <polygon points="620,256 960,164 960,478 620,420" fill="#2e2a28" />
          <polygon points="614,256 964,158 960,170 620,266" fill="#1b1817" />
        </g>

        {/* Голые позднеосенние ветви дерева у обочины */}
        <g stroke="#241e1a" strokeLinecap="round" fill="none">
          <path d="M294 472 L298 338" strokeWidth="7" />
          <path d="M298 386 L252 332 M272 356 L242 354" strokeWidth="3.5" />
          <path d="M298 364 L344 310 M322 336 L348 330" strokeWidth="3" />
          <path d="M298 342 L286 286 M292 314 L318 282" strokeWidth="2.5" />
        </g>

        {/* Чёрные нити проводов, связывающие крыши на фоне неба */}
        <g stroke="#11161b" strokeWidth="1.8" fill="none" opacity="0.86">
          <path d="M0 118 Q 290 198 690 132" />
          <path d="M0 144 Q 320 232 760 176" />
          <path d="M120 74 Q 420 176 820 112" opacity="0.7" />
          <path d="M210 218 Q 450 264 680 228" strokeWidth="1.4" opacity="0.72" />
        </g>

        {/* Сверкающие лужи-зеркала на асфальте и тротуаре */}
        <g>
          <ellipse cx="222" cy="596" rx="112" ry="28" fill="url(#act2-puddle-sky)" />
          <ellipse cx="218" cy="594" rx="76" ry="14" fill="#f7e6bd" opacity="0.28" />

          <ellipse cx="448" cy="518" rx="88" ry="20" fill="url(#act2-puddle-sky)" opacity="0.82" />
          <ellipse cx="522" cy="454" rx="52" ry="12" fill="url(#act2-puddle-sky)" opacity="0.7" />
        </g>

        {/* Утренний солнечный отсвет поверх улочки */}
        <polygon points="0,0 560,0 780,720 120,720" fill="url(#act2-street-sun)" />

        {/* Правое затемнение под текстовую колонку text_quest */}
        <rect width="1280" height="720" fill="url(#act2-street-right-scrim)" />
      </svg>
    </div>
  );
}
