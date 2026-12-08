/**
 * SVG-виджет электронных часов (z-index: 70) в духе часов Лу Гуана.
 * Реализует требования из src/data/tzBlogInterface.json:
 * - строгий вид сверху без перспективных искажений, корпус лежит ровно горизонтально;
 * - тёмно-графитовый прямоугольный корпус с аккуратными ушками и мягко подвёрнутым
 *   под корпус матовым серым ремешком;
 * - мягкая рассеянная тень под корпусом и ремешком для ощущения объёма поверх кадра;
 * - трёхслойная структура экрана:
 *   1) нижний слой корпуса и глубокого тёмно-синего экрана с градиентом;
 *   2) средний слой с динамическими цифрами времени, датой и обратным отсчётом 12:00;
 *   3) верхний полупрозрачный слой строго по форме экрана: диагональный блик стекла
 *      и внутренняя тень по краям рамки, лежащие поверх цифр.
 */
import { useId } from 'react';
import type { GameWatchState } from '../../types/game';

/** Свойства компонента SVG-часов */
export interface GameWatchWidgetProps {
  /** Текущее состояние дисплея часов (время, опциональные дата/таймер и визуальный режим) */
  watch: GameWatchState;
}

/**
 * Формирует доступное описание текущего состояния часов для скринридеров.
 * @param watch Состояние табло часов.
 * @returns Текстовая строка для aria-label.
 */
function buildWatchAriaLabel(watch: GameWatchState): string {
  const parts = [`Игровые часы: ${watch.time}`];
  if (watch.date) {
    parts.push(`дата ${watch.date}`);
  }
  if (watch.countdown) {
    parts.push(`остаток времени ${watch.countdown}`);
  }
  return parts.join(', ');
}

/**
 * Рендерит SVG-виджет электронных часов с разделением на корпус, табло и верхнее стекло.
 * @param props Состояние часов для отображения на LCD-экране.
 * @returns JSX-разметка виджета часов для слоя z-index: 70.
 */
export function GameWatchWidget({ watch }: GameWatchWidgetProps) {
  const uid = useId().replace(/:/g, '');
  const hasSecondaryRow = Boolean(watch.date || watch.countdown);

  const shadowFilterId = `${uid}-shadow`;
  const strapTopGradId = `${uid}-strap-top`;
  const strapBottomGradId = `${uid}-strap-bottom`;
  const bodyGradId = `${uid}-body-grad`;
  const bezelGradId = `${uid}-bezel-grad`;
  const screenGradId = `${uid}-screen-grad`;
  const screenFlashGradId = `${uid}-screen-flash`;
  const screenClipId = `${uid}-screen-clip`;
  const glassGlareGradId = `${uid}-glass-glare`;
  const innerTopShadowId = `${uid}-inner-top`;
  const innerLeftShadowId = `${uid}-inner-left`;
  const innerBottomShadowId = `${uid}-inner-bottom`;
  const innerRightShadowId = `${uid}-inner-right`;
  const digitGlowId = `${uid}-digit-glow`;

  return (
    <div
      className={`game-watch game-watch--${watch.mode}`}
      role="status"
      aria-live="off"
      aria-label={buildWatchAriaLabel(watch)}
    >
      <svg
        className="game-watch__svg"
        viewBox="0 0 264 164"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Мягкая рассеянная тень под корпусом и сложенным ремешком */}
          <filter
            id={shadowFilterId}
            x="-18%"
            y="-18%"
            width="136%"
            height="146%"
            colorInterpolationFilters="sRGB"
          >
            <feDropShadow
              dx="0"
              dy="8"
              stdDeviation="7.5"
              floodColor="#020508"
              floodOpacity="0.76"
            />
            <feDropShadow
              dx="0"
              dy="2"
              stdDeviation="2.2"
              floodColor="#000000"
              floodOpacity="0.55"
            />
          </filter>

          {/* Деликатное свечение символов электронного табло */}
          <filter id={digitGlowId} x="-15%" y="-20%" width="130%" height="140%">
            <feGaussianBlur stdDeviation="1.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Верхний край слегка подвёрнутого матового серого ремешка */}
          <linearGradient id={strapTopGradId} x1="132" y1="6" x2="132" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#353b40" />
            <stop offset="32%" stopColor="#586067" />
            <stop offset="72%" stopColor="#495057" />
            <stop offset="100%" stopColor="#262b2f" />
          </linearGradient>

          {/* Нижний край слегка подвёрнутого матового серого ремешка */}
          <linearGradient id={strapBottomGradId} x1="132" y1="130" x2="132" y2="158" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#24292d" />
            <stop offset="28%" stopColor="#4b5259" />
            <stop offset="70%" stopColor="#565e65" />
            <stop offset="100%" stopColor="#2e3439" />
          </linearGradient>

          {/* Графитовый прямоугольный корпус часов */}
          <linearGradient id={bodyGradId} x1="34" y1="24" x2="230" y2="140" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3c434a" />
            <stop offset="22%" stopColor="#282d33" />
            <stop offset="78%" stopColor="#1d2126" />
            <stop offset="100%" stopColor="#14181c" />
          </linearGradient>

          {/* Внутренний тонкий тёмно-графитовый обод вокруг стекла */}
          <linearGradient id={bezelGradId} x1="40" y1="31" x2="224" y2="133" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1a1f24" />
            <stop offset="50%" stopColor="#111519" />
            <stop offset="100%" stopColor="#232930" />
          </linearGradient>

          {/* Глубокий тёмно-синий фон экрана с мягким градиентом */}
          <linearGradient id={screenGradId} x1="48" y1="38" x2="216" y2="126" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0b1f31" />
            <stop offset="48%" stopColor="#0f2c42" />
            <stop offset="100%" stopColor="#071724" />
          </linearGradient>

          {/* Яркая циановая вспышка экрана для режима перехода сквозь дагеротип */}
          <radialGradient id={screenFlashGradId} cx="50%" cy="50%" r="65%">
            <stop offset="0%" stopColor="#58e5f5" stopOpacity="0.62" />
            <stop offset="58%" stopColor="#219db0" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#0b283b" stopOpacity="0" />
          </radialGradient>

          {/* Маска строго по форме экрана для верхнего блика и внутренней тени рамки */}
          <clipPath id={screenClipId}>
            <rect x="46" y="37" width="172" height="90" rx="5" />
          </clipPath>

          {/* Диагональный полупрозрачный блик стекла поверх цифр */}
          <linearGradient id={glassGlareGradId} x1="46" y1="37" x2="218" y2="127" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#e8f7ff" stopOpacity="0.22" />
            <stop offset="34%" stopColor="#d4f1ff" stopOpacity="0.06" />
            <stop offset="56%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="100%" stopColor="#9ed8ec" stopOpacity="0.06" />
          </linearGradient>

          {/* Внутренняя тень рамки экрана с четырёх сторон */}
          <linearGradient id={innerTopShadowId} x1="0" y1="37" x2="0" y2="51" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#02070c" stopOpacity="0.62" />
            <stop offset="100%" stopColor="#02070c" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={innerBottomShadowId} x1="0" y1="127" x2="0" y2="115" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#02070c" stopOpacity="0.54" />
            <stop offset="100%" stopColor="#02070c" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={innerLeftShadowId} x1="46" y1="0" x2="58" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#02070c" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#02070c" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={innerRightShadowId} x1="218" y1="0" x2="206" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#02070c" stopOpacity="0.46" />
            <stop offset="100%" stopColor="#02070c" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* ================================================================
            Слой 1 (нижний): тень, подвёрнутый матовый ремешок, корпус и пустой экран
            ================================================================ */}
        <g filter={`url(#${shadowFilterId})`}>
          {/* Верхний изгиб слегка застёгнутого/подвёрнутого под корпус ремешка */}
          <path
            d="M74 28 L78 13 C79 9.5 82 7.5 86 7.5 L178 7.5 C182 7.5 185 9.5 186 13 L190 28 Z"
            fill={`url(#${strapTopGradId})`}
            stroke="#2a3036"
            strokeWidth="1"
          />
          {/* Деликатные матовые полосы рельефа верхнего ремешка */}
          <line x1="84" y1="14" x2="180" y2="14" stroke="#707982" strokeOpacity="0.28" strokeWidth="1" />
          <line x1="80" y1="20" x2="184" y2="20" stroke="#181c20" strokeOpacity="0.45" strokeWidth="1" />

          {/* Нижний изгиб слегка застёгнутого/подвёрнутого под корпус ремешка */}
          <path
            d="M74 136 L78 151 C79 154.5 82 156.5 86 156.5 L178 156.5 C182 156.5 185 154.5 186 151 L190 136 Z"
            fill={`url(#${strapBottomGradId})`}
            stroke="#2a3036"
            strokeWidth="1"
          />
          <line x1="80" y1="144" x2="184" y2="144" stroke="#181c20" strokeOpacity="0.45" strokeWidth="1" />
          <line x1="84" y1="150" x2="180" y2="150" stroke="#707982" strokeOpacity="0.24" strokeWidth="1" />

          {/* Ушки крепления ремешка (lugs) сверху и снизу корпуса */}
          <rect x="64" y="21" width="14" height="12" rx="2.5" fill="#2b3137" stroke="#454d55" strokeWidth="0.9" />
          <rect x="186" y="21" width="14" height="12" rx="2.5" fill="#2b3137" stroke="#454d55" strokeWidth="0.9" />
          <rect x="64" y="131" width="14" height="12" rx="2.5" fill="#262b30" stroke="#3f474f" strokeWidth="0.9" />
          <rect x="186" y="131" width="14" height="12" rx="2.5" fill="#262b30" stroke="#3f474f" strokeWidth="0.9" />

          {/* Боковые плоские кнопки управления корпусом */}
          <rect x="29" y="52" width="5" height="18" rx="1.5" fill="#32383f" stroke="#4c555e" strokeWidth="0.7" />
          <rect x="29" y="94" width="5" height="18" rx="1.5" fill="#292f35" stroke="#454d55" strokeWidth="0.7" />
          <rect x="230" y="52" width="5" height="18" rx="1.5" fill="#32383f" stroke="#4c555e" strokeWidth="0.7" />
          <rect x="230" y="94" width="5" height="18" rx="1.5" fill="#292f35" stroke="#454d55" strokeWidth="0.7" />

          {/* Основной строгий прямоугольный корпус (тёмно-графитовый металл) */}
          <rect
            x="33"
            y="25"
            width="198"
            height="114"
            rx="11"
            fill={`url(#${bodyGradId})`}
            stroke="#4e5761"
            strokeWidth="1.2"
          />

          {/* Тонкая фаска по верхнему и внутреннему периметру корпуса */}
          <rect
            x="36"
            y="28"
            width="192"
            height="108"
            rx="9"
            fill="none"
            stroke="#6a7580"
            strokeOpacity="0.22"
            strokeWidth="0.9"
          />

          {/* Внутренняя рамка дисплея */}
          <rect
            x="42"
            y="33"
            width="180"
            height="98"
            rx="7"
            fill={`url(#${bezelGradId})`}
            stroke="#0b0e11"
            strokeWidth="1"
          />

          {/* Пустой экран (глубокий тёмно-синий градиент) */}
          <rect
            x="46"
            y="37"
            width="172"
            height="90"
            rx="5"
            fill={`url(#${screenGradId})`}
          />
        </g>

        {/* Деликатная подложка LCD-матрицы и свечение вспышки внутри экрана */}
        <g clipPath={`url(#${screenClipId})`}>
          {watch.mode === 'flash' && (
            <rect
              className="game-watch__screen-glow"
              x="46"
              y="37"
              width="172"
              height="90"
              fill={`url(#${screenFlashGradId})`}
            />
          )}

          {watch.mode === 'error' && (
            <rect
              x="46"
              y="37"
              width="172"
              height="90"
              fill="#d63638"
              fillOpacity="0.14"
            />
          )}

          {/* Едва заметные горизонтальные LCD-линии */}
          <line x1="46" y1="54" x2="218" y2="54" stroke="#6ec5da" strokeOpacity="0.06" strokeWidth="1" />
          <line x1="46" y1="74" x2="218" y2="74" stroke="#6ec5da" strokeOpacity="0.06" strokeWidth="1" />
          <line x1="46" y1="94" x2="218" y2="94" stroke="#6ec5da" strokeOpacity="0.06" strokeWidth="1" />
          <line x1="46" y1="114" x2="218" y2="114" stroke="#6ec5da" strokeOpacity="0.06" strokeWidth="1" />

          {/* ================================================================
              Слой 2 (средний): динамические цифры времени, дата и обратный отсчёт
              ================================================================ */}
          <g className="game-watch__digits-group" filter={`url(#${digitGlowId})`}>
            {/* Хроматическое двоение цифр в режиме глитча */}
            {watch.mode === 'glitch' && (
              <>
                <text
                  x="130"
                  y={hasSecondaryRow ? '86' : '95'}
                  textAnchor="middle"
                  className="game-watch__time"
                  fontSize={hasSecondaryRow ? '36' : '40'}
                  fill="#34b9c8"
                  fillOpacity="0.46"
                >
                  {watch.time}
                </text>
                <text
                  x="134.5"
                  y={hasSecondaryRow ? '85' : '94'}
                  textAnchor="middle"
                  className="game-watch__time"
                  fontSize={hasSecondaryRow ? '36' : '40'}
                  fill="#d63638"
                  fillOpacity="0.4"
                >
                  {watch.time}
                </text>
              </>
            )}

            {/* Основное время */}
            <text
              x="132"
              y={hasSecondaryRow ? '85' : '95'}
              textAnchor="middle"
              className="game-watch__time"
              fontSize={hasSecondaryRow ? '36' : '40'}
            >
              {watch.time}
            </text>

            {/* Нижняя строка даты эпохи и 12-часового обратного отсчёта */}
            {hasSecondaryRow && (
              <>
                <line
                  x1="58"
                  y1="97"
                  x2="206"
                  y2="97"
                  stroke="#5bc4d8"
                  strokeOpacity="0.28"
                  strokeWidth="1"
                />
                {watch.date && (
                  <text
                    x={watch.countdown ? '60' : '132'}
                    y="115"
                    textAnchor={watch.countdown ? 'start' : 'middle'}
                    className="game-watch__sub"
                    fontSize="11.5"
                  >
                    {watch.date}
                  </text>
                )}
                {watch.countdown && (
                  <text
                    x={watch.date ? '204' : '132'}
                    y="115"
                    textAnchor={watch.date ? 'end' : 'middle'}
                    className="game-watch__countdown"
                    fontSize="12"
                  >
                    {watch.countdown}
                  </text>
                )}
              </>
            )}
          </g>

          {/* ================================================================
              Слой 3 (верхний): полупрозрачный блик стекла и внутренняя тень рамки
              Лежит строго ПОВЕРХ цифр, чтобы они находились под стеклом
              ================================================================ */}
          <g style={{ pointerEvents: 'none' }}>
            {/* Общий мягкий отблеск стекла */}
            <rect
              x="46"
              y="37"
              width="172"
              height="90"
              fill={`url(#${glassGlareGradId})`}
            />

            {/* Тонкий диагональный блик стекла (основная и вторичная полоса) */}
            <polygon
              points="56,37 98,37 46,112 46,74"
              fill="#e4f7ff"
              fillOpacity="0.11"
            />
            <polygon
              points="108,37 120,37 64,127 52,127"
              fill="#e4f7ff"
              fillOpacity="0.075"
            />
            <polygon
              points="188,37 204,37 154,127 142,127"
              fill="#c9eefc"
              fillOpacity="0.045"
            />

            {/* Едва заметная внутренняя тень по всем четырём краям рамки */}
            <rect x="46" y="37" width="172" height="14" fill={`url(#${innerTopShadowId})`} />
            <rect x="46" y="115" width="172" height="12" fill={`url(#${innerBottomShadowId})`} />
            <rect x="46" y="37" width="12" height="90" fill={`url(#${innerLeftShadowId})`} />
            <rect x="206" y="37" width="12" height="90" fill={`url(#${innerRightShadowId})`} />

            {/* Тонкая внутренняя обводка стекла */}
            <rect
              x="46.5"
              y="37.5"
              width="171"
              height="89"
              rx="4.5"
              fill="none"
              stroke="#040a10"
              strokeOpacity="0.65"
              strokeWidth="1"
            />
          </g>
        </g>
      </svg>
    </div>
  );
}
