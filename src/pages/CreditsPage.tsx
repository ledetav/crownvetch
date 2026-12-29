/**
 * Отдельная затемнённая страница титров (кредитов) по маршруту /credits.
 * Отображает роли и крупные имена участников проекта строго по центру экрана
 * в духе кинотитров — без автоскролла, без рамок и без обводок.
 * Продолжает предзагруженную музыкальную тему поздравлений (с кнопкой тихого отключения звука).
 */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CREDIT_ENTRIES } from '../data/creditsData';
import { useLoopingAudio } from '../hooks/useLoopingAudio';
import {
  getCachedWishesAudioUrl,
  preloadWishesAudio,
} from '../services/wishesAudioPreloader';
import '../styles/creditsPage.css';

/**
 * Рендерит страницу титров с затемнённым фоном и крупным центральным набором имён.
 * @returns JSX-разметка маршрута /credits.
 */
export function CreditsPage() {
  const [audioSrc, setAudioSrc] = useState<string | null>(() => getCachedWishesAudioUrl());
  const { isMuted, autoplayBlocked, startFromGesture, toggleMute } = useLoopingAudio({
    src: audioSrc,
    active: audioSrc !== null,
    volume: 0.72,
  });

  useEffect(() => {
    document.title = 'Титры — ВЯЗЕЛЬ // ЛИН ВЭЙ';
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    if (audioSrc) {
      return undefined;
    }
    let cancelled = false;
    void preloadWishesAudio().then((readyUrl) => {
      if (!cancelled) {
        setAudioSrc(readyUrl);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [audioSrc]);

  // Если пользователь открыл /credits напрямую, разблокируем звук первым взаимодействием
  useEffect(() => {
    if (!autoplayBlocked || isMuted) {
      return undefined;
    }
    const unlockAudio = () => startFromGesture();
    window.addEventListener('pointerdown', unlockAudio, { once: true });
    window.addEventListener('keydown', unlockAudio, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
  }, [autoplayBlocked, isMuted, startFromGesture]);

  const soundOff = isMuted || autoplayBlocked;

  return (
    <div className="credits-page">
      <header className="credits-topbar">
        <Link to="/wishes" className="credits-nav-link">
          <span aria-hidden="true">←</span>
          <span>Поздравления</span>
        </Link>

        <button
          type="button"
          className="credits-nav-link"
          onClick={toggleMute}
          aria-pressed={!soundOff}
          aria-label={soundOff ? 'Включить музыку' : 'Выключить музыку'}
        >
          {soundOff ? 'Звук выкл' : 'Звук вкл'}
        </button>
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
