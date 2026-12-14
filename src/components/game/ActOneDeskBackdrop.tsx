/**
 * Процедурный 16:9 фон стола (вид сверху вниз) для Сцен 7 и 8 Акта I
 * (до подключения финального PNG-фона стола и двух PNG-оверлеев:
 * свёрнутого свёртка и развёрнутого свёртка с дневником и дагеротипом).
 * Поддерживает мягкую янтарную подсветку свёрнутого свёртка при удержании E / тапа,
 * живой отклик ослабления бечёвки по прогрессу удержания и подсветку ещё не осмотренных
 * предметов (дневника и пластинки дагеротипа) в хабе Сцены 8.
 */

/** Параметры состояния стола и оверлеев свёртка в Сценах 7 и 8 */
export interface ActOneDeskBackdropProps {
  /** Развёрнута ли уже холстина (false — оверлей свёрнутого свёртка; true — развёрнутого с дневником и дагеротипом) */
  unwrapped: boolean;
  /** Подсвечивать ли свёрнутый свёрток (интерактивный шаг Сцены 7) */
  highlightBundle: boolean;
  /** Текущий прогресс удержания разворачивания свёртка (0–1) для живого визуального отклика */
  unwrapProgress: number;
  /** Подсвечивать ли дневник на развёрнутой ткани (в хабе Сцены 8 до осмотра) */
  highlightDiary: boolean;
  /** Подсвечивать ли пластинку дагеротипа на развёрнутой ткани (в хабе Сцены 8 до осмотра) */
  highlightPhoto: boolean;
}

/**
 * Рендерит вид сверху вниз на деревянный стол в тёплом жёлтом свете лампы
 * с отодвинутыми ноутбуком и чашкой, а также переключаемыми оверлеями свёртка.
 * @param props Состояние развёрнутости, подсветки и прогресса удержания.
 * @returns JSX-разметка фонового 16:9 слоя стола.
 */
export function ActOneDeskBackdrop({
  unwrapped,
  highlightBundle,
  unwrapProgress,
  highlightDiary,
  highlightPhoto,
}: ActOneDeskBackdropProps) {
  // При удержании E / тапа узел бечёвки слегка натягивается и подрагивает, а края холстины приоткрываются
  const knotScale = 1 + unwrapProgress * 0.14;
  const bundleJitterX =
    !unwrapped && unwrapProgress > 0.02 ? Math.sin(unwrapProgress * 44) * 2.2 : 0;
  const twineOpacity = Math.max(0.28, 1 - unwrapProgress * 0.65);

  return (
    <div
      className="act-stage-backdrop act-desk-backdrop"
      aria-label={
        unwrapped
          ? 'Стол с развёрнутым свёртком: старый дневник и металлическая пластинка дагеротипа'
          : 'Стол со свёрнутым в льняную холстину свёртком'
      }
    >
      <svg
        className="act-stage-backdrop__svg"
        viewBox="0 0 1280 720"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          {/* Тёплый деревянный фон столешницы */}
          <linearGradient id="desk-wood-base" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1b1511" />
            <stop offset="48%" stopColor="#2b211a" />
            <stop offset="100%" stopColor="#15100d" />
          </linearGradient>

          {/* Ровный жёлтый свет из соседней комнаты / настольной лампы */}
          <radialGradient id="desk-lamp-glow" cx="56%" cy="38%" r="58%">
            <stop offset="0%" stopColor="#f0ca7d" stopOpacity="0.28" />
            <stop offset="46%" stopColor="#b5833e" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#080605" stopOpacity="0.56" />
          </radialGradient>

          {/* Холодный синеватый отблеск экрана отодвинутого ноутбука слева сверху */}
          <radialGradient id="desk-laptop-glow" cx="12%" cy="16%" r="30%">
            <stop offset="0%" stopColor="#4ec4d8" stopOpacity="0.24" />
            <stop offset="60%" stopColor="#1c4954" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#080b0e" stopOpacity="0" />
          </radialGradient>

          {/* Грубая потемневшая льняная холстина */}
          <linearGradient id="desk-linen-cloth" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9c896c" />
            <stop offset="46%" stopColor="#7c694e" />
            <stop offset="100%" stopColor="#564734" />
          </linearGradient>

          {/* Выцветший потёртый кожаный переплёт дневника XIX века */}
          <linearGradient id="desk-diary-leather" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#5c3627" />
            <stop offset="52%" stopColor="#422419" />
            <stop offset="100%" stopColor="#2a150e" />
          </linearGradient>

          {/* Тусклое окисленное серебро пластинки дагеротипа */}
          <linearGradient id="desk-daguerreotype-silver" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8fa3ab" />
            <stop offset="34%" stopColor="#526269" />
            <stop offset="66%" stopColor="#778c94" />
            <stop offset="100%" stopColor="#2e383d" />
          </linearGradient>
        </defs>

        {/* ===================== БАЗОВЫЙ ФОН СТОЛА (ВИД СВЕРХУ ВНИЗ) ===================== */}
        <rect width="1280" height="720" fill="url(#desk-wood-base)" />

        {/* Доски и волокна старой деревянной столешницы */}
        <g stroke="#120d0a" strokeOpacity="0.65" strokeWidth="2">
          <line x1="0" y1="128" x2="1280" y2="128" />
          <line x1="0" y1="264" x2="1280" y2="264" />
          <line x1="0" y1="408" x2="1280" y2="408" />
          <line x1="0" y1="556" x2="1280" y2="556" />
        </g>
        <g stroke="#4a3829" strokeOpacity="0.16" strokeWidth="1.5">
          <path d="M0 64 Q340 52 680 68 T1280 58" fill="none" />
          <path d="M0 198 Q410 212 820 194 T1280 206" fill="none" />
          <path d="M0 338 Q300 326 760 344 T1280 330" fill="none" />
          <path d="M0 482 Q440 494 860 476 T1280 490" fill="none" />
          <path d="M0 634 Q360 620 790 638 T1280 626" fill="none" />
        </g>

        {/* Отодвинутый к левому верхнему краю край ноутбука */}
        <g transform="translate(-38, -28) rotate(-11)">
          <rect
            x="0"
            y="0"
            width="284"
            height="196"
            rx="10"
            fill="#141b20"
            stroke="#31414a"
            strokeWidth="3"
          />
          <rect x="18" y="16" width="248" height="140" rx="4" fill="#10252f" />
          {/* Условные линии графиков курсовой на экране */}
          <polyline
            points="34,124 72,96 114,110 156,64 198,82 242,46"
            fill="none"
            stroke="#52c8da"
            strokeOpacity="0.72"
            strokeWidth="2.5"
          />
          <line x1="34" y1="136" x2="246" y2="136" stroke="#366270" strokeWidth="1.5" />
          <rect x="74" y="168" width="134" height="10" rx="3" fill="#212d34" />
        </g>

        {/* Отодвинутая к правому верхнему краю кружка с остывшим какао */}
        <g transform="translate(1078, 128)">
          <circle cx="0" cy="0" r="68" fill="#0d0907" fillOpacity="0.46" />
          <circle cx="0" cy="0" r="56" fill="#2a2f33" stroke="#535c63" strokeWidth="4" />
          {/* Ручка кружки */}
          <path
            d="M52 -12 C78 -12 78 18 52 18"
            fill="none"
            stroke="#535c63"
            strokeWidth="10"
            strokeLinecap="round"
          />
          {/* Остывшее какао внутри */}
          <circle cx="0" cy="0" r="46" fill="#3a271d" />
          <ellipse cx="-12" cy="-14" rx="18" ry="8" fill="#634637" fillOpacity="0.35" />
        </g>

        {/* Тёплый свет лампы и холодный отсвет ноутбука поверх столешницы */}
        <rect width="1280" height="720" fill="url(#desk-lamp-glow)" />
        <rect width="1280" height="720" fill="url(#desk-laptop-glow)" />

        {/* ===================== ОВЕРЛЕЙ 1: СВЁРНУТЫЙ СВЁРТОК (СЦЕНА 7) ===================== */}
        {!unwrapped && (
          <g
            transform={`translate(${bundleJitterX}, 0)`}
            className={highlightBundle ? 'game-overlay-image--highlighted' : undefined}
            data-desk-part="wrapped-bundle"
          >
            {/* Мягкая тень под увесистым свёртком */}
            <rect
              x="442"
              y="214"
              width="414"
              height="302"
              rx="16"
              fill="#070504"
              fillOpacity="0.62"
            />

            {/* Основное полотно потемневшей льняной холстины */}
            <rect
              x="432"
              y="198"
              width="416"
              height="304"
              rx="12"
              fill="url(#desk-linen-cloth)"
              stroke="#3b2f21"
              strokeWidth="3.5"
            />

            {/* Складки, перегибы и истлевшие тёмные пятна сырости по углам */}
            <path
              d="M432 238 L640 318 L848 234"
              fill="none"
              stroke="#483a28"
              strokeOpacity="0.72"
              strokeWidth="3"
            />
            <path
              d="M432 466 L640 388 L848 470"
              fill="none"
              stroke="#3c3021"
              strokeOpacity="0.65"
              strokeWidth="3"
            />
            <ellipse cx="478" cy="456" rx="34" ry="22" fill="#2c2218" fillOpacity="0.46" />
            <ellipse cx="806" cy="242" rx="30" ry="20" fill="#2c2218" fillOpacity="0.42" />

            {/* Отдельные растрёпанные сухие нити по краям ветхой ткани */}
            <g stroke="#9b896a" strokeOpacity="0.58" strokeWidth="1.4" strokeLinecap="round">
              <line x1="432" y1="264" x2="416" y2="270" />
              <line x1="432" y1="280" x2="420" y2="282" />
              <line x1="848" y1="418" x2="865" y2="426" />
              <line x1="848" y1="432" x2="862" y2="436" />
              <line x1="598" y1="502" x2="594" y2="516" />
            </g>

            {/* Поперечная и продольная ворсистая бечёвка с простым узлом (без сургучной печати) */}
            <g opacity={twineOpacity}>
              <line
                x1="430"
                y1="350"
                x2="850"
                y2="350"
                stroke="#3a2c1c"
                strokeWidth="12"
              />
              <line
                x1="430"
                y1="350"
                x2="850"
                y2="350"
                stroke="#c7b086"
                strokeWidth="6.5"
                strokeDasharray="10 4"
              />
              <line
                x1="640"
                y1="196"
                x2="640"
                y2="504"
                stroke="#3a2c1c"
                strokeWidth="12"
              />
              <line
                x1="640"
                y1="196"
                x2="640"
                y2="504"
                stroke="#c7b086"
                strokeWidth="6.5"
                strokeDasharray="10 4"
              />

              {/* Простой узел по центру свёртка */}
              <g transform={`translate(640, 350) scale(${knotScale})`}>
                <path
                  d="M-24 -8 Q-6 -26 12 -4 Q26 10 8 24"
                  fill="none"
                  stroke="#b99e72"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <path
                  d="M22 -14 Q6 8 -20 18"
                  fill="none"
                  stroke="#d1ba92"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                />
                <circle cx="0" cy="0" r="13" fill="#a88f64" stroke="#3a2c1c" strokeWidth="3" />
              </g>
            </g>
          </g>
        )}

        {/* ===================== ОВЕРЛЕЙ 2: РАЗВЁРНУТЫЙ СВЁРТОК (СЦЕНА 8) ===================== */}
        {unwrapped && (
          <g className="act-desk-unwrapped-enter" data-desk-part="unwrapped-bundle">
            {/* Тень под расправленной холстиной */}
            <polygon
              points="286,154 996,142 1034,548 258,560"
              fill="#070504"
              fillOpacity="0.54"
            />

            {/* Развёрнутая ветхая льняная холстина со складками */}
            <polygon
              points="280,148 988,136 1022,538 254,548"
              fill="url(#desk-linen-cloth)"
              stroke="#3b2f21"
              strokeWidth="3"
            />
            <path
              d="M280 148 L434 250 L254 548"
              fill="#5d4c37"
              fillOpacity="0.34"
            />
            <path
              d="M988 136 L856 266 L1022 538"
              fill="#4d3e2c"
              fillOpacity="0.38"
            />
            <line
              x1="434"
              y1="250"
              x2="856"
              y2="266"
              stroke="#453625"
              strokeOpacity="0.38"
              strokeWidth="2"
            />

            {/* Разорванная бечёвка и мелкая серая пыль-труха по краям ткани */}
            <path
              d="M312 184 Q346 154 398 168"
              fill="none"
              stroke="#bfa77e"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="8 3"
            />
            <path
              d="M918 494 Q956 508 982 478"
              fill="none"
              stroke="#bfa77e"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="8 3"
            />
            <g fill="#a9a192" fillOpacity="0.32">
              <circle cx="332" cy="488" r="3" />
              <circle cx="352" cy="506" r="2" />
              <circle cx="944" cy="214" r="2.8" />
              <circle cx="964" cy="236" r="2" />
              <circle cx="676" cy="508" r="2.6" />
              <circle cx="696" cy="496" r="1.8" />
            </g>

            {/* Предмет 1 (слева): Пухлый дневник в потрёпанном кожаном переплёте + листы-вставки */}
            <g
              className={highlightDiary ? 'game-overlay-image--highlighted' : undefined}
              data-desk-part="diary"
            >
              {/* Тень под толстым переплётом */}
              <rect
                x="374"
                y="206"
                width="260"
                height="304"
                rx="8"
                fill="#0a0604"
                fillOpacity="0.58"
              />

              {/* Выглядывающие из-под обложки пожелтевшие листы-вставки */}
              <polygon
                points="586,214 646,222 634,474 580,468"
                fill="#d9c69e"
                stroke="#85704c"
                strokeWidth="1.5"
              />
              <polygon
                points="426,470 622,462 616,512 434,508"
                fill="#cfb98d"
                stroke="#7c6846"
                strokeWidth="1.5"
              />
              {/* Поблёкшие рукописные строчки на выступающем листке */}
              <g stroke="#6c593e" strokeOpacity="0.52" strokeWidth="1.4">
                <line x1="598" y1="246" x2="632" y2="250" />
                <line x1="596" y1="264" x2="630" y2="268" />
                <line x1="596" y1="282" x2="626" y2="285" />
                <line x1="594" y1="300" x2="628" y2="304" />
                <line x1="454" y1="486" x2="588" y2="482" />
                <line x1="464" y1="498" x2="572" y2="495" />
              </g>

              {/* Кожаный переплёт и потрескавшийся корешок */}
              <rect
                x="366"
                y="196"
                width="250"
                height="300"
                rx="8"
                fill="url(#desk-diary-leather)"
                stroke="#1d0f0a"
                strokeWidth="3.5"
              />
              {/* Корешок слева с потёртыми рёбрами */}
              <rect x="366" y="196" width="32" height="300" rx="5" fill="#2c160f" />
              <g stroke="#6f4634" strokeOpacity="0.55" strokeWidth="2.5">
                <line x1="368" y1="246" x2="396" y2="246" />
                <line x1="368" y1="312" x2="396" y2="312" />
                <line x1="368" y1="382" x2="396" y2="382" />
                <line x1="368" y1="446" x2="396" y2="446" />
              </g>
              {/* Тиснёная рамка и потёртые уголки */}
              <rect
                x="412"
                y="214"
                width="186"
                height="264"
                rx="3"
                fill="none"
                stroke="#855a40"
                strokeOpacity="0.45"
                strokeWidth="2"
              />
              <rect
                x="422"
                y="224"
                width="166"
                height="244"
                fill="none"
                stroke="#855a40"
                strokeOpacity="0.28"
                strokeWidth="1"
              />
              {/* Выцветшая астрономическая эмблема на обложке */}
              <circle
                cx="505"
                cy="346"
                r="26"
                fill="none"
                stroke="#9e7351"
                strokeOpacity="0.42"
                strokeWidth="1.8"
              />
              <path
                d="M505 314 L509 342 L537 346 L509 350 L505 378 L501 350 L473 346 L501 342 Z"
                fill="#9e7351"
                fillOpacity="0.34"
              />
            </g>

            {/* Предмет 2 (справа): Металлическая пластинка дагеротипа в потемневшей рамке */}
            <g
              transform="translate(812, 360) rotate(7)"
              className={highlightPhoto ? 'game-overlay-image--highlighted' : undefined}
              data-desk-part="daguerreotype"
            >
              {/* Тень под рамкой */}
              <rect
                x="-82"
                y="-108"
                width="174"
                height="226"
                rx="6"
                fill="#070504"
                fillOpacity="0.62"
              />
              {/* Потемневшая металлическая рамка */}
              <rect
                x="-88"
                y="-114"
                width="176"
                height="228"
                rx="5"
                fill="#2b2620"
                stroke="#6b5c47"
                strokeWidth="3"
              />
              {/* Внутренняя латунная окантовка */}
              <rect
                x="-75"
                y="-101"
                width="150"
                height="202"
                fill="none"
                stroke="#8b734e"
                strokeOpacity="0.65"
                strokeWidth="2"
              />
              {/* Окисленная тускло-серебристая поверхность снимка */}
              <rect
                x="-68"
                y="-94"
                width="136"
                height="188"
                fill="url(#desk-daguerreotype-silver)"
              />
              {/* Едва угадываемый смазанный силуэт кота в полутёмной мастерской */}
              <ellipse cx="-6" cy="-18" rx="22" ry="26" fill="#232c31" fillOpacity="0.44" />
              <path
                d="M-40 66 Q-36 16 -6 12 Q24 16 30 66 Z"
                fill="#1d2529"
                fillOpacity="0.46"
              />
              {/* Условный силуэт латунного оптического прибора рядом */}
              <line
                x1="28"
                y1="-14"
                x2="48"
                y2="64"
                stroke="#293135"
                strokeOpacity="0.52"
                strokeWidth="7"
                strokeLinecap="round"
              />
              {/* Холодный диагональный отблеск металла под лампой */}
              <polygon
                points="-68,-94 24,-94 -68,18"
                fill="#d4eef5"
                fillOpacity="0.16"
              />
              {/* Паутинка мелких царапин и тёмное окисление по краям */}
              <g stroke="#d2e4ea" strokeOpacity="0.32" strokeWidth="1">
                <line x1="-54" y1="-60" x2="36" y2="-22" />
                <line x1="-42" y1="26" x2="48" y2="-8" />
                <line x1="-18" y1="-78" x2="22" y2="54" />
                <line x1="-58" y1="52" x2="12" y2="74" />
              </g>
              <rect
                x="-68"
                y="-94"
                width="136"
                height="188"
                fill="none"
                stroke="#181f22"
                strokeOpacity="0.72"
                strokeWidth="8"
              />
            </g>
          </g>
        )}
      </svg>
    </div>
  );
}
