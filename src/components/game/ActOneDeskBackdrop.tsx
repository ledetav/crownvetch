/**
 * Многослойный 16:9 фон стола (вид сверху вниз) для Сцен 7 и 8 Акта I.
 * Собирает композицию из готовых PNG-слоёв (базовый фон столешницы, оверлей ноутбука,
 * оверлей кружки и подсвечиваемый оверлей свёрнутого свёртка в Сцене 7).
 * Для Сцены 8 (развёрнутый свёрток) сохраняет те же PNG-слои стола, ноутбука и кружки,
 * а поверх выводит временный прозрачный SVG-слой развёрнутой холстины с дневником и дагеротипом
 * до подключения финальных PNG-оверлеев развёрнутого свёртка.
 */
import { ACT_ONE_DESK_BG, ACT_ONE_DESK_LAYERS } from '../../data/actOneScript';
import { getPreloadedAssetUrl } from '../../services/gameAssetPreloader';

/** Параметры состояния стола и оверлеев свёртка в Сценах 7 и 8 */
export interface ActOneDeskBackdropProps {
  /** Развёрнута ли уже холстина (false — PNG-оверлей свёрнутого свёртка; true — развёрнутый свёрток с дневником и дагеротипом) */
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
 * Рендерит вид сверху вниз на деревянный стол с готовыми PNG-слоями стола,
 * ноутбука, кружки какао и свёрнутого свёртка, а также слоем развёрнутого свёртка в Сцене 8.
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
  // При удержании E / тапа свёрток слегка подрагивает и приподнимается, давая тактильный отклик
  const isUnwrappingBundle = !unwrapped && unwrapProgress > 0.01;
  const bundleJitterX = isUnwrappingBundle ? Math.sin(unwrapProgress * 44) * 2.6 : 0;
  const bundleScale = isUnwrappingBundle ? 1 + unwrapProgress * 0.025 : 1;

  return (
    <div
      className="act-stage-backdrop act-desk-backdrop"
      aria-label={
        unwrapped
          ? 'Стол с развёрнутым свёртком: старый дневник и металлическая пластинка дагеротипа'
          : 'Стол со свёрнутым в льняную холстину свёртком'
      }
    >
      {/* 1. Базовый 16:9 фон столешницы (используется и в Сцене 7, и в Сцене 8) */}
      <img
        src={getPreloadedAssetUrl(ACT_ONE_DESK_BG)}
        alt="Поверхность деревянного стола сверху вниз"
        className="act-desk-layer act-desk-layer--base"
        decoding="sync"
        loading="eager"
        draggable={false}
      />

      {/* 2а. Оверлей свёрнутого свёртка (Сцена 7) — подсвечивается мягким янтарным контуром */}
      <img
        src={getPreloadedAssetUrl(ACT_ONE_DESK_LAYERS.bundle)}
        alt="Свёрнутый в старую льняную холстину и перевязанный бечёвкой свёрток"
        aria-hidden={unwrapped || undefined}
        className={`act-desk-layer ${
          unwrapped ? 'act-desk-layer--hidden' : ''
        } ${!unwrapped && highlightBundle ? 'game-overlay-image--highlighted' : ''} ${
          isUnwrappingBundle ? 'act-desk-layer--moving' : ''
        }`}
        style={
          isUnwrappingBundle
            ? { transform: `translate3d(${bundleJitterX}px, 0, 0) scale(${bundleScale})` }
            : undefined
        }
        data-desk-part="wrapped-bundle"
        decoding="sync"
        loading="eager"
        draggable={false}
      />

      {/* 2б. Временный прозрачный SVG-оверлей развёрнутого свёртка (Сцена 8) поверх реального PNG-фона стола */}
      {unwrapped && (
        <svg
          className="act-desk-unwrapped-svg"
          viewBox="0 0 1280 720"
          preserveAspectRatio="xMidYMid slice"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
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

          <g className="act-desk-unwrapped-enter" data-desk-part="unwrapped-bundle">
            {/* Тень под расправленной холстиной */}
            <polygon
              points="286,174 934,164 966,554 262,564"
              fill="#070504"
              fillOpacity="0.54"
            />

            {/* Развёрнутая ветхая льняная холстина со складками */}
            <polygon
              points="280,168 926,158 956,544 258,554"
              fill="url(#desk-linen-cloth)"
              stroke="#3b2f21"
              strokeWidth="3"
            />
            <path d="M280 168 L424 266 L258 554" fill="#5d4c37" fillOpacity="0.34" />
            <path d="M926 158 L814 278 L956 544" fill="#4d3e2c" fillOpacity="0.38" />
            <line
              x1="424"
              y1="266"
              x2="814"
              y2="278"
              stroke="#453625"
              strokeOpacity="0.38"
              strokeWidth="2"
            />

            {/* Разорванная бечёвка и мелкая серая пыль-труха по краям ткани */}
            <path
              d="M312 198 Q344 170 392 184"
              fill="none"
              stroke="#bfa77e"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="8 3"
            />
            <path
              d="M862 500 Q898 512 922 484"
              fill="none"
              stroke="#bfa77e"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="8 3"
            />
            <g fill="#a9a192" fillOpacity="0.32">
              <circle cx="332" cy="494" r="3" />
              <circle cx="352" cy="512" r="2" />
              <circle cx="892" cy="232" r="2.8" />
              <circle cx="910" cy="252" r="2" />
              <circle cx="654" cy="514" r="2.6" />
              <circle cx="674" cy="502" r="1.8" />
            </g>

            {/* Предмет 1 (слева): Пухлый дневник в потрёпанном кожаном переплёте + листы-вставки */}
            <g
              className={highlightDiary ? 'game-overlay-image--highlighted' : undefined}
              data-desk-part="diary"
            >
              {/* Тень под толстым переплётом */}
              <rect
                x="356"
                y="214"
                width="260"
                height="304"
                rx="8"
                fill="#0a0604"
                fillOpacity="0.58"
              />

              {/* Выглядывающие из-под обложки пожелтевшие листы-вставки */}
              <polygon
                points="568,222 628,230 616,482 562,476"
                fill="#d9c69e"
                stroke="#85704c"
                strokeWidth="1.5"
              />
              <polygon
                points="408,478 604,470 598,520 416,516"
                fill="#cfb98d"
                stroke="#7c6846"
                strokeWidth="1.5"
              />
              {/* Поблёкшие рукописные строчки на выступающем листке */}
              <g stroke="#6c593e" strokeOpacity="0.52" strokeWidth="1.4">
                <line x1="580" y1="254" x2="614" y2="258" />
                <line x1="578" y1="272" x2="612" y2="276" />
                <line x1="578" y1="290" x2="608" y2="293" />
                <line x1="576" y1="308" x2="610" y2="312" />
                <line x1="436" y1="494" x2="570" y2="490" />
                <line x1="446" y1="506" x2="554" y2="503" />
              </g>

              {/* Кожаный переплёт и потрескавшийся корешок */}
              <rect
                x="348"
                y="204"
                width="250"
                height="300"
                rx="8"
                fill="url(#desk-diary-leather)"
                stroke="#1d0f0a"
                strokeWidth="3.5"
              />
              {/* Корешок слева с потёртыми рёбрами */}
              <rect x="348" y="204" width="32" height="300" rx="5" fill="#2c160f" />
              <g stroke="#6f4634" strokeOpacity="0.55" strokeWidth="2.5">
                <line x1="350" y1="254" x2="378" y2="254" />
                <line x1="350" y1="320" x2="378" y2="320" />
                <line x1="350" y1="390" x2="378" y2="390" />
                <line x1="350" y1="454" x2="378" y2="454" />
              </g>
              {/* Тиснёная рамка и потёртые уголки */}
              <rect
                x="394"
                y="222"
                width="186"
                height="264"
                rx="3"
                fill="none"
                stroke="#855a40"
                strokeOpacity="0.45"
                strokeWidth="2"
              />
              <rect
                x="404"
                y="232"
                width="166"
                height="244"
                fill="none"
                stroke="#855a40"
                strokeOpacity="0.28"
                strokeWidth="1"
              />
              {/* Выцветшая астрономическая эмблема на обложке */}
              <circle
                cx="487"
                cy="354"
                r="26"
                fill="none"
                stroke="#9e7351"
                strokeOpacity="0.42"
                strokeWidth="1.8"
              />
              <path
                d="M487 322 L491 350 L519 354 L491 358 L487 386 L483 358 L455 354 L483 350 Z"
                fill="#9e7351"
                fillOpacity="0.34"
              />
            </g>

            {/* Предмет 2 (справа): Металлическая пластинка дагеротипа в потемневшей рамке */}
            <g
              transform="translate(772, 368) rotate(7)"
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
              <polygon points="-68,-94 24,-94 -68,18" fill="#d4eef5" fillOpacity="0.16" />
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
        </svg>
      )}

      {/* 3. Оверлей отодвинутого ноутбука слева сверху (виден и при свёрнутом, и при развёрнутом свёртке) */}
      <img
        src={getPreloadedAssetUrl(ACT_ONE_DESK_LAYERS.laptop)}
        alt="Отодвинутый к краю стола ноутбук"
        className="act-desk-layer"
        data-desk-part="laptop"
        decoding="sync"
        loading="eager"
        draggable={false}
      />

      {/* 4. Оверлей кружки какао справа сверху (виден и при свёрнутом, и при развёрнутом свёртке) */}
      <img
        src={getPreloadedAssetUrl(ACT_ONE_DESK_LAYERS.mug)}
        alt="Отодвинутая к краю стола кружка с какао"
        className="act-desk-layer"
        data-desk-part="mug"
        decoding="sync"
        loading="eager"
        draggable={false}
      />
    </div>
  );
}
