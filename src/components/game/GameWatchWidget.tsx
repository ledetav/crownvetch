/**
 * SVG-виджет электронных часов (z-index: 70) в духе часов Лу Гуана.
 * Реализует обновлённую композицию для нижнего правого угла 16:9 кадра:
 * - лёгкий поворот вбок и деликатная перспектива, создающие ощущение реально лежащего предмета;
 * - хорошо заметный матовый серый ремешок с сегментами, шлёвкой и мягким уходом под корпус;
 * - тёмно-графитовый прямоугольный корпус с объёмной боковой кромкой и плоскими кнопками;
 * - трёхслойная структура экрана:
 *   1) нижний слой корпуса, ремешка, тени и глубокого тёмно-синего экрана с градиентом;
 *   2) средний слой динамических цифр с мигающим электронным двоеточием, датой и таймером 12:00;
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

/** Разбитое на части время для независимой отрисовки мигающего двоеточия */
interface SplitWatchTime {
  /** Часы (левая часть до двоеточия) */
  left: string;
  /** Минуты (правая часть после двоеточия) */
  right: string;
  /** Присутствует ли разделитель «:» в переданной строке времени */
  hasColon: boolean;
}

/**
 * Разделяет строку времени (например, '22:40' или '--:--') на левую и правую части
 * для независимой анимации мигающего двоеточия на электронном табло.
 * @param rawTime Строка времени.
 * @returns Структура с часами, минутами и признаком наличия двоеточия.
 */
function splitWatchTime(rawTime: string): SplitWatchTime {
  const colonIdx = rawTime.indexOf(':');
  if (colonIdx === -1) {
    return { left: rawTime, right: '', hasColon: false };
  }
  return {
    left: rawTime.slice(0, colonIdx),
    right: rawTime.slice(colonIdx + 1),
    hasColon: true,
  };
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
 * Рендерит SVG-виджет электронных часов в лёгкой перспективе с видимым ремешком,
 * мигающим двоеточием и верхним слоем блика стекла.
 * @param props Состояние часов для отображения на LCD-экране.
 * @returns JSX-разметка виджета часов для слоя z-index: 70.
 */
export function GameWatchWidget({ watch }: GameWatchWidgetProps) {
  const uid = useId().replace(/:/g, '');
  const hasSecondaryRow = Boolean(watch.date || watch.countdown);
  const timeParts = splitWatchTime(watch.time);

  // Координаты цифр и двоеточия зависят от наличия второй строки (дата + отсчёт 12:00)
  const timeBaselineY = hasSecondaryRow ? 114 : 128;
  const timeFontSize = hasSecondaryRow ? 38 : 44;
  const colonTopY = hasSecondaryRow ? 92 : 103;
  const colonBottomY = hasSecondaryRow ? 105 : 118;
  const colonSize = hasSecondaryRow ? 4.4 : 4.8;

  const shadowFilterId = `${uid}-shadow`;
  const strapTopGradId = `${uid}-strap-top`;
  const strapBottomGradId = `${uid}-strap-bottom`;
  const strapUnderGradId = `${uid}-strap-under`;
  const bodySideGradId = `${uid}-body-side`;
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
      <div className="game-watch__perspective">
        <svg
          className="game-watch__svg"
          viewBox="0 0 320 236"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Мягкая рассеянная тень под корпусом и ремешком для объёма поверх кадра */}
            <filter
              id={shadowFilterId}
              x="-20%"
              y="-18%"
              width="145%"
              height="145%"
              colorInterpolationFilters="sRGB"
            >
              <feDropShadow
                dx="5"
                dy="11"
                stdDeviation="9"
                floodColor="#020508"
                floodOpacity="0.82"
              />
              <feDropShadow
                dx="2"
                dy="4"
                stdDeviation="2.8"
                floodColor="#000000"
                floodOpacity="0.6"
              />
            </filter>

            {/* Деликатное свечение символов электронного табло */}
            <filter id={digitGlowId} x="-18%" y="-22%" width="136%" height="144%">
              <feGaussianBlur stdDeviation="1.45" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* Верхняя часть матового серого ремешка с мягким уходом на изгиб */}
            <linearGradient id={strapTopGradId} x1="160" y1="8" x2="160" y2="60" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#262c31" />
              <stop offset="22%" stopColor="#4c545b" />
              <stop offset="56%" stopColor="#606972" />
              <stop offset="86%" stopColor="#4a5259" />
              <stop offset="100%" stopColor="#23282d" />
            </linearGradient>

            {/* Нижняя часть матового серого ремешка с шлёвкой и сгибом под корпус */}
            <linearGradient id={strapBottomGradId} x1="160" y1="170" x2="160" y2="228" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#22272b" />
              <stop offset="20%" stopColor="#4d555d" />
              <stop offset="54%" stopColor="#5f6871" />
              <stop offset="84%" stopColor="#434b52" />
              <stop offset="100%" stopColor="#21262a" />
            </linearGradient>

            {/* Внутренняя застёгнутая петля ремешка, уходящая под корпус */}
            <linearGradient id={strapUnderGradId} x1="160" y1="0" x2="160" y2="236" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1b2024" />
              <stop offset="50%" stopColor="#2c3339" />
              <stop offset="100%" stopColor="#171b1f" />
            </linearGradient>

            {/* Объёмная боковая стенка тёмно-графитового корпуса для эффекта толщины */}
            <linearGradient id={bodySideGradId} x1="56" y1="58" x2="274" y2="184" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#2a3037" />
              <stop offset="48%" stopColor="#181c21" />
              <stop offset="100%" stopColor="#0f1317" />
            </linearGradient>

            {/* Лицевая поверхность прямоугольного тёмно-графитового корпуса */}
            <linearGradient id={bodyGradId} x1="50" y1="50" x2="268" y2="176" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#424a53" />
              <stop offset="24%" stopColor="#2c3239" />
              <stop offset="76%" stopColor="#1e2328" />
              <stop offset="100%" stopColor="#15191e" />
            </linearGradient>

            {/* Внутренний тёмно-графитовый обод вокруг дисплея */}
            <linearGradient id={bezelGradId} x1="58" y1="59" x2="262" y2="169" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1b2026" />
              <stop offset="50%" stopColor="#111519" />
              <stop offset="100%" stopColor="#252c34" />
            </linearGradient>

            {/* Глубокий тёмно-синий экран с мягким градиентом */}
            <linearGradient id={screenGradId} x1="66" y1="65" x2="254" y2="163" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0a1f31" />
              <stop offset="48%" stopColor="#102e45" />
              <stop offset="100%" stopColor="#071623" />
            </linearGradient>

            {/* Циановая вспышка экрана (режим перехода сквозь дагеротип) */}
            <radialGradient id={screenFlashGradId} cx="50%" cy="50%" r="65%">
              <stop offset="0%" stopColor="#58e5f5" stopOpacity="0.64" />
              <stop offset="58%" stopColor="#219db0" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#0b283b" stopOpacity="0" />
            </radialGradient>

            {/* Маска строго по форме экрана для верхнего блика и внутренней тени рамки */}
            <clipPath id={screenClipId}>
              <rect x="66" y="65" width="188" height="98" rx="6" />
            </clipPath>

            {/* Полупрозрачный диагональный блик стекла поверх цифр */}
            <linearGradient id={glassGlareGradId} x1="66" y1="65" x2="254" y2="163" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#eaf8ff" stopOpacity="0.24" />
              <stop offset="34%" stopColor="#d4f1ff" stopOpacity="0.065" />
              <stop offset="56%" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="100%" stopColor="#9ed8ec" stopOpacity="0.06" />
            </linearGradient>

            {/* Внутренняя тень рамки по периметру экрана */}
            <linearGradient id={innerTopShadowId} x1="0" y1="65" x2="0" y2="80" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#02070c" stopOpacity="0.64" />
              <stop offset="100%" stopColor="#02070c" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={innerBottomShadowId} x1="0" y1="163" x2="0" y2="150" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#02070c" stopOpacity="0.56" />
              <stop offset="100%" stopColor="#02070c" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={innerLeftShadowId} x1="66" y1="0" x2="80" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#02070c" stopOpacity="0.54" />
              <stop offset="100%" stopColor="#02070c" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={innerRightShadowId} x1="254" y1="0" x2="240" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#02070c" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#02070c" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* ================================================================
              Слой 1 (нижний): рассеянная тень, видимый матовый ремешок, объёмный корпус и пустой экран
              ================================================================ */}
          <g filter={`url(#${shadowFilterId})`}>
            {/* Верхний сегмент матового серого ремешка с изгибом под корпус */}
            <path
              d="M96 14 C98 9.5 103 7.5 109 7.5 L211 7.5 C217 7.5 222 9.5 224 14 L228 24 L92 24 Z"
              fill={`url(#${strapUnderGradId})`}
            />
            <path
              d="M88 58 L94 21 C95.5 15 100 12 107 12 L213 12 C220 12 224.5 15 226 21 L232 58 Z"
              fill={`url(#${strapTopGradId})`}
              stroke="#2a3036"
              strokeWidth="1.1"
            />
            {/* Рельефные матовые грани верхнего ремешка */}
            <line x1="99" y1="22" x2="221" y2="22" stroke="#7c8791" strokeOpacity="0.34" strokeWidth="1.1" />
            <line x1="95" y1="33" x2="225" y2="33" stroke="#181c20" strokeOpacity="0.5" strokeWidth="1.2" />
            <line x1="96" y1="34.5" x2="224" y2="34.5" stroke="#75808a" strokeOpacity="0.24" strokeWidth="0.9" />
            <line x1="92" y1="45" x2="228" y2="45" stroke="#181c20" strokeOpacity="0.55" strokeWidth="1.2" />
            {/* Деликатные боковые прострочки/канты верхнего ремешка */}
            <line x1="104" y1="16" x2="99" y2="52" stroke="#7d8892" strokeOpacity="0.22" strokeWidth="1" />
            <line x1="216" y1="16" x2="221" y2="52" stroke="#171b1f" strokeOpacity="0.38" strokeWidth="1" />

            {/* Нижний сегмент матового серого ремешка с шлёвкой и мягким уходом под корпус */}
            <path
              d="M95 218 L99 224 C101 227.5 106 229 112 229 L208 229 C214 229 219 227.5 221 224 L225 218 Z"
              fill={`url(#${strapUnderGradId})`}
            />
            <path
              d="M88 170 L94 214 C95.5 220 100 223 107 223 L213 223 C220 223 224.5 220 226 214 L232 170 Z"
              fill={`url(#${strapBottomGradId})`}
              stroke="#2a3036"
              strokeWidth="1.1"
            />
            {/* Рельефные грани нижнего ремешка */}
            <line x1="92" y1="184" x2="228" y2="184" stroke="#181c20" strokeOpacity="0.52" strokeWidth="1.2" />
            <line x1="93" y1="185.5" x2="227" y2="185.5" stroke="#76818b" strokeOpacity="0.24" strokeWidth="0.9" />
            {/* Характерная шлёвка (keeper loop) на нижнем ремешке */}
            <rect
              x="90"
              y="194"
              width="140"
              height="13"
              rx="3"
              fill="#495159"
              stroke="#24292e"
              strokeWidth="1.1"
            />
            <line x1="94" y1="197" x2="226" y2="197" stroke="#7c8791" strokeOpacity="0.34" strokeWidth="1" />
            <line x1="94" y1="204" x2="226" y2="204" stroke="#1a1f24" strokeOpacity="0.5" strokeWidth="1" />
            {/* Отверстие застёжки под шлёвкой */}
            <rect x="155" y="212" width="10" height="4.2" rx="2" fill="#181c20" stroke="#646e78" strokeOpacity="0.26" strokeWidth="0.7" />

            {/* Ушки крепления ремешка (lugs) и стальные шпильки */}
            <rect x="78" y="45" width="16" height="15" rx="3" fill="#2c3239" stroke="#4d5660" strokeWidth="0.9" />
            <rect x="226" y="45" width="16" height="15" rx="3" fill="#282e34" stroke="#475059" strokeWidth="0.9" />
            <rect x="78" y="168" width="16" height="15" rx="3" fill="#262c32" stroke="#444d56" strokeWidth="0.9" />
            <rect x="226" y="168" width="16" height="15" rx="3" fill="#21262c" stroke="#3e464f" strokeWidth="0.9" />

            {/* Боковые плоские кнопки управления корпусом */}
            <rect x="47" y="80" width="6" height="20" rx="1.8" fill="#353c44" stroke="#535d67" strokeWidth="0.8" />
            <rect x="47" y="128" width="6" height="20" rx="1.8" fill="#2b3138" stroke="#49525c" strokeWidth="0.8" />
            <rect x="272" y="84" width="6" height="20" rx="1.8" fill="#262c33" stroke="#444d57" strokeWidth="0.8" />
            <rect x="272" y="132" width="6" height="20" rx="1.8" fill="#1f242a" stroke="#3c444d" strokeWidth="0.8" />

            {/* Экструдированная объёмная стенка корпуса (создаёт физическую толщину в перспективе) */}
            <rect
              x="57"
              y="59"
              width="216"
              height="122"
              rx="13"
              fill={`url(#${bodySideGradId})`}
              stroke="#2a3138"
              strokeWidth="1"
            />

            {/* Основной строгий прямоугольный корпус (тёмно-графитовый металл) */}
            <rect
              x="52"
              y="52"
              width="216"
              height="122"
              rx="12"
              fill={`url(#${bodyGradId})`}
              stroke="#535d68"
              strokeWidth="1.2"
            />

            {/* Тонкая металлическая фаска по верхнему и внутреннему периметру корпуса */}
            <rect
              x="55.5"
              y="55.5"
              width="209"
              height="115"
              rx="9.5"
              fill="none"
              stroke="#768390"
              strokeOpacity="0.25"
              strokeWidth="0.9"
            />

            {/* Внутренняя тёмная рамка дисплея */}
            <rect
              x="61"
              y="60.5"
              width="198"
              height="107"
              rx="8"
              fill={`url(#${bezelGradId})`}
              stroke="#0a0d10"
              strokeWidth="1.1"
            />

            {/* Пустой экран (глубокий тёмно-синий градиент) */}
            <rect
              x="66"
              y="65"
              width="188"
              height="98"
              rx="6"
              fill={`url(#${screenGradId})`}
            />
          </g>

          {/* Деликатная подложка LCD-матрицы и свечение вспышки внутри экрана */}
          <g clipPath={`url(#${screenClipId})`}>
            {watch.mode === 'flash' && (
              <rect
                className="game-watch__screen-glow"
                x="66"
                y="65"
                width="188"
                height="98"
                fill={`url(#${screenFlashGradId})`}
              />
            )}

            {watch.mode === 'error' && (
              <rect
                x="66"
                y="65"
                width="188"
                height="98"
                fill="#d63638"
                fillOpacity="0.15"
              />
            )}

            {/* Едва заметные горизонтальные LCD-линии */}
            <line x1="66" y1="84" x2="254" y2="84" stroke="#6ec5da" strokeOpacity="0.06" strokeWidth="1" />
            <line x1="66" y1="106" x2="254" y2="106" stroke="#6ec5da" strokeOpacity="0.06" strokeWidth="1" />
            <line x1="66" y1="128" x2="254" y2="128" stroke="#6ec5da" strokeOpacity="0.06" strokeWidth="1" />
            <line x1="66" y1="148" x2="254" y2="148" stroke="#6ec5da" strokeOpacity="0.06" strokeWidth="1" />

            {/* ================================================================
                Слой 2 (средний): динамические цифры с мигающим двоеточием, дата и отсчёт
                ================================================================ */}
            <g className="game-watch__digits-group" filter={`url(#${digitGlowId})`}>
              {/* Хроматическое двоение цифр в режиме глитча */}
              {watch.mode === 'glitch' && (
                <>
                  <text
                    x="158"
                    y={timeBaselineY + 1}
                    textAnchor="middle"
                    className="game-watch__time"
                    fontSize={timeFontSize}
                    fill="#34b9c8"
                    fillOpacity="0.46"
                  >
                    {watch.time}
                  </text>
                  <text
                    x="162.5"
                    y={timeBaselineY - 0.5}
                    textAnchor="middle"
                    className="game-watch__time"
                    fontSize={timeFontSize}
                    fill="#d63638"
                    fillOpacity="0.4"
                  >
                    {watch.time}
                  </text>
                </>
              )}

              {/* Основное время с независимо мигающим электронным двоеточием */}
              {timeParts.hasColon ? (
                <>
                  <text
                    x="149"
                    y={timeBaselineY}
                    textAnchor="end"
                    className="game-watch__time"
                    fontSize={timeFontSize}
                  >
                    {timeParts.left}
                  </text>
                  <g className="game-watch__colon" aria-hidden="true">
                    <rect
                      x={160 - colonSize / 2}
                      y={colonTopY}
                      width={colonSize}
                      height={colonSize}
                      rx="1"
                      className="game-watch__colon-dot"
                    />
                    <rect
                      x={160 - colonSize / 2}
                      y={colonBottomY}
                      width={colonSize}
                      height={colonSize}
                      rx="1"
                      className="game-watch__colon-dot"
                    />
                  </g>
                  <text
                    x="171"
                    y={timeBaselineY}
                    textAnchor="start"
                    className="game-watch__time"
                    fontSize={timeFontSize}
                  >
                    {timeParts.right}
                  </text>
                </>
              ) : (
                <text
                  x="160"
                  y={timeBaselineY}
                  textAnchor="middle"
                  className="game-watch__time"
                  fontSize={timeFontSize}
                >
                  {watch.time}
                </text>
              )}

              {/* Нижняя строка даты эпохи и 12-часового обратного отсчёта */}
              {hasSecondaryRow && (
                <>
                  <line
                    x1="79"
                    y1="129"
                    x2="241"
                    y2="129"
                    stroke="#5bc4d8"
                    strokeOpacity="0.28"
                    strokeWidth="1"
                  />
                  {watch.date && (
                    <text
                      x={watch.countdown ? '81' : '160'}
                      y="149"
                      textAnchor={watch.countdown ? 'start' : 'middle'}
                      className="game-watch__sub"
                      fontSize="12.5"
                    >
                      {watch.date}
                    </text>
                  )}
                  {watch.countdown && (
                    <text
                      x={watch.date ? '239' : '160'}
                      y="149"
                      textAnchor={watch.date ? 'end' : 'middle'}
                      className="game-watch__countdown"
                      fontSize="13"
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
              <rect
                x="66"
                y="65"
                width="188"
                height="98"
                fill={`url(#${glassGlareGradId})`}
              />

              {/* Тонкий диагональный блик стекла */}
              <polygon
                points="77,65 123,65 66,147 66,105"
                fill="#e4f7ff"
                fillOpacity="0.115"
              />
              <polygon
                points="134,65 147,65 86,163 73,163"
                fill="#e4f7ff"
                fillOpacity="0.075"
              />
              <polygon
                points="220,65 237,65 182,163 169,163"
                fill="#c9eefc"
                fillOpacity="0.045"
              />

              {/* Внутренняя тень по периметру рамки */}
              <rect x="66" y="65" width="188" height="15" fill={`url(#${innerTopShadowId})`} />
              <rect x="66" y="150" width="188" height="13" fill={`url(#${innerBottomShadowId})`} />
              <rect x="66" y="65" width="14" height="98" fill={`url(#${innerLeftShadowId})`} />
              <rect x="240" y="65" width="14" height="98" fill={`url(#${innerRightShadowId})`} />

              {/* Тонкая внутренняя обводка стекла */}
              <rect
                x="66.5"
                y="65.5"
                width="187"
                height="97"
                rx="5.5"
                fill="none"
                stroke="#040a10"
                strokeOpacity="0.68"
                strokeWidth="1"
              />
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
}
