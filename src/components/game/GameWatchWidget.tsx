/**
 * Интерфейсная HUD-плашка времени (слой z-index: 70) для сцен Акта III.
 * Адаптирует экранчик электронных часов в чистый минималистичный элемент интерфейса
 * для правого верхнего угла кадра без корпуса и ремешка, сохраняя все визуальные эффекты:
 * - глубокий тёмно-синий градиентный LCD-экран с лёгкой диагональной стеклянной поверхностью;
 * - мигающее электронное двоеточие между часами и минутами;
 * - опциональную строку даты эпохи (1859.11.24) и обратного отсчёта 12 часов (12:00);
 * - режимы отображения: спокойный (normal), циановая вспышка (flash),
 *   хроматический глитч (glitch) и сбой (error).
 */
import { useId } from 'react';
import type { GameWatchState } from '../../types/game';

/** Свойства компонента интерфейсной плашки времени */
export interface GameWatchWidgetProps {
  /** Текущее состояние табло времени (время, опциональные дата/таймер и визуальный режим) */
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
 * Разделяет строку времени (например, '17:45' или '--:--') на левую и правую части
 * для независимой анимации мигающего двоеточия.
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
 * Формирует доступное описание текущего состояния плашки времени для скринридеров.
 * @param watch Состояние табло времени.
 * @returns Текстовая строка для aria-label.
 */
function buildWatchAriaLabel(watch: GameWatchState): string {
  const parts = [`Игровое время: ${watch.time}`];
  if (watch.date) {
    parts.push(`дата ${watch.date}`);
  }
  if (watch.countdown) {
    parts.push(`остаток времени ${watch.countdown}`);
  }
  return parts.join(', ');
}

/**
 * Рендерит компактную HUD-плашку времени с LCD-эффектами и бликом стекла для правого верхнего угла.
 * @param props Состояние табло для отображения на экране.
 * @returns JSX-разметка плашки времени для слоя z-index: 70.
 */
export function GameWatchWidget({ watch }: GameWatchWidgetProps) {
  const uid = useId().replace(/:/g, '');
  const hasSecondaryRow = Boolean(watch.date || watch.countdown);
  const timeParts = splitWatchTime(watch.time);

  const timeBaselineY = hasSecondaryRow ? 46 : 56;
  const timeFontSize = hasSecondaryRow ? 34 : 38;
  const colonTopY = hasSecondaryRow ? 26 : 34;
  const colonBottomY = hasSecondaryRow ? 38 : 47;
  const colonSize = hasSecondaryRow ? 4 : 4.4;

  const screenGradId = `${uid}-screen-grad`;
  const screenFlashGradId = `${uid}-screen-flash`;
  const screenClipId = `${uid}-screen-clip`;
  const glassGlareGradId = `${uid}-glass-glare`;
  const innerTopShadowId = `${uid}-inner-top`;
  const innerBottomShadowId = `${uid}-inner-bottom`;
  const digitGlowId = `${uid}-digit-glow`;

  return (
    <div
      className={`game-time-hud game-watch--${watch.mode}`}
      role="status"
      aria-live="off"
      aria-label={buildWatchAriaLabel(watch)}
    >
      <svg
        className="game-time-hud__svg"
        viewBox="0 0 184 86"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Деликатное свечение символов электронного табло */}
          <filter id={digitGlowId} x="-18%" y="-22%" width="136%" height="144%">
            <feGaussianBlur stdDeviation="1.35" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Глубокий тёмно-синий экранный градиент плашки */}
          <linearGradient id={screenGradId} x1="0" y1="0" x2="184" y2="86" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#091d2e" stopOpacity="0.94" />
            <stop offset="52%" stopColor="#0e2a40" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#071522" stopOpacity="0.95" />
          </linearGradient>

          {/* Яркая циановая вспышка при переходе сквозь дагеротип */}
          <radialGradient id={screenFlashGradId} cx="50%" cy="50%" r="65%">
            <stop offset="0%" stopColor="#58e5f5" stopOpacity="0.62" />
            <stop offset="60%" stopColor="#219db0" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#0b283b" stopOpacity="0" />
          </radialGradient>

          {/* Маска области экрана */}
          <clipPath id={screenClipId}>
            <rect x="2" y="2" width="180" height="82" rx="3" />
          </clipPath>

          {/* Диагональный полупрозрачный блик стекла поверх цифр */}
          <linearGradient id={glassGlareGradId} x1="2" y1="2" x2="182" y2="84" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#e8f7ff" stopOpacity="0.2" />
            <stop offset="38%" stopColor="#d4f1ff" stopOpacity="0.05" />
            <stop offset="62%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="100%" stopColor="#9ed8ec" stopOpacity="0.05" />
          </linearGradient>

          {/* Лёгкая внутренняя тень по верхнему и нижнему краю плашки */}
          <linearGradient id={innerTopShadowId} x1="0" y1="2" x2="0" y2="14" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#02070c" stopOpacity="0.54" />
            <stop offset="100%" stopColor="#02070c" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={innerBottomShadowId} x1="0" y1="84" x2="0" y2="72" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#02070c" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#02070c" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Подложка интерфейсной плашки экрана */}
        <rect
          x="1.5"
          y="1.5"
          width="181"
          height="83"
          rx="3.5"
          fill={`url(#${screenGradId})`}
          stroke={watch.mode === 'error' ? '#d63638' : '#4fbcd0'}
          strokeOpacity={watch.mode === 'error' ? '0.62' : '0.42'}
          strokeWidth="1.1"
        />

        <g clipPath={`url(#${screenClipId})`}>
          {watch.mode === 'flash' && (
            <rect
              className="game-watch__screen-glow"
              x="2"
              y="2"
              width="180"
              height="82"
              fill={`url(#${screenFlashGradId})`}
            />
          )}

          {watch.mode === 'error' && (
            <rect x="2" y="2" width="180" height="82" fill="#d63638" fillOpacity="0.16" />
          )}

          {/* Едва заметные горизонтальные LCD-линии */}
          <line x1="2" y1="22" x2="182" y2="22" stroke="#6ec5da" strokeOpacity="0.06" strokeWidth="1" />
          <line x1="2" y1="42" x2="182" y2="42" stroke="#6ec5da" strokeOpacity="0.06" strokeWidth="1" />
          <line x1="2" y1="62" x2="182" y2="62" stroke="#6ec5da" strokeOpacity="0.06" strokeWidth="1" />

          {/* Слой цифр с мигающим двоеточием и опциональной строкой даты/таймера */}
          <g className="game-watch__digits-group" filter={`url(#${digitGlowId})`}>
            {watch.mode === 'glitch' && (
              <>
                <text
                  x="90"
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
                  x="94.5"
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

            {timeParts.hasColon ? (
              <>
                <text
                  x="82"
                  y={timeBaselineY}
                  textAnchor="end"
                  className="game-watch__time"
                  fontSize={timeFontSize}
                >
                  {timeParts.left}
                </text>
                <g className="game-watch__colon" aria-hidden="true">
                  <rect
                    x={92 - colonSize / 2}
                    y={colonTopY}
                    width={colonSize}
                    height={colonSize}
                    rx="0.9"
                    className="game-watch__colon-dot"
                  />
                  <rect
                    x={92 - colonSize / 2}
                    y={colonBottomY}
                    width={colonSize}
                    height={colonSize}
                    rx="0.9"
                    className="game-watch__colon-dot"
                  />
                </g>
                <text
                  x="102"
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
                x="92"
                y={timeBaselineY}
                textAnchor="middle"
                className="game-watch__time"
                fontSize={timeFontSize}
              >
                {watch.time}
              </text>
            )}

            {hasSecondaryRow && (
              <>
                <line
                  x1="14"
                  y1="57"
                  x2="170"
                  y2="57"
                  stroke="#5bc4d8"
                  strokeOpacity="0.28"
                  strokeWidth="1"
                />
                {watch.date && (
                  <text
                    x={watch.countdown ? '16' : '92'}
                    y="73"
                    textAnchor={watch.countdown ? 'start' : 'middle'}
                    className="game-watch__sub"
                    fontSize="11.5"
                  >
                    {watch.date}
                  </text>
                )}
                {watch.countdown && (
                  <text
                    x={watch.date ? '168' : '92'}
                    y="73"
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

          {/* Верхний полупрозрачный слой блика стекла и внутренней тени рамки */}
          <g style={{ pointerEvents: 'none' }}>
            <rect x="2" y="2" width="180" height="82" fill={`url(#${glassGlareGradId})`} />
            <polygon points="14,2 56,2 2,74 2,38" fill="#e4f7ff" fillOpacity="0.1" />
            <polygon points="66,2 78,2 20,84 8,84" fill="#e4f7ff" fillOpacity="0.065" />
            <rect x="2" y="2" width="180" height="12" fill={`url(#${innerTopShadowId})`} />
            <rect x="2" y="72" width="180" height="12" fill={`url(#${innerBottomShadowId})`} />
          </g>
        </g>
      </svg>
    </div>
  );
}
