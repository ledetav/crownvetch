/**
 * Процедурный 16:9 фон раскрытого дневника в лапах Лин Вэя для Сцен 9.2 и 9.3 Акта I
 * (до подключения финального PNG-фона «Раскрытый дневник в лапах» + оверлеев стола гостиной
 * и испорченного бланка телеграммы).
 * Поддерживает пять визуальных состояний:
 * - 'endpaper': открыт форзац с владельческой надписью Лин Сюаня на левой странице;
 * - 'preview': форзац перевёрнут, видны убористые выцветшие строчки под диалоговым окном;
 * - 'reading': чистые пожелтевшие страницы под интерактивным слоем читалки ActOneDiaryReader;
 * - 'closing': последний разворот с бурой кляксой и (на финальном шаге) торчащим из корешка уголком бумаги;
 * - 'telegram': поверх раскрытого дневника наложен оверлей смятого испорченного бланка телеграммы (Сцена 9.3).
 */
import { DIARY_ENDPAPER_INSCRIPTION } from '../../data/actOneDiaryContent';

/** Режим отрисовки раскрытого дневника на фоновом слое */
export type ActOneDiaryBackdropMode = 'endpaper' | 'preview' | 'reading' | 'closing' | 'telegram';

/** Параметры визуального состояния фона раскрытого дневника */
export interface ActOneDiaryBackdropProps {
  /** Активное состояние разворота дневника */
  mode: ActOneDiaryBackdropMode;
  /** Показывать ли смятый уголок чужой бумаги, торчащий из корешка */
  showPeekingCorner?: boolean;
  /** Подсвечивать ли уголок бумаги янтарным свечением как интерактивное действие «Вытащить» */
  highlightPeekingCorner?: boolean;
}

/**
 * Рендерит вид сверху вниз на деревянный стол гостиной с краем ноутбука и кружкой какао,
 * лапы Лин Вэя и раскрытый потёртый дневник XIX века (а также оверлей телеграммы в Сцене 9.3).
 * @param props Режим разворота и флаги отображения/подсветки застрявшего уголка телеграммы.
 * @returns JSX-разметка фонового 16:9 слоя для Сцен 9.2 и 9.3.
 */
export function ActOneDiaryBackdrop({
  mode,
  showPeekingCorner = false,
  highlightPeekingCorner = false,
}: ActOneDiaryBackdropProps) {
  const ariaLabel =
    mode === 'telegram'
      ? 'Раскрытый дневник в лапах Лин Вэя с разложенным поверх испорченным бланком телеграммы'
      : mode === 'endpaper'
        ? 'Раскрытый дневник в лапах Лин Вэя: форзац с именем владельца Лин Сюань'
        : 'Раскрытый потёртый дневник XIX века на столе в лапах Лин Вэя';

  return (
    <div className="act-stage-backdrop act-diary-backdrop" aria-label={ariaLabel}>
      <svg
        className="act-stage-backdrop__svg"
        viewBox="0 0 1280 720"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          {/* Тёплая деревянная столешница гостиной */}
          <linearGradient id="diary-wood-base" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1b1410" />
            <stop offset="50%" stopColor="#2a2019" />
            <stop offset="100%" stopColor="#140f0c" />
          </linearGradient>

          {/* Мягкий тёплый свет с кухни / настольной лампы */}
          <radialGradient id="diary-lamp-glow" cx="56%" cy="34%" r="62%">
            <stop offset="0%" stopColor="#f3cc7e" stopOpacity="0.28" />
            <stop offset="48%" stopColor="#b9833d" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#080605" stopOpacity="0.58" />
          </radialGradient>

          {/* Холодный синеватый отсвет открытого ноутбука в левом верхнем углу */}
          <radialGradient id="diary-laptop-glow" cx="8%" cy="12%" r="28%">
            <stop offset="0%" stopColor="#4ec4d8" stopOpacity="0.24" />
            <stop offset="62%" stopColor="#1c4954" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#080b0e" stopOpacity="0" />
          </radialGradient>

          {/* Потёртый кожаный переплёт дневника XIX века */}
          <linearGradient id="diary-cover-leather" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#583325" />
            <stop offset="52%" stopColor="#3c2016" />
            <stop offset="100%" stopColor="#24120c" />
          </linearGradient>

          {/* Пожелтевшая от времени бумага левой и правой страниц */}
          <linearGradient id="diary-page-left" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#d8c39b" />
            <stop offset="78%" stopColor="#e5d4b2" />
            <stop offset="95%" stopColor="#bfa67e" />
            <stop offset="100%" stopColor="#856e4d" />
          </linearGradient>
          <linearGradient id="diary-page-right" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#836c4b" />
            <stop offset="6%" stopColor="#c4ac83" />
            <stop offset="26%" stopColor="#e7d6b4" />
            <stop offset="100%" stopColor="#d2bc93" />
          </linearGradient>

          {/* Смятый потемневший телеграфный бланк XIX века */}
          <linearGradient id="diary-telegram-paper" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#d7c59d" />
            <stop offset="46%" stopColor="#cbb58a" />
            <stop offset="100%" stopColor="#a89066" />
          </linearGradient>

          {/* Сырое чернильное размытие на нижней части бланка телеграммы */}
          <radialGradient id="diary-telegram-stain" cx="48%" cy="56%" r="54%">
            <stop offset="0%" stopColor="#1b1411" stopOpacity="0.9" />
            <stop offset="42%" stopColor="#2b211a" stopOpacity="0.82" />
            <stop offset="74%" stopColor="#4c3c2e" stopOpacity="0.54" />
            <stop offset="100%" stopColor="#776148" stopOpacity="0" />
          </radialGradient>

          {/* Мех лап Лин Вэя */}
          <linearGradient id="diary-paw-left" x1="0%" y1="0%" x2="100%" y2="80%">
            <stop offset="0%" stopColor="#836b5d" />
            <stop offset="52%" stopColor="#bda490" />
            <stop offset="100%" stopColor="#ded0be" />
          </linearGradient>
          <linearGradient id="diary-paw-right" x1="100%" y1="0%" x2="0%" y2="80%">
            <stop offset="0%" stopColor="#947866" />
            <stop offset="50%" stopColor="#ccb39c" />
            <stop offset="100%" stopColor="#e8dac8" />
          </linearGradient>

          {/* Мягкое янтарное свечение для интерактивного уголка телеграммы */}
          <filter id="diary-corner-glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="7" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter id="diary-book-shadow" x="-10%" y="-10%" width="120%" height="125%">
            <feDropShadow dx="0" dy="18" stdDeviation="16" floodColor="#050404" floodOpacity="0.72" />
          </filter>
          <filter id="diary-soft-blur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3.4" />
          </filter>
        </defs>

        {/* ===================== БАЗОВЫЙ ФОН СТОЛА ГОСТИНОЙ ===================== */}
        <rect width="1280" height="720" fill="url(#diary-wood-base)" />
        <g stroke="#120d0a" strokeOpacity="0.62" strokeWidth="2">
          <line x1="0" y1="126" x2="1280" y2="126" />
          <line x1="0" y1="268" x2="1280" y2="268" />
          <line x1="0" y1="414" x2="1280" y2="414" />
          <line x1="0" y1="564" x2="1280" y2="564" />
        </g>

        {/* Оверлей стола гостиной: край открытого ноутбука слева сверху */}
        <g transform="rotate(-14 96 62)" opacity="0.88">
          <rect x="-42" y="-36" width="232" height="144" rx="10" fill="#182026" stroke="#31414a" strokeWidth="2" />
          <rect x="-24" y="-18" width="196" height="106" rx="4" fill="#10252d" />
          <line x1="-8" y1="14" x2="132" y2="14" stroke="#4ec4d8" strokeOpacity="0.34" strokeWidth="3" />
          <line x1="-8" y1="34" x2="108" y2="34" stroke="#4ec4d8" strokeOpacity="0.22" strokeWidth="2.5" />
          <line x1="-8" y1="54" x2="146" y2="54" stroke="#4ec4d8" strokeOpacity="0.2" strokeWidth="2.5" />
        </g>

        {/* Оверлей стола гостиной: кружка с остывшим какао справа сверху */}
        <g transform="translate(1168 118)" opacity="0.92">
          <ellipse cx="6" cy="10" rx="58" ry="58" fill="#090706" opacity="0.48" />
          <path d="M44 -14 C72 -16 74 16 44 14" fill="none" stroke="#9d8d78" strokeWidth="11" strokeLinecap="round" />
          <circle cx="0" cy="0" r="52" fill="#b4a38c" stroke="#7d6e5b" strokeWidth="3" />
          <circle cx="0" cy="0" r="41" fill="#3a2319" />
          <ellipse cx="-10" cy="-10" rx="16" ry="9" fill="#5e3d2c" opacity="0.52" transform="rotate(-24 -10 -10)" />
        </g>

        <rect width="1280" height="720" fill="url(#diary-lamp-glow)" />
        <rect width="1280" height="720" fill="url(#diary-laptop-glow)" />

        {/* ===================== РАСКРЫТЫЙ ДНЕВНИК XIX ВЕКА ===================== */}
        <g filter="url(#diary-book-shadow)">
          {/* Обложка из потёртой кожи с оббитыми углами */}
          <rect
            x="166"
            y="42"
            width="948"
            height="588"
            rx="12"
            fill="url(#diary-cover-leather)"
            stroke="#6a4332"
            strokeOpacity="0.52"
            strokeWidth="2.5"
          />
          {/* Стопка пожелтевших страниц под верхним разворотом */}
          <rect x="184" y="54" width="912" height="564" rx="6" fill="#9f8965" />
          <rect x="190" y="58" width="900" height="556" rx="5" fill="#b59d76" />

          {/* Левая страница */}
          <path
            d="M196 62 L636 62 C638 62 640 66 640 72 L640 604 C640 608 638 610 634 610 L196 610 Z"
            fill="url(#diary-page-left)"
          />
          {/* Правая страница */}
          <path
            d="M640 72 C640 66 642 62 644 62 L1084 62 L1084 610 L646 610 C642 610 640 608 640 604 Z"
            fill="url(#diary-page-right)"
          />

          {/* Лёгкие пятна сырости и старины по углам бумаги */}
          <ellipse cx="236" cy="108" rx="66" ry="44" fill="#8b6f47" opacity="0.16" filter="url(#diary-soft-blur)" />
          <ellipse cx="1032" cy="560" rx="74" ry="52" fill="#7c603c" opacity="0.2" filter="url(#diary-soft-blur)" />
          <ellipse cx="640" cy="596" rx="110" ry="34" fill="#6f5536" opacity="0.16" filter="url(#diary-soft-blur)" />

          {/* Сгиб корешка по центру */}
          <line x1="640" y1="62" x2="640" y2="610" stroke="#4d3b27" strokeOpacity="0.6" strokeWidth="2.5" />

          {/* Содержимое страниц в режиме форзаца (scene-9-2-01..03) */}
          {mode === 'endpaper' && (
            <g>
              {/* Изящная старинная рамка форзаца на левой странице */}
              <rect
                x="236"
                y="112"
                width="354"
                height="282"
                rx="4"
                fill="none"
                stroke="#6b5236"
                strokeOpacity="0.34"
                strokeWidth="1.5"
              />
              <rect
                x="244"
                y="120"
                width="338"
                height="266"
                rx="2"
                fill="none"
                stroke="#6b5236"
                strokeOpacity="0.2"
                strokeWidth="1"
              />
              {/* Тонкая астрономическая звёздочка-виньетка сверху */}
              <g stroke="#5b432b" strokeOpacity="0.48" strokeWidth="1.2">
                <line x1="413" y1="142" x2="413" y2="166" />
                <line x1="401" y1="154" x2="425" y2="154" />
                <line x1="405" y1="146" x2="421" y2="162" />
                <line x1="421" y1="146" x2="405" y2="162" />
              </g>
              <foreignObject x="256" y="182" width="314" height="190">
                <div className="act-diary-endpaper-text">{DIARY_ENDPAPER_INSCRIPTION}</div>
              </foreignObject>

              {/* На правой странице — чистый обветшалый титульный лист с едва заметной разметкой */}
              <circle
                cx="862"
                cy="252"
                r="76"
                fill="none"
                stroke="#6e5638"
                strokeOpacity="0.16"
                strokeWidth="1.2"
                strokeDasharray="4 5"
              />
              <circle
                cx="862"
                cy="252"
                r="42"
                fill="none"
                stroke="#6e5638"
                strokeOpacity="0.14"
                strokeWidth="1"
              />
              <line x1="772" y1="252" x2="952" y2="252" stroke="#6e5638" strokeOpacity="0.14" strokeWidth="1" />
              <line x1="862" y1="162" x2="862" y2="342" stroke="#6e5638" strokeOpacity="0.14" strokeWidth="1" />
            </g>
          )}

          {/* Декоративная вязь убористых строк при перелистывании форзаца (scene-9-2-04..05) */}
          {mode === 'preview' && (
            <g stroke="#4a3827" strokeOpacity="0.42" strokeWidth="2.1" fill="none" strokeLinecap="round">
              {/* Левая страница: заголовок даты и частые росчерки */}
              <path d="M242 114 Q306 106 382 114" strokeWidth="2.8" strokeOpacity="0.54" />
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((idx) => (
                <path
                  key={`prev-l-${idx}`}
                  d={`M236 ${146 + idx * 28} Q330 ${138 + idx * 28} 432 ${147 + idx * 28} T594 ${144 + idx * 28}`}
                />
              ))}
              {/* Правая страница: частые убористые строчки и мини-эскиз угла на полях */}
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((idx) => (
                <path
                  key={`prev-r-${idx}`}
                  d={`M682 ${126 + idx * 28} Q782 ${134 + idx * 28} 892 ${124 + idx * 28} T1042 ${129 + idx * 28}`}
                />
              ))}
            </g>
          )}

          {/* Последний разворот с бурой кляксой и обрывком записи (scene-9-2-06..10 и scene-9-2-extract) */}
          {mode === 'closing' && (
            <g>
              {/* Выцветшие строчки 24 ноября на левой странице */}
              <g stroke="#4a3827" strokeOpacity="0.38" strokeWidth="2" fill="none" strokeLinecap="round">
                <path d="M242 112 Q314 104 396 112" strokeWidth="2.8" strokeOpacity="0.52" />
                {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => (
                  <path
                    key={`close-l-${idx}`}
                    d={`M236 ${146 + idx * 26} Q334 ${139 + idx * 26} 434 ${148 + idx * 26} T594 ${145 + idx * 26}`}
                  />
                ))}
              </g>
              {/* Жирная буро-чёрная клякса под оборванной строкой слева */}
              <g filter="url(#diary-soft-blur)" opacity="0.88">
                <ellipse cx="424" cy="396" rx="92" ry="30" transform="rotate(-7 424 396)" fill="#241812" />
                <ellipse cx="468" cy="410" rx="52" ry="20" transform="rotate(8 468 410)" fill="#312017" />
                <circle cx="332" cy="404" r="16" fill="#2b1c14" />
                <circle cx="526" cy="382" r="10" fill="#2b1c14" />
              </g>
              {/* Короткая угловатая прощальная запись 25 ноября на правой странице */}
              <g stroke="#39281d" strokeOpacity="0.54" strokeWidth="2.3" fill="none" strokeLinecap="round">
                <path d="M692 124 L832 121" strokeWidth="2.8" />
                <path d="M692 164 L768 162" strokeWidth="2.6" />
                <path d="M692 204 L1018 201" />
                <path d="M692 232 L1002 235" />
                <path d="M692 260 L962 258" />
              </g>
            </g>
          )}

          {/* Торчащий из сгиба корешка смятый уголок чужой бумаги (scene-9-2-10 и scene-9-2-extract) */}
          {showPeekingCorner && (
            <g
              className={highlightPeekingCorner ? 'act-diary-peeking-corner--highlighted' : undefined}
              filter={highlightPeekingCorner ? 'url(#diary-corner-glow)' : undefined}
            >
              {highlightPeekingCorner && (
                <path
                  d="M618 332 L688 286 L706 374 L636 410 Z"
                  fill="#e8be67"
                  opacity="0.34"
                />
              )}
              <path
                d="M624 342 L684 294 L698 370 L638 402 Z"
                fill="#cbb68f"
                stroke={highlightPeekingCorner ? '#f3cb77' : '#6c573c'}
                strokeWidth={highlightPeekingCorner ? '2.4' : '1.4'}
              />
              {/* Потемневший от сырости и чернил край уголка */}
              <path
                d="M652 320 L684 294 L698 370 L674 382 Z"
                fill="#4a392a"
                opacity="0.45"
              />
              <line x1="640" y1="354" x2="682" y2="330" stroke="#7d6748" strokeOpacity="0.55" strokeWidth="1.2" />
            </g>
          )}

          {/* ===================== ОВЕРЛЕЙ ИСПОРЧЕННОГО БЛАНКА ТЕЛЕГРАММЫ (СЦЕНА 9.3) ===================== */}
          {mode === 'telegram' && (
            <g className="act-diary-telegram-enter" transform="translate(640 278) rotate(-1.6) translate(-640 -278)">
              {/* Тень от разложенного поверх дневника бланка */}
              <rect x="336" y="84" width="608" height="392" rx="4" fill="#120c08" opacity="0.46" filter="url(#diary-soft-blur)" />
              {/* Сам мятый, истёртый на сгибах телеграфный бланк */}
              <path
                d="M342 82 L940 78 L944 466 L338 470 Z"
                fill="url(#diary-telegram-paper)"
                stroke="#7c6647"
                strokeWidth="2"
              />
              {/* Линии старых сгибов бумаги */}
              <line x1="340" y1="274" x2="942" y2="270" stroke="#7c6343" strokeOpacity="0.42" strokeWidth="2" />
              <line x1="642" y1="80" x2="640" y2="468" stroke="#7c6343" strokeOpacity="0.34" strokeWidth="1.8" />
              {/* Внутренняя типографская рамка бланка XIX века */}
              <rect
                x="362"
                y="100"
                width="558"
                height="350"
                fill="none"
                stroke="#3b2d22"
                strokeOpacity="0.56"
                strokeWidth="1.6"
              />
              <rect
                x="368"
                y="106"
                width="546"
                height="338"
                fill="none"
                stroke="#3b2d22"
                strokeOpacity="0.28"
                strokeWidth="1"
              />

              {/* Чёткая типографская шапка «ТЕЛЕГРАММА» и строка адресата */}
              <text
                x="640"
                y="150"
                textAnchor="middle"
                fill="#1d1612"
                fontFamily="Cinzel, Playfair Display, serif"
                fontSize="28"
                fontWeight="700"
                letterSpacing="7"
              >
                ТЕЛЕГРАММА
              </text>
              <line x1="406" y1="166" x2="874" y2="166" stroke="#2d2219" strokeOpacity="0.6" strokeWidth="1.5" />
              <text
                x="408"
                y="204"
                fill="#241b14"
                fontFamily="Cormorant Garamond, Playfair Display, serif"
                fontSize="22"
                fontWeight="600"
              >
                Кому: г-ну Лин Сюаню
              </text>
              <line x1="406" y1="216" x2="874" y2="216" stroke="#3b2d22" strokeOpacity="0.36" strokeWidth="1.2" />

              {/* Нижние размытые строки клерка — нечитаемое месиво под буро-чёрными потёками */}
              <g stroke="#2a2018" strokeOpacity="0.35" strokeWidth="2.4" fill="none" filter="url(#diary-soft-blur)">
                <path d="M408 262 Q510 250 612 266 T848 258" />
                <path d="M412 302 Q536 318 668 296 T856 306" />
                <path d="M406 344 Q520 332 646 350 T828 342" />
                <path d="M416 386 Q550 398 704 380 T842 392" />
              </g>
              {/* Густые чернильно-сырые потёки, начисто съевшие текст ниже адресата */}
              <g filter="url(#diary-soft-blur)">
                <ellipse cx="634" cy="336" rx="224" ry="96" fill="url(#diary-telegram-stain)" />
                <ellipse cx="524" cy="316" rx="112" ry="52" transform="rotate(-8 524 316)" fill="#221914" opacity="0.72" />
                <ellipse cx="732" cy="354" rx="120" ry="58" transform="rotate(6 732 354)" fill="#291f19" opacity="0.68" />
                <ellipse cx="628" cy="398" rx="146" ry="38" fill="#3a2c22" opacity="0.54" />
              </g>
            </g>
          )}
        </g>

        {/* ===================== ЛАПЫ ЛИН ВЭЯ ПО КРАЯМ ДНЕВНИКА ===================== */}
        {/* Левая лапа, придерживающая нижний левый край раскрытого дневника */}
        <g opacity="0.94">
          <path
            d="M46 650 L152 468 C172 444 206 436 222 454 C236 470 226 512 204 548 L138 692 Z"
            fill="url(#diary-paw-left)"
            stroke="#2a1f19"
            strokeOpacity="0.55"
            strokeWidth="2"
          />
          <path
            d="M178 468 C198 450 224 456 226 476 C228 494 212 518 194 522 C176 526 164 504 178 468 Z"
            fill="#e5d7c6"
            stroke="#5a473b"
            strokeOpacity="0.38"
            strokeWidth="1.5"
          />
        </g>

        {/* Правая лапа, придерживающая правый край раскрытого дневника */}
        <g opacity="0.94">
          <path
            d="M1234 646 L1128 464 C1108 440 1074 432 1058 450 C1044 466 1054 508 1076 544 L1142 688 Z"
            fill="url(#diary-paw-right)"
            stroke="#2a1f19"
            strokeOpacity="0.55"
            strokeWidth="2"
          />
          <path
            d="M1102 464 C1082 446 1056 452 1054 472 C1052 490 1068 514 1086 518 C1104 522 1116 500 1102 464 Z"
            fill="#ede1d0"
            stroke="#5a473b"
            strokeOpacity="0.38"
            strokeWidth="1.5"
          />
        </g>
      </svg>
    </div>
  );
}
