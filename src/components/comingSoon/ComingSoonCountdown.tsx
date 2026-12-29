/**
 * Компонент обратного отсчёта до дня рождения (дни, часы, минуты) для стартовой заглушки.
 * Отображает только чистый счётчик с табличными цифрами и периодическими
 * VHS-глитчами в стилистике VORTEX и индикатора ● REC.
 */
import { useEffect, useState } from 'react';
import {
  calculateBirthdayCountdown,
  padCountdownValue,
  type BirthdayCountdownParts,
} from '../../utils/birthdayCountdown';

/** Входные свойства счётчика обратного отсчёта до дня рождения */
interface ComingSoonCountdownProps {
  /** Целевая дата и опциональное время запуска в формате YYYY-MM-DD или YYYY-MM-DDTHH:mm */
  targetIsoDate: string;
}

/** Предустановленные короткие сбои цифр во время всплеска VHS-глитча */
const GLITCH_SNAPSHOTS: ReadonlyArray<readonly [string, string, string]> = [
  ['03', '04', '88'],
  ['12', '00', '04'],
  ['88', '03', '19'],
  ['00', '29', '03'],
];

/**
 * Отрисовывает чистый обратный отсчёт в днях, часах и минутах с периодическим VHS-глитчем.
 * @param props Целевая дата дня рождения из JSON-хранилища.
 * @returns JSX-разметка таймера с табличными цифрами и хроматическим глитч-слоем.
 */
export function ComingSoonCountdown({ targetIsoDate }: ComingSoonCountdownProps) {
  const [parts, setParts] = useState<BirthdayCountdownParts>(() =>
    calculateBirthdayCountdown(targetIsoDate),
  );
  const [glitchValues, setGlitchValues] = useState<readonly [string, string, string] | null>(null);

  // Регулярно обновляем отсчёт (каждые 5 секунд для точной смены минуты без лишних перерисовок)
  useEffect(() => {
    const syncTime = () => {
      setParts(calculateBirthdayCountdown(targetIsoDate));
    };

    syncTime();
    const intervalId = window.setInterval(syncTime, 5000);
    return () => window.clearInterval(intervalId);
  }, [targetIsoDate]);

  // Периодический короткий VHS-глитч счётчика (как у VORTEX и ● REC)
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotion.matches) {
      return;
    }

    let scheduleTimerId: number | undefined;
    let swapTimerId: number | undefined;
    let endTimerId: number | undefined;
    let burstIndex = 0;

    const triggerGlitchBurst = () => {
      const firstFrame = GLITCH_SNAPSHOTS[burstIndex % GLITCH_SNAPSHOTS.length];
      const secondFrame = GLITCH_SNAPSHOTS[(burstIndex + 1) % GLITCH_SNAPSHOTS.length];
      burstIndex += 1;

      setGlitchValues(firstFrame);

      swapTimerId = window.setTimeout(() => {
        setGlitchValues(secondFrame);
      }, 110);

      endTimerId = window.setTimeout(() => {
        setGlitchValues(null);
        // Неравномерная пауза 4.2–7.4 с создаёт ощущение живой плёночной помехи, а не метронома
        const nextDelayMs = 4200 + ((burstIndex * 1370) % 3200);
        scheduleTimerId = window.setTimeout(triggerGlitchBurst, nextDelayMs);
      }, 290);
    };

    scheduleTimerId = window.setTimeout(triggerGlitchBurst, 3400);

    return () => {
      if (scheduleTimerId !== undefined) {
        window.clearTimeout(scheduleTimerId);
      }
      if (swapTimerId !== undefined) {
        window.clearTimeout(swapTimerId);
      }
      if (endTimerId !== undefined) {
        window.clearTimeout(endTimerId);
      }
    };
  }, []);

  const isGlitching = glitchValues !== null;
  const displayDays = glitchValues ? glitchValues[0] : padCountdownValue(parts.days);
  const displayHours = glitchValues ? glitchValues[1] : padCountdownValue(parts.hours);
  const displayMinutes = glitchValues ? glitchValues[2] : padCountdownValue(parts.minutes);

  const ariaLabel = `${parts.days} ${parts.daysLabel}, ${parts.hours} ${parts.hoursLabel}, ${parts.minutes} ${parts.minutesLabel}`;

  return (
    <div
      className={`coming-soon-countdown ${isGlitching ? 'coming-soon-countdown--glitch' : ''}`}
      role="timer"
      aria-live="off"
      aria-label={ariaLabel}
    >
      {/* Короткий световой RGB-прострел позади цифр в момент всплеска глитча */}
      <div className="coming-soon-countdown__ribbon" aria-hidden="true">
        <span className="coming-soon-countdown__streak coming-soon-countdown__streak--1" />
        <span className="coming-soon-countdown__streak coming-soon-countdown__streak--2" />
      </div>

      <div className="coming-soon-countdown__grid">
        <div className="coming-soon-countdown__unit">
          <span className="coming-soon-countdown__value" data-text={displayDays}>
            {displayDays}
          </span>
          <span className="coming-soon-countdown__label">{parts.daysLabel}</span>
        </div>

        <span className="coming-soon-countdown__sep" aria-hidden="true">
          :
        </span>

        <div className="coming-soon-countdown__unit">
          <span className="coming-soon-countdown__value" data-text={displayHours}>
            {displayHours}
          </span>
          <span className="coming-soon-countdown__label">{parts.hoursLabel}</span>
        </div>

        <span className="coming-soon-countdown__sep" aria-hidden="true">
          :
        </span>

        <div className="coming-soon-countdown__unit">
          <span className="coming-soon-countdown__value" data-text={displayMinutes}>
            {displayMinutes}
          </span>
          <span className="coming-soon-countdown__label">{parts.minutesLabel}</span>
        </div>
      </div>
    </div>
  );
}
