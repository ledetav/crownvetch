/**
 * Процедурный 16:9 фон крупного плана лап Лин Вэя с пластинкой дагеротипа для Сцены 9.1 Акта I
 * (до подключения финального PNG-фона «Пластинка дагеротипа в лапах»).
 * Композиция размещена выше нижней диалоговой плашки, чтобы пластинка и держащие её за края
 * лапы полностью читались на экране. Поддерживает смену угла наклона и проявление силуэта
 * сквозь сизо-мутный окисел при ловле косого блика света.
 */

/** Параметры визуального состояния пластинки дагеротипа в лапах Лин Вэя */
export interface ActOneHandsPhotoBackdropProps {
  /** Поймал ли Лин Вэй косой блик (лёгкий наклон пластинки и живой отсвет на серебре) */
  plateTilted: boolean;
  /** Проступил ли сквозь дымку силуэт кота с оптическим прибором в мастерской */
  silhouetteRevealed: boolean;
  /** Перехватил ли Лин Вэй пластинку крепче за самые края рамки (шаги 9.1-08 и 9.1-09) */
  tightGrip: boolean;
}

/**
 * Рендерит крупный план лап Лин Вэя, бережно держащих за потемневшие кромки рамки
 * тяжёлую металлическую пластинку дагеротипа XIX века под тёплым боковым светом.
 * @param props Состояние наклона пластинки, видимости силуэта и хватки лап.
 * @returns JSX-разметка фонового 16:9 слоя для Сцены 9.1.
 */
export function ActOneHandsPhotoBackdrop({
  plateTilted,
  silhouetteRevealed,
  tightGrip,
}: ActOneHandsPhotoBackdropProps) {
  // Лёгкий сдвиг угла и усиление косого блика, когда Лин Вэй ловит нужное отражение
  const plateTransform = plateTilted
    ? tightGrip
      ? 'translate(640 278) rotate(-1.4) scale(1.015) translate(-640 -278)'
      : 'translate(640 278) rotate(-2.8) translate(-640 -278)'
    : 'translate(640 278) rotate(1.1) translate(-640 -278)';

  const silhouetteOpacity = silhouetteRevealed ? 0.86 : 0.14;
  const veilOpacity = silhouetteRevealed ? 0.56 : 0.84;
  const sheenOpacity = plateTilted ? 0.52 : 0.2;

  return (
    <div
      className="act-stage-backdrop act-hands-photo-backdrop"
      aria-label="Крупный план: лапы Лин Вэя держат за края старую металлическую пластинку дагеротипа с окислением и неясным силуэтом"
    >
      <svg
        className="act-stage-backdrop__svg"
        viewBox="0 0 1280 720"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          {/* Тёмная расфокусированная столешница и полумрак гостиной на заднем плане */}
          <linearGradient id="hp-bg-room" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#120e0b" />
            <stop offset="48%" stopColor="#1c1511" />
            <stop offset="100%" stopColor="#0b0908" />
          </linearGradient>

          {/* Тёплый жёлтый свет, расходящийся с кухни справа сверху */}
          <radialGradient id="hp-kitchen-light" cx="78%" cy="14%" r="64%">
            <stop offset="0%" stopColor="#f3ca79" stopOpacity="0.34" />
            <stop offset="42%" stopColor="#ba823c" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#090706" stopOpacity="0" />
          </radialGradient>

          {/* Слабый холодный отблеск экрана ноутбука слева в глубине кадра */}
          <radialGradient id="hp-laptop-rim" cx="12%" cy="22%" r="36%">
            <stop offset="0%" stopColor="#3bc7d6" stopOpacity="0.14" />
            <stop offset="65%" stopColor="#173842" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#080b0e" stopOpacity="0" />
          </radialGradient>

          {/* Потемневшая грубая металлическая рамка дагеротипа */}
          <linearGradient id="hp-frame-metal" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4f4337" />
            <stop offset="35%" stopColor="#2a221c" />
            <stop offset="72%" stopColor="#3c3228" />
            <stop offset="100%" stopColor="#191410" />
          </linearGradient>

          {/* Внутренняя латунная окантовка-паспарту XIX века */}
          <linearGradient id="hp-inner-brass" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9d7d4b" />
            <stop offset="46%" stopColor="#5e482b" />
            <stop offset="100%" stopColor="#7c6038" />
          </linearGradient>

          {/* Посеребрённая поверхность пластинки */}
          <linearGradient id="hp-silver-base" x1="12%" y1="0%" x2="88%" y2="100%">
            <stop offset="0%" stopColor="#6c7c83" />
            <stop offset="32%" stopColor="#434f56" />
            <stop offset="66%" stopColor="#7b8d94" />
            <stop offset="100%" stopColor="#262f35" />
          </linearGradient>

          {/* Косой зеркальный блик, пробегающий по пластинке при наклоне */}
          <linearGradient id="hp-oblique-sheen" x1="0%" y1="15%" x2="100%" y2="85%">
            <stop offset="0%" stopColor="#f5dfb0" stopOpacity="0" />
            <stop offset="36%" stopColor="#e8f2f5" stopOpacity="0.1" />
            <stop offset="50%" stopColor="#fff1d2" stopOpacity="0.54" />
            <stop offset="64%" stopColor="#9cd6de" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>

          {/* Радужно-маслянистые разводы окисления по краям серебра */}
          <radialGradient id="hp-tarnish-rainbow" cx="50%" cy="50%" r="54%">
            <stop offset="54%" stopColor="#242e34" stopOpacity="0" />
            <stop offset="74%" stopColor="#4a5f78" stopOpacity="0.34" />
            <stop offset="85%" stopColor="#7a4c6e" stopOpacity="0.4" />
            <stop offset="93%" stopColor="#9d7b42" stopOpacity="0.46" />
            <stop offset="100%" stopColor="#1b1613" stopOpacity="0.78" />
          </radialGradient>

          {/* Густое буро-сизое пятно сырости прямо в центре, скрывающее морду незнакомца */}
          <radialGradient id="hp-face-smudge" cx="52%" cy="46%" r="50%">
            <stop offset="0%" stopColor="#2c2524" stopOpacity="0.96" />
            <stop offset="38%" stopColor="#3b312f" stopOpacity="0.92" />
            <stop offset="66%" stopColor="#444e56" stopOpacity="0.74" />
            <stop offset="86%" stopColor="#5d4c3f" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#333c42" stopOpacity="0" />
          </radialGradient>

          {/* Светлый тёпло-кремовый мех лап Лин Вэя в мягком освещении */}
          <linearGradient id="hp-paw-fur-left" x1="0%" y1="0%" x2="100%" y2="80%">
            <stop offset="0%" stopColor="#7e675a" />
            <stop offset="48%" stopColor="#b59d8a" />
            <stop offset="100%" stopColor="#d7c5b2" />
          </linearGradient>
          <linearGradient id="hp-paw-fur-right" x1="100%" y1="0%" x2="0%" y2="80%">
            <stop offset="0%" stopColor="#927462" />
            <stop offset="46%" stopColor="#c7ae98" />
            <stop offset="100%" stopColor="#e4d6c4" />
          </linearGradient>

          {/* Тёмный рукав домашнего свитера / кофты Лин Вэя */}
          <linearGradient id="hp-sleeve" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2a2230" />
            <stop offset="55%" stopColor="#1e2431" />
            <stop offset="100%" stopColor="#141821" />
          </linearGradient>

          <clipPath id="hp-plate-inner-clip">
            <rect x="494" y="96" width="292" height="364" rx="4" />
          </clipPath>

          <filter id="hp-soft-blur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4.5" />
          </filter>
          <filter id="hp-deep-blur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="12" />
          </filter>
          <filter id="hp-plate-shadow" x="-15%" y="-15%" width="130%" height="135%">
            <feDropShadow dx="0" dy="22" stdDeviation="20" floodColor="#050404" floodOpacity="0.78" />
          </filter>
        </defs>

        {/* ===================== ЗАДНИЙ ПЛАН: СТОЛЕШНИЦА И КРАЙ ХОЛСТИНЫ ===================== */}
        <rect width="1280" height="720" fill="url(#hp-bg-room)" />

        {/* Расфокусированные доски стола и край распахнутой льняной ткани внизу */}
        <g filter="url(#hp-deep-blur)" opacity="0.62">
          <line x1="0" y1="220" x2="1280" y2="255" stroke="#0c0907" strokeWidth="5" />
          <line x1="0" y1="430" x2="1280" y2="462" stroke="#0c0907" strokeWidth="6" />
          <path
            d="M170 720 L315 470 Q640 438 975 486 L1120 720 Z"
            fill="#66553e"
            opacity="0.48"
          />
          <rect
            x="220"
            y="475"
            width="230"
            height="190"
            rx="10"
            transform="rotate(-11 335 570)"
            fill="#3a2017"
            opacity="0.66"
          />
          <ellipse cx="1065" cy="180" rx="145" ry="90" fill="#e6b764" opacity="0.16" />
        </g>

        {/* Свет с кухни и холодный боковой отблеск */}
        <rect width="1280" height="720" fill="url(#hp-kitchen-light)" />
        <rect width="1280" height="720" fill="url(#hp-laptop-rim)" />

        {/* ===================== ПЛАСТИНКА ДАГЕРОТИПА И ЛАПЫ ЛИН ВЭЯ ===================== */}
        <g
          className="act-hands-photo__plate-group"
          transform={plateTransform}
          filter="url(#hp-plate-shadow)"
        >
          {/* Внешняя потемневшая металлическая рамка */}
          <rect
            x="456"
            y="58"
            width="368"
            height="440"
            rx="10"
            fill="url(#hp-frame-metal)"
            stroke="#6d5c49"
            strokeOpacity="0.45"
            strokeWidth="2"
          />
          {/* Шершавые потёртые фаски рамки */}
          <rect
            x="466"
            y="68"
            width="348"
            height="420"
            rx="6"
            fill="none"
            stroke="#120e0b"
            strokeWidth="3"
          />
          {/* Внутренняя латунная окантовка XIX века */}
          <rect
            x="482"
            y="84"
            width="316"
            height="388"
            rx="5"
            fill="url(#hp-inner-brass)"
            stroke="#d8b67b"
            strokeOpacity="0.34"
            strokeWidth="1.4"
          />

          {/* Зеркальная посеребрённая пластинка внутри рамки */}
          <g clipPath="url(#hp-plate-inner-clip)">
            <rect x="494" y="96" width="292" height="364" fill="url(#hp-silver-base)" />

            {/* Проступающая под косым углом полутёмная мастерская XIX века и силуэт кота с оптическим прибором */}
            <g
              className="act-hands-photo__silhouette"
              opacity={silhouetteOpacity}
              filter="url(#hp-soft-blur)"
            >
              {/* Скошенный потолок мансарды и тусклое слуховое окно справа сверху */}
              <polygon points="494,96 786,96 786,210 494,145" fill="#181f24" opacity="0.82" />
              <rect
                x="708"
                y="128"
                width="52"
                height="74"
                rx="2"
                fill="#7a8c94"
                opacity="0.34"
              />
              <line x1="734" y1="128" x2="734" y2="202" stroke="#242c31" strokeWidth="3" />
              <line x1="708" y1="165" x2="760" y2="165" stroke="#242c31" strokeWidth="3" />

              {/* Тёмные стеллажи и полки на заднем плане */}
              <rect x="502" y="158" width="84" height="190" fill="#1d2429" opacity="0.65" />
              <line x1="504" y1="210" x2="584" y2="210" stroke="#4f5f66" strokeWidth="2" opacity="0.45" />
              <line x1="504" y1="264" x2="584" y2="264" stroke="#4f5f66" strokeWidth="2" opacity="0.45" />

              {/* Неясный кошачий силуэт (Лин Сюань): плечи, старинный жилет и голова */}
              <path
                d="M556 460 C558 378 574 334 612 318 C624 313 656 313 670 319 C704 334 716 378 720 460 Z"
                fill="#1b2227"
              />
              {/* Светлый блик воротника и манжеты */}
              <path
                d="M618 320 L640 356 L662 320 Z"
                fill="#8e9fa5"
                opacity="0.46"
              />
              {/* Контур головы и едва угадывающихся ушей (центр позже перекрыт буро-сизым пятном) */}
              <ellipse cx="640" cy="252" rx="46" ry="52" fill="#232c32" />
              <polygon points="598,224 606,174 630,210" fill="#1e262b" />
              <polygon points="682,224 674,174 650,210" fill="#1e262b" />

              {/* Странный латунный оптический прибор на верстаке слева спереди */}
              <g opacity="0.88">
                <rect x="506" y="370" width="128" height="90" fill="#171d20" />
                {/* Латунная труба и обойма оптики */}
                <path
                  d="M518 354 L608 310 L620 334 L530 378 Z"
                  fill="#907c59"
                  opacity="0.72"
                />
                <ellipse cx="614" cy="322" rx="10" ry="15" transform="rotate(-26 614 322)" fill="#b9a173" opacity="0.62" />
                {/* Стойка-тренога и микрометрический винт */}
                <line x1="564" y1="354" x2="554" y2="432" stroke="#7d6b4c" strokeWidth="7" />
                <line x1="564" y1="354" x2="586" y2="432" stroke="#5b4d37" strokeWidth="6" />
                <circle cx="570" cy="346" r="11" fill="#ab946a" opacity="0.68" />
              </g>
            </g>

            {/* Сизо-мутная плёнка окисла поверх серебра */}
            <rect
              className="act-hands-photo__veil"
              x="494"
              y="96"
              width="292"
              height="364"
              fill="#4b5a62"
              opacity={veilOpacity * 0.42}
            />

            {/* Радужно-маслянистые разводы окисления по краям пластинки */}
            <rect x="494" y="96" width="292" height="364" fill="url(#hp-tarnish-rainbow)" />

            {/* Тонкие маслянистые пятна по углам */}
            <ellipse cx="526" cy="134" rx="54" ry="38" fill="#6b4b73" opacity="0.22" filter="url(#hp-soft-blur)" />
            <ellipse cx="754" cy="422" rx="64" ry="44" fill="#417a82" opacity="0.22" filter="url(#hp-soft-blur)" />
            <ellipse cx="748" cy="136" rx="48" ry="32" fill="#9a743b" opacity="0.24" filter="url(#hp-soft-blur)" />

            {/* Густое буро-сизое пятно сырости строго по центру — на месте морды незнакомца */}
            <g filter="url(#hp-soft-blur)">
              <ellipse cx="642" cy="248" rx="68" ry="62" fill="url(#hp-face-smudge)" />
              <ellipse cx="628" cy="260" rx="44" ry="36" fill="#2c221f" opacity="0.66" />
              <ellipse cx="658" cy="236" rx="38" ry="30" fill="#3a454d" opacity="0.58" />
            </g>

            {/* Паутинка мелких царапин по серебряной поверхности */}
            <g stroke="#d5e4e8" strokeOpacity="0.24" strokeWidth="0.9" fill="none">
              <path d="M512 146 L596 198" />
              <path d="M742 124 L676 196" />
              <path d="M534 312 L614 282" />
              <path d="M686 346 L768 398" />
              <path d="M548 424 L652 386" />
              <path d="M604 114 L622 178" />
              <path d="M712 254 L774 226" />
              <path d="M510 248 L568 258" />
            </g>
            <g stroke="#1b2226" strokeOpacity="0.34" strokeWidth="0.8" fill="none">
              <path d="M514 148 L598 200" />
              <path d="M688 348 L770 400" />
              <path d="M550 426 L654 388" />
            </g>

            {/* Косой блик тёплого света по диагонали пластинки */}
            <rect
              className="act-hands-photo__sheen"
              x="470"
              y="76"
              width="340"
              height="404"
              fill="url(#hp-oblique-sheen)"
              opacity={sheenOpacity}
            />
          </g>

          {/* Декоративные потёртые заклёпки по углам старинной рамки */}
          <g fill="#7b6851" opacity="0.55">
            <circle cx="472" cy="74" r="3" />
            <circle cx="808" cy="74" r="3" />
            <circle cx="472" cy="482" r="3" />
            <circle cx="808" cy="482" r="3" />
          </g>

          {/* ===================== ЛАПЫ ЛИН ВЭЯ, ДЕРЖАЩИЕ ПЛАСТИНКУ ЗА КРАЯ ===================== */}
          {/* Левая лапа и край тёмного рукава (аккуратно держит левую кромку рамки) */}
          <g transform={tightGrip ? 'translate(5 0)' : 'translate(0 0)'}>
            <path
              d="M170 540 L376 346 L428 416 L248 640 Z"
              fill="url(#hp-sleeve)"
              stroke="#0f1218"
              strokeWidth="2"
            />
            {/* Кисть левой лапы, охватывающая внешний край рамки, не касаясь серебра */}
            <path
              d="M362 356 C394 316 426 286 456 284 C472 283 476 300 468 318 C462 332 464 368 468 394 C470 416 454 434 432 436 C400 438 368 410 356 382 Z"
              fill="url(#hp-paw-fur-left)"
              stroke="#2a201b"
              strokeOpacity="0.65"
              strokeWidth="2"
            />
            {/* Большой палец левой лапы строго на кромке рамки */}
            <path
              d="M428 292 C448 274 472 276 476 294 C480 310 468 334 452 342 C436 350 418 338 418 320 Z"
              fill="#dfd0be"
              stroke="#4d3d33"
              strokeOpacity="0.45"
              strokeWidth="1.6"
            />
            {/* Мягкие линии пальцев на ребре рамки */}
            <path d="M448 358 L467 356" stroke="#634f44" strokeOpacity="0.42" strokeWidth="2" strokeLinecap="round" />
            <path d="M446 382 L466 380" stroke="#634f44" strokeOpacity="0.42" strokeWidth="2" strokeLinecap="round" />
            <path d="M442 404 L462 404" stroke="#634f44" strokeOpacity="0.42" strokeWidth="2" strokeLinecap="round" />
          </g>

          {/* Правая лапа и край тёмного рукава (аккуратно держит правую кромку рамки) */}
          <g transform={tightGrip ? 'translate(-5 0)' : 'translate(0 0)'}>
            <path
              d="M1110 546 L904 342 L852 414 L1034 646 Z"
              fill="url(#hp-sleeve)"
              stroke="#0f1218"
              strokeWidth="2"
            />
            {/* Кисть правой лапы, подсвеченная тёплым светом с кухни */}
            <path
              d="M918 352 C886 312 854 282 824 280 C808 279 804 296 812 314 C818 328 816 364 812 390 C810 412 826 430 848 432 C880 434 912 406 924 378 Z"
              fill="url(#hp-paw-fur-right)"
              stroke="#2a201b"
              strokeOpacity="0.65"
              strokeWidth="2"
            />
            {/* Большой палец правой лапы строго на кромке рамки */}
            <path
              d="M852 288 C832 270 808 272 804 290 C800 306 812 330 828 338 C844 346 862 334 862 316 Z"
              fill="#ece0cf"
              stroke="#5c493d"
              strokeOpacity="0.4"
              strokeWidth="1.6"
            />
            {/* Мягкие линии пальцев на правом ребре рамки */}
            <path d="M832 354 L813 352" stroke="#6e584a" strokeOpacity="0.4" strokeWidth="2" strokeLinecap="round" />
            <path d="M834 378 L814 376" stroke="#6e584a" strokeOpacity="0.4" strokeWidth="2" strokeLinecap="round" />
            <path d="M838 400 L818 400" stroke="#6e584a" strokeOpacity="0.4" strokeWidth="2" strokeLinecap="round" />
          </g>
        </g>

        {/* Мягкая виньетка по углам 16:9 кадра для фокуса на пластинке */}
        <rect
          width="1280"
          height="720"
          fill="none"
          stroke="#060505"
          strokeOpacity="0.52"
          strokeWidth="64"
          filter="url(#hp-deep-blur)"
        />
      </svg>
    </div>
  );
}
