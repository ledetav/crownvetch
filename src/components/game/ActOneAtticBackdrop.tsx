/**
 * Процедурный 16:9 фон чердака для Сцен 6.1, 6.2 и 6.3 Акта I
 * (до подключения финального PNG-фона и оверлеев сундука, половицы и ведра).
 * Визуально отражает все состояния сцены: сундук под течью / сдвинутый сундук,
 * приподнятая половица с краем свёртка, подсветка активного объекта,
 * плавный сдвиг сундука при удержании и оверлей поставленного голубого ведра.
 */

/** Параметры состояния чердака в Сцене 6 */
export interface ActOneAtticBackdropProps {
  /** Сдвинут ли уже тяжёлый сундук в сторону от стропила */
  chestMoved: boolean;
  /** Подсвечивать ли сундук мягким янтарным свечением (Сцена 6.1) */
  highlightChest: boolean;
  /** Текущий прогресс удержания сдвига сундука (0–1) для живого отклика */
  chestMoveProgress: number;
  /** Подсвечивать ли приподнятую половицу (Сцена 6.2) */
  highlightPlank: boolean;
  /** Находится ли ещё свёрток в тайнике под половицей */
  bundleInCache: boolean;
  /** Поставлено ли уже голубое эмалированное ведро под течь (конец Сцены 6.3) */
  bucketPlaced: boolean;
}

/**
 * Рендерит тёмный чердак под скатом крыши со всеми интерактивными слоями Сцены 6.
 * @param props Состояние сундука, половицы, тайника и ведра.
 * @returns JSX-разметка фонового 16:9 слоя чердака.
 */
export function ActOneAtticBackdrop({
  chestMoved,
  highlightChest,
  chestMoveProgress,
  highlightPlank,
  bundleInCache,
  bucketPlaced,
}: ActOneAtticBackdropProps) {
  // При удержании кнопки сундук визуально сдвигается влево и слегка подрагивает от усилия
  const chestShiftX = chestMoved ? -258 : -Math.round(chestMoveProgress * 110);
  const chestShakeY =
    !chestMoved && chestMoveProgress > 0.02 ? Math.sin(chestMoveProgress * 46) * 2.5 : 0;

  return (
    <div className="act-stage-backdrop act-attic-backdrop" aria-label="Старый чердак под скатом крыши">
      <svg
        className="act-stage-backdrop__svg"
        viewBox="0 0 1280 720"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          {/* Холодный отсвет уличного фонаря из слухового окна справа */}
          <radialGradient id="attic-window-glow" cx="84%" cy="28%" r="40%">
            <stop offset="0%" stopColor="#6fb3c8" stopOpacity="0.28" />
            <stop offset="45%" stopColor="#264756" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#060b0f" stopOpacity="0" />
          </radialGradient>

          {/* Тусклый луч фонарика, направленный к центру и стропильной балке */}
          <radialGradient id="attic-flashlight-pool" cx="50%" cy="62%" r="42%">
            <stop offset="0%" stopColor="#e8d8b5" stopOpacity="0.24" />
            <stop offset="42%" stopColor="#8fa8ad" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#05090c" stopOpacity="0" />
          </radialGradient>

          {/* Тёмная перспектива пола чердака */}
          <linearGradient id="attic-floor-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#141b20" />
            <stop offset="50%" stopColor="#1c2327" />
            <stop offset="100%" stopColor="#0d1216" />
          </linearGradient>

          {/* Корпус старого окованного сундука */}
          <linearGradient id="attic-chest-wood" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#5e442f" />
            <stop offset="55%" stopColor="#422f21" />
            <stop offset="100%" stopColor="#2a1d14" />
          </linearGradient>

          {/* Голубое эмалированное ведро */}
          <linearGradient id="attic-bucket-enamel" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#467285" />
            <stop offset="42%" stopColor="#72a7bd" />
            <stop offset="76%" stopColor="#54869c" />
            <stop offset="100%" stopColor="#355a6a" />
          </linearGradient>
        </defs>

        {/* Базовая темнота чердака */}
        <rect width="1280" height="720" fill="#080d11" />

        {/* Покатые деревянные скаты крыши */}
        <polygon points="0,330 640,36 1280,330 1280,0 0,0" fill="#0d1419" />
        <polygon points="0,330 640,36 1280,330 1280,470 0,470" fill="#10181d" />

        {/* Доски и стропильные балки */}
        <line x1="0" y1="330" x2="640" y2="36" stroke="#253038" strokeWidth="18" />
        <line x1="1280" y1="330" x2="640" y2="36" stroke="#1d272e" strokeWidth="18" />
        <line x1="210" y1="234" x2="210" y2="472" stroke="#182127" strokeWidth="16" />
        <line x1="1070" y1="234" x2="1070" y2="472" stroke="#151d23" strokeWidth="16" />

        {/* Центральная стропильная балка, по которой течёт вода */}
        <polygon points="622,42 664,42 678,468 616,468" fill="#1c252b" />
        <line x1="646" y1="64" x2="642" y2="466" stroke="#7ec9dc" strokeOpacity="0.34" strokeWidth="3" />

        {/* Слуховое окошко справа с мокрым стеклом */}
        <g transform="translate(970, 146)">
          <rect width="124" height="148" fill="#12242e" stroke="#2f3f48" strokeWidth="8" />
          <line x1="62" y1="0" x2="62" y2="148" stroke="#2a3942" strokeWidth="5" />
          <line x1="0" y1="74" x2="124" y2="74" stroke="#2a3942" strokeWidth="5" />
          <line x1="22" y1="22" x2="14" y2="54" stroke="#8fd0e0" strokeOpacity="0.4" strokeWidth="2" />
          <line x1="88" y1="32" x2="78" y2="68" stroke="#8fd0e0" strokeOpacity="0.36" strokeWidth="2" />
          <line x1="38" y1="90" x2="30" y2="128" stroke="#8fd0e0" strokeOpacity="0.3" strokeWidth="2" />
        </g>

        {/* Хлам в углах: старые коробки слева и облезлые перевязанные лыжи справа */}
        <g opacity="0.72">
          <rect x="44" y="346" width="124" height="106" fill="#182026" stroke="#27323a" strokeWidth="2" />
          <rect x="74" y="284" width="96" height="62" fill="#141c21" stroke="#252f37" strokeWidth="2" />
          <line x1="1142" y1="226" x2="1182" y2="486" stroke="#2b3840" strokeWidth="11" strokeLinecap="round" />
          <line x1="1164" y1="222" x2="1202" y2="486" stroke="#222d34" strokeWidth="11" strokeLinecap="round" />
          <line x1="1144" y1="342" x2="1194" y2="334" stroke="#7c6648" strokeWidth="3" />
        </g>

        {/* Пол чердака и рассохшиеся половицы */}
        <rect x="0" y="466" width="1280" height="254" fill="url(#attic-floor-grad)" />
        <line x1="0" y1="466" x2="1280" y2="466" stroke="#28333a" strokeWidth="3" />
        <line x1="0" y1="518" x2="1280" y2="518" stroke="#0d1216" strokeWidth="2" />
        <line x1="0" y1="576" x2="1280" y2="576" stroke="#0c1014" strokeWidth="2" />
        <line x1="0" y1="642" x2="1280" y2="642" stroke="#0b0f13" strokeWidth="2" />

        {/* Свет фонарика и отсвет окна */}
        <rect width="1280" height="720" fill="url(#attic-window-glow)" />
        <rect width="1280" height="720" fill="url(#attic-flashlight-pool)" />

        {/* Мокрый след на полу под стропилом + падающие капли */}
        <ellipse cx="642" cy="526" rx="54" ry="15" fill="#4f95aa" fillOpacity="0.22" />
        <ellipse cx="642" cy="526" rx="28" ry="8" fill="#88d3e4" fillOpacity="0.28" />
        <path
          d="M642 222 C645 232 645 239 642 242 C639 239 639 232 642 222 Z"
          fill="#9ee0ef"
          fillOpacity="0.72"
        />
        {!bucketPlaced && (
          <path
            d="M642 406 C645 416 645 423 642 426 C639 423 639 416 642 406 Z"
            fill="#9ee0ef"
            fillOpacity="0.65"
          />
        )}

        {/* Оверлей приподнятой половицы и тайника (открывается после сдвига сундука) */}
        {chestMoved && (
          <g
            className={highlightPlank ? 'game-overlay-image--highlighted' : undefined}
            data-attic-part="loose-plank"
          >
            {/* Тёмная щель-тайник под рассохшейся доской */}
            <polygon points="564,518 742,518 754,548 552,548" fill="#05080b" />
            {/* Выглядывающий край потемневшего льняного свёртка (пока не вытащен) */}
            {bundleInCache && (
              <g>
                <polygon
                  points="596,522 698,522 690,544 588,544"
                  fill="#8c7a5f"
                  stroke="#4c3e2b"
                  strokeWidth="2"
                />
                <line x1="636" y1="522" x2="630" y2="544" stroke="#3c2f1f" strokeWidth="2.5" />
                <line x1="664" y1="522" x2="658" y2="544" stroke="#3c2f1f" strokeWidth="2.5" />
              </g>
            )}
            {/* Приподнятая рассохшаяся половица */}
            <polygon
              points="554,516 746,500 756,524 562,536"
              fill="#352a22"
              stroke="#685443"
              strokeWidth="2"
            />
            <line x1="564" y1="523" x2="746" y2="508" stroke="#4d3d30" strokeWidth="1.5" />
          </g>
        )}

        {/* Оверлей старого покатого сундука (в Сцене 6.1 стоит под течью, в 6.2–6.3 сдвинут влево) */}
        <g
          transform={`translate(${chestShiftX}, ${chestShakeY})`}
          className={`act-attic-chest ${highlightChest ? 'game-overlay-image--highlighted' : ''}`}
          data-attic-part="chest"
        >
          {/* Тень под сундуком */}
          <ellipse cx="642" cy="542" rx="146" ry="20" fill="#040608" fillOpacity="0.72" />
          {/* Покатая округлая крышка */}
          <path
            d="M518 408 Q642 346 766 408 L766 426 L518 426 Z"
            fill="#4d3726"
            stroke="#221710"
            strokeWidth="3"
          />
          {/* Основной корпус сундука */}
          <rect
            x="520"
            y="424"
            width="244"
            height="112"
            fill="url(#attic-chest-wood)"
            stroke="#1f150e"
            strokeWidth="3"
          />
          {/* Железные потемневшие полосы оковки */}
          <rect x="546" y="388" width="14" height="148" fill="#293136" stroke="#14181b" strokeWidth="1.5" />
          <rect x="724" y="388" width="14" height="148" fill="#293136" stroke="#14181b" strokeWidth="1.5" />
          <rect x="518" y="420" width="248" height="12" fill="#232a2f" />
          {/* Старый замок по центру */}
          <rect x="628" y="422" width="28" height="30" fill="#3a4349" stroke="#14181b" strokeWidth="2" />
          <circle cx="642" cy="438" r="4" fill="#101417" />
          {/* Влажное пятно на покатой крышке, пока сундук стоит под течью */}
          {!chestMoved && (
            <ellipse cx="642" cy="390" rx="48" ry="12" fill="#6ab9ce" fillOpacity="0.28" />
          )}
        </g>

        {/* Оверлей поставленного голубого эмалированного ведра (включается в финале Сцены 6.3) */}
        {bucketPlaced && (
          <g className="act-attic-bucket-enter" data-attic-part="bucket">
            <ellipse cx="642" cy="534" rx="52" ry="11" fill="#04070a" fillOpacity="0.68" />
            <polygon
              points="596,442 688,442 676,530 608,530"
              fill="url(#attic-bucket-enamel)"
              stroke="#243e4a"
              strokeWidth="2.5"
            />
            <ellipse cx="642" cy="442" rx="46" ry="11" fill="#243a44" stroke="#8fc3d6" strokeWidth="2.5" />
            {/* Поверхность воды и круги от капли внутри ведра */}
            <ellipse cx="642" cy="445" rx="34" ry="6.5" fill="#5aa8be" fillOpacity="0.45" />
            <ellipse cx="642" cy="445" rx="14" ry="3" fill="none" stroke="#c3edf7" strokeOpacity="0.7" strokeWidth="1.5" />
            {/* Металлическая дужка */}
            <path
              d="M598 446 Q642 478 686 446"
              fill="none"
              stroke="#9eb5be"
              strokeWidth="2.5"
            />
          </g>
        )}
      </svg>
    </div>
  );
}
