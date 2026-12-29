/**
 * Атмосферные 16:9 SVG-декорации и финальный постскриптум Акта IV:
 * - Катсцена 9 (Сцена 3): ночной пригорок в парке, тёплый плед, термос с какао,
 *   силуэт Вязеля, запрокинувшего морду к чистому ноябрьскому небу с метеорами (Ноябрьские Ориониды);
 * - Сцена 4 (Эпилог-постскриптум): стол в тёплом свете с восстановленным сепийным портретом
 *   Лин Сюаня в аккуратном паспарту и кремовой запиской от Чэн Сяоши с P.S. от Лу Гуана.
 */

/**
 * Рендерит Катсцену 9: ночной пригорок в тихом парке под метеорным потоком Ноябрьские Ориониды.
 * @returns JSX-разметка Катсцены 9 Акта IV.
 */
export function ActFourOrionidsBackdrop() {
  return (
    <div
      className="act-stage-backdrop"
      aria-label="Катсцена 9: ночной пригорок в парке и метеорный поток Ноябрьские Ориониды"
    >
      <svg
        className="act-stage-backdrop__svg"
        viewBox="0 0 1280 720"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="c9-night-sky" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#040814" />
            <stop offset="52%" stopColor="#0b1a33" />
            <stop offset="86%" stopColor="#162d4d" />
            <stop offset="100%" stopColor="#1e3654" />
          </linearGradient>
          <linearGradient id="c9-meteor" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#a7e2f8" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#a7e2f8" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="c9-thermos-warmth" cx="46%" cy="76%" r="16%">
            <stop offset="0%" stopColor="#f0ba67" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="1280" height="720" fill="url(#c9-night-sky)" />

        {/* Россыпь чистых ноябрьских звёзд */}
        <g fill="#e8f5ff">
          <circle cx="96" cy="84" r="1.8" opacity="0.86" />
          <circle cx="178" cy="142" r="1.3" opacity="0.72" />
          <circle cx="242" cy="68" r="2.2" opacity="0.92" />
          <circle cx="334" cy="116" r="1.5" opacity="0.76" />
          <circle cx="426" cy="58" r="2" opacity="0.88" />
          <circle cx="512" cy="168" r="1.4" opacity="0.68" />
          <circle cx="608" cy="92" r="2.4" opacity="0.94" />
          <circle cx="696" cy="146" r="1.5" opacity="0.8" />
          <circle cx="774" cy="72" r="1.9" opacity="0.88" />
          <circle cx="848" cy="196" r="1.3" opacity="0.7" />
          <circle cx="942" cy="112" r="2.1" opacity="0.9" />
          <circle cx="1044" cy="78" r="1.6" opacity="0.8" />
          <circle cx="1156" cy="142" r="2.2" opacity="0.86" />
          <circle cx="122" cy="244" r="1.4" opacity="0.65" />
          <circle cx="288" cy="218" r="1.7" opacity="0.75" />
          <circle cx="472" cy="252" r="1.4" opacity="0.7" />
          <circle cx="648" cy="224" r="1.9" opacity="0.82" />
        </g>

        {/* Росчерки падающих метеоров (Ноябрьские Ориониды) */}
        <g stroke="url(#c9-meteor)" strokeLinecap="round">
          <line x1="214" y1="112" x2="366" y2="218" strokeWidth="2.8" />
          <line x1="518" y1="74" x2="684" y2="196" strokeWidth="3.2" />
          <line x1="116" y1="216" x2="224" y2="288" strokeWidth="2" />
          <line x1="654" y1="138" x2="774" y2="226" strokeWidth="2.2" />
          <line x1="364" y1="168" x2="448" y2="228" strokeWidth="1.8" />
        </g>

        {/* Силуэты тёмных деревьев парка на горизонте */}
        <path
          d="M0 492 Q90 426 168 470 Q242 408 326 462 Q408 424 476 476 Q568 416 664 468 Q752 432 848 486 L848 720 L0 720 Z"
          fill="#0a121d"
        />

        {/* Тихий ночной пригорок и расстеленный тёплый плед */}
        <path d="M0 548 Q380 478 860 564 L1280 612 L1280 720 L0 720 Z" fill="#101822" />
        <polygon points="154,650 568,582 652,664 218,720" fill="#5e3b2e" opacity="0.88" />
        <line x1="210" y1="646" x2="586" y2="594" stroke="#8f5d42" strokeWidth="3" opacity="0.55" />
        <line x1="258" y1="678" x2="622" y2="624" stroke="#8f5d42" strokeWidth="3" opacity="0.55" />

        {/* Силуэт Вязеля в тёплой куртке, запрокинувшего морду к небу */}
        <g>
          <path d="M276 648 C282 528 328 468 386 468 C444 468 476 526 488 648 Z" fill="#232c37" />
          {/* Голова, запрокинутая вверх к метеорам */}
          <ellipse cx="382" cy="430" rx="46" ry="42" transform="rotate(-18 382 430)" fill="#13171d" />
          <polygon points="342,402 318,364 366,386" fill="#13171d" />
          <polygon points="392,390 388,346 420,382" fill="#13171d" />
          {/* Отблеск звёздного неба в глазу */}
          <circle cx="400" cy="422" r="4" fill="#d9f3ff" opacity="0.88" />
          <circle cx="401" cy="421" r="1.6" fill="#ffffff" />
          {/* Тёплый клетчатый шарф */}
          <path d="M342 466 Q388 486 436 468 L442 496 Q388 514 336 494 Z" fill="#9c6a34" />
        </g>

        {/* Термос с горячим какао и лёгкий пар рядом на пледе */}
        <g>
          <rect x="536" y="554" width="32" height="72" rx="6" fill="#7c8c96" stroke="#2c3740" strokeWidth="3" />
          <rect x="538" y="544" width="28" height="14" rx="3" fill="#2a343d" />
          <path d="M552 538 Q544 520 554 504 Q562 492 550 478" fill="none" stroke="#dbe9f4" strokeWidth="2" opacity="0.34" />
        </g>

        <rect width="1280" height="720" fill="url(#c9-thermos-warmth)" />
      </svg>
    </div>
  );
}

/** Свойства экрана-постскриптума Сцены 4 Акта IV */
export interface ActFourPostscriptOverlayProps {
  /** Переход к странице поздравлений (/wishes) сразу после постскриптума */
  onOpenWishes?: () => void;
  /** Переход в начало истории (Акт I) */
  onReplayActOne: () => void;
  /** Возврат к началу Акта IV */
  onReplayActFour: () => void;
  /** Возврат на стартовую страницу приложения */
  onGoHome: () => void;
}

/**
 * Рендерит Сцену 4 (Постскриптум Акта IV): восстановленный сепийный портрет Лин Сюаня
 * в аккуратном паспарту рядом с кремовой запиской от Чэн Сяоши и припиской Лу Гуана.
 * @param props Обработчики завершающей навигации после прохождения новеллы.
 * @returns JSX-разметка эпилога-постскриптума Акта IV.
 */
export function ActFourPostscriptShowcase({
  onOpenWishes,
  onReplayActOne,
  onReplayActFour,
  onGoHome,
}: ActFourPostscriptOverlayProps) {
  return (
    <section
      className="act4-postscript"
      aria-label="Постскриптум: восстановленный портрет Лин Сюаня и записка из фотоателье Время"
    >
      <div className="act4-postscript__desk">
        {/* Левая часть: восстановленный дагеротип Лин Сюаня в матовом паспарту */}
        <figure className="act4-postscript__frame">
          <div className="act4-postscript__passepartout">
            <div className="act4-postscript__photo" aria-label="Восстановленный портрет Лин Сюаня у оптического прибора">
              <svg viewBox="0 0 320 400" className="act4-postscript__photo-svg" aria-hidden="true">
                <defs>
                  <radialGradient id="epilogue-sepia" cx="50%" cy="38%" r="68%">
                    <stop offset="0%" stopColor="#d9c298" />
                    <stop offset="56%" stopColor="#8a6f4c" />
                    <stop offset="100%" stopColor="#2e2318" />
                  </radialGradient>
                </defs>
                <rect width="320" height="400" fill="url(#epilogue-sepia)" />
                {/* Оптический прибор рядом с Лин Сюанем */}
                <line x1="214" y1="312" x2="286" y2="218" stroke="#47341f" strokeWidth="18" strokeLinecap="round" />
                <line x1="244" y1="274" x2="244" y2="392" stroke="#362717" strokeWidth="9" />
                {/* Силуэт и проявившиеся спокойные черты Лин Сюаня */}
                <path d="M58 400 C66 286 98 242 152 242 C206 242 232 284 238 400 Z" fill="#2c2117" />
                <ellipse cx="152" cy="176" rx="52" ry="56" fill="#241b13" />
                <polygon points="112,134 102,88 136,120" fill="#241b13" />
                <polygon points="192,134 202,88 168,120" fill="#241b13" />
                {/* Мягкие светлые блики на морде и спокойный, чуть усталый взгляд */}
                <ellipse cx="134" cy="174" rx="7" ry="4.5" fill="#e6cfa3" opacity="0.88" />
                <ellipse cx="170" cy="174" rx="7" ry="4.5" fill="#e6cfa3" opacity="0.88" />
                <circle cx="135" cy="174" r="2.6" fill="#261b12" />
                <circle cx="171" cy="174" r="2.6" fill="#261b12" />
                <path d="M138 200 Q152 208 166 200" fill="none" stroke="#c8ae82" strokeWidth="2.4" strokeLinecap="round" />
                {/* Старинный жилет и воротник */}
                <polygon points="134,242 152,278 170,242" fill="#d7c29e" opacity="0.85" />
                <rect x="8" y="8" width="304" height="384" fill="none" stroke="#3a2a1b" strokeOpacity="0.36" strokeWidth="2" />
              </svg>
            </div>
          </div>
          <figcaption className="act4-postscript__caption">
            Лин Сюань · автопортрет, 24 ноября 1859 г.
          </figcaption>
        </figure>

        {/* Правая часть: кремовая записка от Чэн Сяоши и приписка Лу Гуана */}
        <article className="act4-postscript__note">
          <p className="act4-postscript__note-tag">Фотоателье «Время» · пару дней спустя</p>

          <p className="act4-postscript__note-body">
            Во! Мы всё-таки нашли способ вытянуть снимок — Лу Гуан два вечера провозился с косым
            светом и цифровой обработкой, но оно того стоило. Смотри, какой у твоего предка
            спокойный взгляд! И да: не засиживайся больше сутками над своей курсовой, заглядывай к
            нам просто так на чай.
          </p>

          <p className="act4-postscript__note-sign">— Чэн Сяоши</p>

          <div className="act4-postscript__ps">
            <span className="act4-postscript__ps-label">P.S.</span>
            <p className="act4-postscript__ps-text">
              Оригинал пластинки аккуратно упаковали в защитный футляр, чтобы серебро не портилось
              дальше. — Лу Гуан
            </p>
          </div>

          <div className="act4-postscript__actions">
            {onOpenWishes && (
              <button
                type="button"
                className="game-pause-action game-pause-action--primary"
                onClick={onOpenWishes}
              >
                Поздравления →
              </button>
            )}
            <button
              type="button"
              className={`game-pause-action ${!onOpenWishes ? 'game-pause-action--primary' : ''}`.trim()}
              onClick={onReplayActOne}
            >
              Начать с Акта I
            </button>
            <button type="button" className="game-pause-action" onClick={onReplayActFour}>
              Пересмотреть Акт IV
            </button>
            <button type="button" className="game-pause-action" onClick={onGoHome}>
              На главную
            </button>
          </div>
        </article>
      </div>
    </section>
  );
}
