/**
 * Полупрозрачные аналоговые часы в глубине вихря сборной шапки блога crownvetch.
 * Идут по циферблату с римскими цифрами и периодически срываются в глитч:
 * резко перематываются назад, прыгают обратно на случайный угол или «заикаются»
 * с хроматическим RGB-расслоением стрелок. Оптимизированы: без тяжёлых CSS drop-shadow
 * и управляются из единого цикла requestAnimationFrame шапки.
 */
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

/** Тип текущего состояния временной механики часов */
type ClockGlitchMode = 'tick' | 'rewind' | 'jump-back' | 'stutter';

/** Императивный интерфейс обновления часов из единого цикла requestAnimationFrame */
export interface HeaderGlitchClockHandle {
  /** Выполняет шаг временной механики часов и обновляет углы стрелок */
  step: (dtSec: number) => void;
}

/** Римские цифры циферблата по часовой стрелке от XII */
const ROMAN_HOURS = [
  'XII',
  'I',
  'II',
  'III',
  'IV',
  'V',
  'VI',
  'VII',
  'VIII',
  'IX',
  'X',
  'XI',
] as const;

/** Предвычисленные 60 минутных рисок вокруг циферблата */
const MINUTE_TICKS = Array.from({ length: 60 }, (_, idx) => {
  const angleRad = ((idx * 6 - 90) * Math.PI) / 180;
  const isHour = idx % 5 === 0;
  const rOuter = 232;
  const rInner = isHour ? 210 : 221;
  return {
    idx,
    isHour,
    x1: 300 + Math.cos(angleRad) * rInner,
    y1: 300 + Math.sin(angleRad) * rInner,
    x2: 300 + Math.cos(angleRad) * rOuter,
    y2: 300 + Math.sin(angleRad) * rOuter,
  };
});

/** Предвычисленные координаты римских цифр по внутреннему кольцу циферблата */
const ROMAN_POSITIONS = ROMAN_HOURS.map((numeral, idx) => {
  const angleRad = ((idx * 30 - 90) * Math.PI) / 180;
  const radius = 178;
  return {
    numeral,
    x: 300 + Math.cos(angleRad) * radius,
    y: 300 + Math.sin(angleRad) * radius,
    rotateDeg: idx * 30,
  };
});

/**
 * Рендерит центральные полупрозрачные аналоговые часы с процедурной глитч-перемоткой
 * и периодическими скачками стрелок назад.
 */
export const HeaderGlitchClock = forwardRef<HeaderGlitchClockHandle>(
  function HeaderGlitchClock(_props, ref) {
    const wrapperRef = useRef<HTMLDivElement | null>(null);
    const hourHandRef = useRef<SVGGElement | null>(null);
    const minuteHandRef = useRef<SVGGElement | null>(null);
    const secondHandRef = useRef<SVGGElement | null>(null);
    const ghostCyanRef = useRef<SVGGElement | null>(null);
    const ghostAmberRef = useRef<SVGGElement | null>(null);
    const spiralRef = useRef<SVGGElement | null>(null);

    // Внутреннее состояние часов храним в одном ref без лишних ререндеров React
    const stateRef = useRef({
      virtualSeconds: 0,
      mode: 'tick' as ClockGlitchMode,
      modeRemainingSec: 3.2,
      rewindVelocity: -165,
      stutterTimer: 0,
      spiralAngle: 0,
      wasGlitching: false,
    });

    /** Применяет вычисленные углы стрелок напрямую к SVG-узлам */
    const applyHandTransforms = (
      secTotal: number,
      glitchStrength: number,
      spiralDeg: number,
    ) => {
      const normalized = ((secTotal % 43200) + 43200) % 43200;
      const secDeg = (normalized % 60) * 6;
      const minDeg = ((normalized / 60) % 60) * 6;
      const hourDeg = (normalized / 3600) * 30;

      if (hourHandRef.current) {
        hourHandRef.current.setAttribute('transform', `rotate(${hourDeg.toFixed(2)} 300 300)`);
      }
      if (minuteHandRef.current) {
        minuteHandRef.current.setAttribute('transform', `rotate(${minDeg.toFixed(2)} 300 300)`);
      }
      if (secondHandRef.current) {
        secondHandRef.current.setAttribute('transform', `rotate(${secDeg.toFixed(2)} 300 300)`);
      }
      if (spiralRef.current) {
        spiralRef.current.setAttribute('transform', `rotate(${spiralDeg.toFixed(2)} 300 300)`);
      }

      // При глитче включаем призрачные RGB-стрелки с отставанием по углу (без тяжёлых CSS filter)
      if (ghostCyanRef.current && ghostAmberRef.current) {
        if (glitchStrength > 0.02) {
          ghostCyanRef.current.style.opacity = String((0.72 * glitchStrength).toFixed(2));
          ghostAmberRef.current.style.opacity = String((0.66 * glitchStrength).toFixed(2));
          ghostCyanRef.current.setAttribute(
            'transform',
            `translate(${(-5 * glitchStrength).toFixed(1)} 0) rotate(${(minDeg + 15 * glitchStrength).toFixed(2)} 300 300)`,
          );
          ghostAmberRef.current.setAttribute(
            'transform',
            `translate(${(5 * glitchStrength).toFixed(1)} 0) rotate(${(minDeg - 12 * glitchStrength).toFixed(2)} 300 300)`,
          );
        } else if (stateRef.current.wasGlitching) {
          ghostCyanRef.current.style.opacity = '0';
          ghostAmberRef.current.style.opacity = '0';
        }
      }

      if (wrapperRef.current) {
        const isGlitching = glitchStrength > 0.05;
        if (isGlitching) {
          const jitterX = ((Math.random() - 0.5) * 8 * glitchStrength).toFixed(1);
          const jitterY = ((Math.random() - 0.5) * 4 * glitchStrength).toFixed(1);
          wrapperRef.current.style.transform = `translate3d(calc(-50% + ${jitterX}px), calc(-50% + ${jitterY}px), 0)`;
          if (!stateRef.current.wasGlitching) {
            wrapperRef.current.dataset.glitching = 'true';
          }
        } else if (stateRef.current.wasGlitching) {
          wrapperRef.current.style.transform = 'translate3d(-50%, -50%, 0)';
          wrapperRef.current.dataset.glitching = 'false';
        }
        stateRef.current.wasGlitching = isGlitching;
      }
    };

    // Инициализируем положение стрелок сразу при монтировании
    useEffect(() => {
      const now = new Date();
      stateRef.current.virtualSeconds =
        now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds() + now.getMilliseconds() / 1000;
      applyHandTransforms(stateRef.current.virtualSeconds, 0, 0);
    }, []);

    useImperativeHandle(ref, () => ({
      step: (dtSec: number) => {
        const st = stateRef.current;
        const dt = Math.min(0.08, dtSec);
        st.modeRemainingSec -= dt;

        let glitchStrength = 0;

        if (st.mode === 'tick') {
          st.virtualSeconds += dt * 4.5;
          st.spiralAngle += dt * 6;
        } else if (st.mode === 'rewind') {
          st.virtualSeconds += dt * st.rewindVelocity;
          st.spiralAngle -= dt * 78;
          glitchStrength = 0.88;
        } else if (st.mode === 'jump-back') {
          st.spiralAngle -= dt * 24;
          glitchStrength = Math.max(0.25, st.modeRemainingSec * 2.1);
        } else if (st.mode === 'stutter') {
          st.stutterTimer += dt;
          if (st.stutterTimer > 0.075) {
            st.stutterTimer = 0;
            st.virtualSeconds +=
              Math.random() < 0.62 ? -24 - Math.random() * 48 : 18 + Math.random() * 26;
          }
          st.spiralAngle += dt * (Math.random() < 0.5 ? -40 : 32);
          glitchStrength = 0.72;
        }

        if (st.modeRemainingSec <= 0) {
          if (st.mode === 'tick') {
            const roll = Math.random();
            if (roll < 0.42) {
              st.mode = 'rewind';
              st.modeRemainingSec = 0.55 + Math.random() * 0.65;
              st.rewindVelocity = -(180 + Math.random() * 240);
            } else if (roll < 0.76) {
              st.mode = 'jump-back';
              st.virtualSeconds -= 180 + Math.random() * 460;
              st.modeRemainingSec = 0.28 + Math.random() * 0.24;
            } else {
              st.mode = 'stutter';
              st.stutterTimer = 0;
              st.modeRemainingSec = 0.45 + Math.random() * 0.35;
            }
          } else {
            st.mode = 'tick';
            st.modeRemainingSec = 2.6 + Math.random() * 3.2;
          }
        }

        applyHandTransforms(st.virtualSeconds, glitchStrength, st.spiralAngle);
      },
    }));

    return (
      <div
        ref={wrapperRef}
        className="blog-header-clock"
        data-glitching="false"
        aria-hidden="true"
      >
        <svg
          className="blog-header-clock__svg"
          viewBox="0 0 600 600"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="header-clock-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#a6dcf0" stopOpacity="0.22" />
              <stop offset="48%" stopColor="#46768c" stopOpacity="0.11" />
              <stop offset="82%" stopColor="#14222c" stopOpacity="0.03" />
              <stop offset="100%" stopColor="#070a0d" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="header-clock-rim" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#d7c59d" stopOpacity="0.56" />
              <stop offset="50%" stopColor="#8bb7c6" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#e8be67" stopOpacity="0.52" />
            </linearGradient>
          </defs>

          {/* Мягкое туманное свечение позади циферблата (без CSS drop-shadow) */}
          <circle cx="300" cy="300" r="292" fill="url(#header-clock-glow)" />

          {/* Концентрические кольца старинного механизма */}
          <circle
            cx="300"
            cy="300"
            r="248"
            fill="none"
            stroke="url(#header-clock-rim)"
            strokeWidth="2.2"
            strokeDasharray="18 6 4 6"
            opacity="0.72"
          />
          <circle cx="300" cy="300" r="234" fill="none" stroke="#c8d6dc" strokeOpacity="0.28" strokeWidth="1.4" />
          <circle cx="300" cy="300" r="146" fill="none" stroke="#d9c69e" strokeOpacity="0.24" strokeWidth="1.2" />
          <circle
            cx="300"
            cy="300"
            r="102"
            fill="none"
            stroke="#7eb4c4"
            strokeOpacity="0.2"
            strokeWidth="1"
            strokeDasharray="6 6"
          />

          {/* Медленно вращающаяся внутренняя спираль времени */}
          <g ref={spiralRef} opacity="0.26">
            <path
              d="M300 300 m0 -20 a20 20 0 1 1 -18 28 a42 42 0 1 1 56 16 a74 74 0 1 1 -94 -40 a112 112 0 1 1 142 62"
              fill="none"
              stroke="#c7d8df"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </g>

          {/* 60 минутных и 12 часовых рисок */}
          <g>
            {MINUTE_TICKS.map((tick) => (
              <line
                key={tick.idx}
                x1={tick.x1}
                y1={tick.y1}
                x2={tick.x2}
                y2={tick.y2}
                stroke={tick.isHour ? '#e8be67' : '#a9bec8'}
                strokeOpacity={tick.isHour ? 0.62 : 0.28}
                strokeWidth={tick.isHour ? 2.4 : 1.1}
                strokeLinecap="round"
              />
            ))}
          </g>

          {/* Римские цифры циферблата */}
          <g className="blog-header-clock__numerals">
            {ROMAN_POSITIONS.map((item) => (
              <text
                key={item.numeral}
                x={item.x}
                y={item.y}
                textAnchor="middle"
                dominantBaseline="central"
                transform={`rotate(${item.rotateDeg} ${item.x} ${item.y})`}
                fill="#e4dac4"
                fillOpacity="0.62"
                fontFamily="'Cormorant Garamond', Georgia, serif"
                fontSize="26"
                fontWeight="700"
                letterSpacing="1.5"
              >
                {item.numeral}
              </text>
            ))}
          </g>

          {/* Призрачные RGB-стрелки для хроматического расслоения во время глитча и перемотки */}
          <g ref={ghostCyanRef} style={{ opacity: 0 }}>
            <path d="M300 320 L295 144 L300 112 L305 144 Z" fill="#3bc7d6" />
          </g>
          <g ref={ghostAmberRef} style={{ opacity: 0 }}>
            <path d="M300 320 L295 144 L300 112 L305 144 Z" fill="#e8be67" />
          </g>

          {/* Часовая фигурная стрелка */}
          <g ref={hourHandRef}>
            <path
              d="M300 326 L293 292 L296 196 L300 170 L304 196 L307 292 Z"
              fill="#d9c69e"
              fillOpacity="0.82"
              stroke="#0e1419"
              strokeWidth="1.2"
            />
            <circle cx="300" cy="212" r="5" fill="none" stroke="#e8be67" strokeWidth="1.5" opacity="0.8" />
          </g>

          {/* Минутная копьёвидная стрелка */}
          <g ref={minuteHandRef}>
            <path
              d="M300 332 L295 292 L297.5 138 L300 104 L302.5 138 L305 292 Z"
              fill="#eef2f4"
              fillOpacity="0.88"
              stroke="#0e1419"
              strokeWidth="1.1"
            />
          </g>

          {/* Тонкая секундная стрелка с янтарным акцентом */}
          <g ref={secondHandRef}>
            <line x1="300" y1="348" x2="300" y2="96" stroke="#e8be67" strokeOpacity="0.78" strokeWidth="1.6" />
            <circle cx="300" cy="348" r="4" fill="#e8be67" fillOpacity="0.78" />
          </g>

          {/* Центральная ось часового механизма */}
          <circle cx="300" cy="300" r="10" fill="#131b21" stroke="#e8be67" strokeWidth="2.4" />
          <circle cx="300" cy="300" r="3.5" fill="#f3ebd9" />
        </svg>
      </div>
    );
  },
);
