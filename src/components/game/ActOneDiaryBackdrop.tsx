/**
 * Многослойный 16:9 фон раскрытого дневника для Сцен 9.2 и 9.3 Акта I.
 * Собирает сцену на тех же готовых PNG-слоях стола, развёрнутой холстины, сдвинутых к углам
 * ноутбука и кружки какао, а поверх выводит увеличенный PNG-разворот дневника,
 * чтобы все 4 разворота текста свободно помещались на кремовых страницах.
 * Поддерживает пять визуальных состояний поверх реального PNG-разворота:
 * - 'endpaper': форзац с владельческой надписью Лин Сюаня на левой странице;
 * - 'preview': убористые выцветшие строчки под диалоговым окном при перелистывании;
 * - 'reading': чистые страницы PNG-дневника под интерактивным слоем читалки ActOneDiaryReader;
 * - 'closing': последний разворот с бурой кляксой и (на финальном шаге) торчащим из корешка уголком бумаги;
 * - 'telegram': поверх раскрытого дневника наложен оверлей смятого испорченного бланка телеграммы (Сцена 9.3).
 */
import {
  ACT_ONE_DIARY_SPREADS,
  DIARY_ENDPAPER_INSCRIPTION,
} from '../../data/actOneDiaryContent';
import { ACT_ONE_DESK_BG, ACT_ONE_DESK_LAYERS } from '../../data/actOneScript';
import { getPreloadedAssetUrl } from '../../services/gameAssetPreloader';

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
 * Рендерит вид сверху вниз на деревянный стол с развёрнутой холстиной, сдвинутыми ноутбуком и кружкой,
 * увеличенный PNG-разворот дневника XIX века и динамические слои (форзац, первый разворот, клякса, уголок и телеграмма).
 * @param props Режим разворота и флаги отображения/подсветки застрявшего уголка телеграммы.
 * @returns JSX-разметка многослойного 16:9 фона для Сцен 9.2 и 9.3.
 */
export function ActOneDiaryBackdrop({
  mode,
  showPeekingCorner = false,
  highlightPeekingCorner = false,
}: ActOneDiaryBackdropProps) {
  const ariaLabel =
    mode === 'telegram'
      ? 'Раскрытый дневник на столе с разложенным поверх испорченным бланком телеграммы'
      : mode === 'endpaper'
        ? 'Раскрытый дневник на столе: форзац с именем владельца Лин Сюань'
        : 'Раскрытый потёртый дневник XIX века на столе';

  const firstSpread = ACT_ONE_DIARY_SPREADS[0];
  const hasDynamicSvgOverlay =
    mode === 'endpaper' || mode === 'closing' || mode === 'telegram' || showPeekingCorner;

  return (
    <div className="act-stage-backdrop act-desk-backdrop act-diary-backdrop" aria-label={ariaLabel}>
      {/* 1. Базовый 16:9 фон деревянного стола */}
      <img
        src={getPreloadedAssetUrl(ACT_ONE_DESK_BG)}
        alt="Поверхность деревянного стола сверху вниз"
        className="act-desk-layer act-desk-layer--base"
        decoding="sync"
        loading="eager"
        draggable={false}
      />

      {/* 2. Развёрнутая льняная холстина под дневником */}
      <img
        src={getPreloadedAssetUrl(ACT_ONE_DESK_LAYERS.cloth)}
        alt="Развёрнутая ветхая льняная холстина на столе"
        className="act-desk-layer"
        decoding="sync"
        loading="eager"
        draggable={false}
      />

      {/* 3. Ноутбук в левом верхнем углу — сдвинут точно так же, как при развёрнутом свёртке */}
      <img
        src={getPreloadedAssetUrl(ACT_ONE_DESK_LAYERS.laptop)}
        alt="Отодвинутый к краю стола ноутбук"
        className="act-desk-layer act-desk-layer--laptop-shifted"
        decoding="sync"
        loading="eager"
        draggable={false}
      />

      {/* 4. Кружка с какао в правом верхнем углу — сдвинута точно так же, как при развёрнутом свёртке */}
      <img
        src={getPreloadedAssetUrl(ACT_ONE_DESK_LAYERS.mug)}
        alt="Отодвинутая к краю стола кружка с какао"
        className="act-desk-layer act-desk-layer--mug-shifted"
        decoding="sync"
        loading="eager"
        draggable={false}
      />

      {/* 5. Увеличенный PNG-разворот дневника XIX века */}
      <img
        src={getPreloadedAssetUrl(ACT_ONE_DESK_LAYERS.diaryOpen)}
        alt="Раскрытый разворот старого кожаного дневника с пожелтевшими страницами"
        className="act-desk-layer act-diary-spread-layer"
        data-diary-part="open-spread"
        decoding="sync"
        loading="eager"
        draggable={false}
      />

      {/* 5.5. Настоящий первый разворот дневника (12 ноября 1859) сразу после переворачивания форзаца */}
      {mode === 'preview' && firstSpread && (
        <div className="act-diary-preview-spread" aria-hidden="true">
          <div className="act-diary-reader__page-slot act-diary-reader__page-slot--left">
            <article className="act-diary-page act-diary-page--handwritten">
              {firstSpread.leftPage.dateHeading && (
                <h3 className="act-diary-page__date">{firstSpread.leftPage.dateHeading}</h3>
              )}
              {firstSpread.leftPage.paragraphs.map((paragraph, index) => (
                <p key={`preview-left-${index}`} className="act-diary-page__paragraph">
                  {paragraph}
                </p>
              ))}
            </article>
          </div>
          <div className="act-diary-reader__page-slot act-diary-reader__page-slot--right">
            <article className="act-diary-page act-diary-page--handwritten">
              {firstSpread.rightPage.dateHeading && (
                <h3 className="act-diary-page__date">{firstSpread.rightPage.dateHeading}</h3>
              )}
              {firstSpread.rightPage.paragraphs.map((paragraph, index) => (
                <p key={`preview-right-${index}`} className="act-diary-page__paragraph">
                  {paragraph}
                </p>
              ))}
            </article>
          </div>
        </div>
      )}

      {/* 6. Прозрачный SVG-слой поверх PNG-страниц для форзаца, кляксы, уголка и телеграммы */}
      {hasDynamicSvgOverlay && (
        <svg
          className="act-diary-overlay-svg"
          viewBox="0 0 1280 720"
          preserveAspectRatio="xMidYMid slice"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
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

            {/* Мягкое янтарное свечение для интерактивного уголка телеграммы */}
            <filter id="diary-corner-glow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="7" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <filter id="diary-soft-blur" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3.4" />
            </filter>
          </defs>

          {/* Содержимое страниц в режиме форзаца (scene-9-2-01..03) */}
          {mode === 'endpaper' && (
            <g>
              {/* Изящная старинная рамка форзаца на левой странице */}
              <rect
                x="266"
                y="96"
                width="320"
                height="282"
                rx="4"
                fill="none"
                stroke="#6b5236"
                strokeOpacity="0.34"
                strokeWidth="1.5"
              />
              <rect
                x="274"
                y="104"
                width="304"
                height="266"
                rx="2"
                fill="none"
                stroke="#6b5236"
                strokeOpacity="0.2"
                strokeWidth="1"
              />
              {/* Тонкая астрономическая звёздочка-виньетка сверху */}
              <g stroke="#5b432b" strokeOpacity="0.48" strokeWidth="1.2">
                <line x1="426" y1="126" x2="426" y2="150" />
                <line x1="414" y1="138" x2="438" y2="138" />
                <line x1="418" y1="130" x2="434" y2="146" />
                <line x1="434" y1="130" x2="418" y2="146" />
              </g>
              <foreignObject x="284" y="164" width="284" height="194">
                <div className="act-diary-endpaper-text">{DIARY_ENDPAPER_INSCRIPTION}</div>
              </foreignObject>

              {/* На правой странице — чистый обветшалый титульный лист с едва заметной разметкой */}
              <circle
                cx="854"
                cy="244"
                r="74"
                fill="none"
                stroke="#6e5638"
                strokeOpacity="0.18"
                strokeWidth="1.2"
                strokeDasharray="4 5"
              />
              <circle
                cx="854"
                cy="244"
                r="40"
                fill="none"
                stroke="#6e5638"
                strokeOpacity="0.16"
                strokeWidth="1"
              />
              <line x1="766" y1="244" x2="942" y2="244" stroke="#6e5638" strokeOpacity="0.16" strokeWidth="1" />
              <line x1="854" y1="156" x2="854" y2="332" stroke="#6e5638" strokeOpacity="0.16" strokeWidth="1" />
            </g>
          )}

          {/* Последний разворот с бурой кляксой и обрывком записи (scene-9-2-06..10 и scene-9-2-extract) */}
          {mode === 'closing' && (
            <g>
              <g stroke="#4a3827" strokeOpacity="0.38" strokeWidth="2" fill="none" strokeLinecap="round">
                <path d="M276 96 Q344 88 420 96" strokeWidth="2.6" strokeOpacity="0.52" />
                {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => (
                  <path
                    key={`close-l-${idx}`}
                    d={`M272 ${130 + idx * 26} Q358 ${123 + idx * 26} 446 ${132 + idx * 26} T584 ${129 + idx * 26}`}
                  />
                ))}
              </g>
              {/* Жирная буро-чёрная клякса под оборванной строкой слева */}
              <g filter="url(#diary-soft-blur)" opacity="0.88">
                <ellipse cx="430" cy="382" rx="88" ry="28" transform="rotate(-7 430 382)" fill="#241812" />
                <ellipse cx="472" cy="396" rx="48" ry="18" transform="rotate(8 472 396)" fill="#312017" />
                <circle cx="342" cy="390" r="15" fill="#2b1c14" />
                <circle cx="528" cy="368" r="9" fill="#2b1c14" />
              </g>
              {/* Короткая угловатая прощальная запись 25 ноября на правой странице */}
              <g stroke="#39281d" strokeOpacity="0.54" strokeWidth="2.2" fill="none" strokeLinecap="round">
                <path d="M704 112 L836 109" strokeWidth="2.6" />
                <path d="M704 152 L776 150" strokeWidth="2.4" />
                <path d="M704 192 L994 189" />
                <path d="M704 220 L982 223" />
                <path d="M704 248 L948 246" />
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
        </svg>
      )}
    </div>
  );
}
