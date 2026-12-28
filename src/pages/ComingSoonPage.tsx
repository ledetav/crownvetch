/**
 * Стартовая страница-заглушка «СКОРО» на корневом маршруте (/).
 * Сохраняет фирменную оболочку фотолаборатории (тёмный радиальный фон, 35-мм перфорация
 * киноплёнки, четыре белых уголка видоискателя и фоновый VHS-эффект) без навигации и ● REC.
 * В центре располагаются анимированные песочные SVG-часы и обратный отсчёт до дня рождения.
 */
import { useEffect } from 'react';
import { ComingSoonCountdown } from '../components/comingSoon/ComingSoonCountdown';
import { ComingSoonHourglass } from '../components/comingSoon/ComingSoonHourglass';
import { getTzBlogOverviewDataset } from '../services/projectDataStore';
import '../styles/darkroomHero.css';

/** Локальное время запуска в день релиза (29-го числа в 19:30) */
const COMING_SOON_RELEASE_TIME = '19:30';

/**
 * Отрисовывает минималистичную стартовую заглушку «СКОРО» с песочными часами и таймером.
 * @returns JSX-разметка корневого маршрута /.
 */
export function ComingSoonPage() {
  const { birthdayDate } = getTzBlogOverviewDataset();
  const targetDateTime = `${birthdayDate}T${COMING_SOON_RELEASE_TIME}`;

  useEffect(() => {
    document.title = 'СКОРО';
  }, []);

  return (
    <section className="darkroom-hero coming-soon-screen" aria-label="Скоро">
      {/* Фоновый VHS-слой: мягкая бегущая трекинг-полоса, лёгкий шум и периодические RGB-прострелы */}
      <div className="coming-soon-vhs" aria-hidden="true">
        <span className="coming-soon-vhs__tracking" />
        <span className="coming-soon-vhs__streak coming-soon-vhs__streak--top" />
        <span className="coming-soon-vhs__streak coming-soon-vhs__streak--bottom" />
        <span className="coming-soon-vhs__grain" />
      </div>

      <div className="film-rail film-rail--left" aria-hidden="true" />

      <div className="darkroom-stage coming-soon-stage">
        <div className="viewfinder-shell coming-soon-shell">
          <span className="viewfinder-corner coming-soon-corner viewfinder-corner--tl" aria-hidden="true" />
          <span className="viewfinder-corner coming-soon-corner viewfinder-corner--tr" aria-hidden="true" />
          <span className="viewfinder-corner coming-soon-corner viewfinder-corner--bl" aria-hidden="true" />
          <span className="viewfinder-corner coming-soon-corner viewfinder-corner--br" aria-hidden="true" />

          <div className="coming-soon-center">
            <ComingSoonHourglass />
            <ComingSoonCountdown targetIsoDate={targetDateTime} />
          </div>
        </div>
      </div>

      <div className="film-rail film-rail--right" aria-hidden="true" />
    </section>
  );
}
