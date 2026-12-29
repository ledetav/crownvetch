/**
 * Отдельная затемнённая страница титров (кредитов) по маршруту /credits.
 * Отображает роли и крупные имена участников проекта строго по центру экрана
 * в духе кинотитров — без автоскролла, без рамок, без обводок и без фонового звука
 * (при переходе со страницы поздравлений музыка останавливается).
 */
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CREDIT_ENTRIES } from '../data/creditsData';
import '../styles/creditsPage.css';

/**
 * Рендерит тихую страницу титров с затемнённым фоном и крупным центральным набором имён.
 * @returns JSX-разметка маршрута /credits.
 */
export function CreditsPage() {
  useEffect(() => {
    document.title = 'Титры — ВЯЗЕЛЬ // ЛИН ВЭЙ';
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
    <div className="credits-page">
      <header className="credits-topbar">
        <Link to="/wishes" className="credits-nav-link">
          <span aria-hidden="true">←</span>
          <span>Поздравления</span>
        </Link>
      </header>

      <main className="credits-main" aria-label="Титры проекта">
        <div className="credits-header">
          <p className="credits-eyebrow">ВЯЗЕЛЬ // ЛИН ВЭЙ</p>
          <h1 className="credits-title">КРЕДИТЫ</h1>
        </div>

        <ul className="credits-list">
          {CREDIT_ENTRIES.map((entry) => (
            <li key={entry.id} className="credits-item">
              <p className="credits-item__role">{entry.role}</p>
              <p className="credits-item__names">{entry.names}</p>
            </li>
          ))}
        </ul>
      </main>

      <footer className="credits-footer">
        <Link to="/wishes" className="credits-nav-link">
          ← К поздравлениям
        </Link>
        <Link to="/" className="credits-nav-link">
          На главную →
        </Link>
      </footer>
    </div>
  );
}
