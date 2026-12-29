/**
 * Отдельная страница поздравлений по маршруту /wishes (подключена после постскриптума Акта IV).
 * Объединяет:
 * - компактную верхнюю панель с возвратом к постскриптуму, управлением звуком и кнопкой
 *   включения/отключения медленного автоскролла;
 * - плотную бесшовную плитку поздравлений (WishesMasonryGrid) с 1px обводкой без скруглений;
 * - зацикленную вторую часть музыкальной темы (wishes-theme.mp3, с 1:34 до конца);
 * - полноэкранный лайтбокс для просмотра сжатых иллюстраций.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BlogImageLightbox } from '../components/tz/BlogImageLightbox';
import { WishesMasonryGrid } from '../components/wishes/WishesMasonryGrid';
import { WISH_CARDS, type WishCardImage } from '../data/wishesData';
import { useLoopingAudio } from '../hooks/useLoopingAudio';
import {
  getCachedWishesAudioUrl,
  preloadWishesAudio,
} from '../services/wishesAudioPreloader';
import '../styles/darkroomHero.css';
import '../styles/wishesPage.css';

/** Скорость плавного вертикального автоскролла в пикселях в секунду */
const AUTO_SCROLL_SPEED_PX_PER_SEC = 28;

/** Пауза автоскролла после ручной прокрутки пользователем (мс), чтобы не перебивать жест */
const MANUAL_SCROLL_PAUSE_MS = 1800;

/** Состояние открытого изображения в лайтбоксе */
interface ActiveLightboxImage {
  src: string;
  alt: string;
  title: string;
}

/**
 * Рендерит страницу поздравлений с плотной плиточной сеткой, медленным отключаемым автоскроллом
 * и зацикленной второй частью саундтрека.
 * @returns JSX-разметка маршрута /wishes.
 */
export function WishesPage() {
  const prefersReducedMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  );

  // По умолчанию автоскролл включён (кроме режима сниженного движения в ОС)
  const [autoScrollEnabled, setAutoScrollEnabled] = useState(!prefersReducedMotion);
  const [reachedBottom, setReachedBottom] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<ActiveLightboxImage | null>(null);
  const manualPauseUntilRef = useRef<number>(0);

  // Используем уже предзагруженный Blob URL (например, из постскриптума Акта IV) или догружаем в Blob на входе
  const [audioSrc, setAudioSrc] = useState<string | null>(() => getCachedWishesAudioUrl());
  const { isMuted, autoplayBlocked, startFromGesture, toggleMute } = useLoopingAudio({
    src: audioSrc,
    active: audioSrc !== null,
    volume: 0.78,
  });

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

  useEffect(() => {
    document.title = 'Поздравления — ВЯЗЕЛЬ // ЛИН ВЭЙ';
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // Если пользователь перешёл на /wishes напрямую по URL без клика, разблокируем звук первым жестом
  useEffect(() => {
    if (!autoplayBlocked || isMuted) {
      return undefined;
    }

    const unlockAudio = () => {
      startFromGesture();
    };

    window.addEventListener('pointerdown', unlockAudio, { once: true });
    window.addEventListener('keydown', unlockAudio, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
  }, [autoplayBlocked, isMuted, startFromGesture]);

  // Фиксируем ручную прокрутку колесом или касанием, чтобы ненадолго уступить управление пользователю
  useEffect(() => {
    if (!autoScrollEnabled) {
      return undefined;
    }

    const pauseBriefly = () => {
      manualPauseUntilRef.current = performance.now() + MANUAL_SCROLL_PAUSE_MS;
      const maxScrollTop = document.documentElement.scrollHeight - window.innerHeight;
      if (window.scrollY < maxScrollTop - 8) {
        setReachedBottom(false);
      }
    };

    window.addEventListener('wheel', pauseBriefly, { passive: true });
    window.addEventListener('touchstart', pauseBriefly, { passive: true });
    window.addEventListener('touchmove', pauseBriefly, { passive: true });

    return () => {
      window.removeEventListener('wheel', pauseBriefly);
      window.removeEventListener('touchstart', pauseBriefly);
      window.removeEventListener('touchmove', pauseBriefly);
    };
  }, [autoScrollEnabled]);

  // Плавный субпиксельный автоскролл через requestAnimationFrame с учётом паузы на лайтбокс и вкладку
  useEffect(() => {
    if (!autoScrollEnabled || lightboxImage !== null) {
      return undefined;
    }

    let rafId = 0;
    let lastTs: number | null = null;
    let fractionalCarry = 0;

    const step = (nowTs: number) => {
      if (document.visibilityState === 'hidden') {
        lastTs = null;
        rafId = requestAnimationFrame(step);
        return;
      }

      const dtSec = lastTs === null ? 0.016 : Math.min(0.05, (nowTs - lastTs) / 1000);
      lastTs = nowTs;

      if (nowTs >= manualPauseUntilRef.current) {
        const maxScrollTop = Math.max(
          0,
          document.documentElement.scrollHeight - window.innerHeight,
        );

        if (maxScrollTop > 2 && window.scrollY < maxScrollTop - 1) {
          fractionalCarry += AUTO_SCROLL_SPEED_PX_PER_SEC * dtSec;
          const wholePixels = Math.floor(fractionalCarry);
          if (wholePixels >= 1) {
            fractionalCarry -= wholePixels;
            window.scrollBy(0, wholePixels);
          }
          setReachedBottom(false);
        } else if (maxScrollTop > 2) {
          setReachedBottom(true);
        }
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
      }
    };
  }, [autoScrollEnabled, lightboxImage]);

  /** Открывает выбранное изображение плитки в полноэкранном лайтбоксе */
  const handleSelectImage = useCallback((image: WishCardImage, author?: string) => {
    setLightboxImage({
      src: image.src,
      alt: image.alt,
      title: author ? `Изображение от «${author}»` : image.alt,
    });
  }, []);

  /** Возвращает страницу в самое начало и снимает отметку достижения низа */
  const handleScrollToTop = useCallback(() => {
    manualPauseUntilRef.current = performance.now() + 700;
    setReachedBottom(false);
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  }, [prefersReducedMotion]);

  const soundOff = isMuted || autoplayBlocked;

  return (
    <div className="wishes-page">
      {/* Компактная верхняя панель навигации и управления автоскроллом и музыкой */}
      <header className="wishes-topbar">
        <div className="wishes-topbar__inner">
          <Link to="/act-4?scene=postscript" className="wishes-topbar__back">
            <span aria-hidden="true">←</span>
            <span>Постскриптум</span>
          </Link>

          <h1 className="wishes-topbar__title">ПОЗДРАВЛЕНИЯ</h1>

          <div className="wishes-topbar__controls">
            <button
              type="button"
              className={`wishes-ctrl-btn ${!soundOff ? 'wishes-ctrl-btn--active' : ''}`}
              onClick={toggleMute}
              aria-pressed={!soundOff}
              aria-label={soundOff ? 'Включить музыку страницы поздравлений' : 'Выключить музыку'}
            >
              <svg
                className="wishes-ctrl-btn__icon"
                viewBox="0 0 20 20"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M3.5 7.5H6.8L11 4V16L6.8 12.5H3.5V7.5Z"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinejoin="miter"
                />
                {soundOff ? (
                  <path
                    d="M14 7.5L17.5 12.5M17.5 7.5L14 12.5"
                    stroke="currentColor"
                    strokeWidth="1.4"
                  />
                ) : (
                  <>
                    <path
                      d="M13.8 7.2C14.9 8.3 14.9 11.7 13.8 12.8"
                      stroke="currentColor"
                      strokeWidth="1.4"
                    />
                    <path
                      d="M16 5.2C18 7.3 18 12.7 16 14.8"
                      stroke="currentColor"
                      strokeWidth="1.4"
                    />
                  </>
                )}
              </svg>
              <span>{soundOff ? 'Звук выкл' : 'Звук вкл'}</span>
            </button>

            <button
              type="button"
              className={`wishes-ctrl-btn ${autoScrollEnabled ? 'wishes-ctrl-btn--active' : ''}`}
              onClick={() => setAutoScrollEnabled((prev) => !prev)}
              aria-pressed={autoScrollEnabled}
            >
              <span>{autoScrollEnabled ? 'Автоскролл: вкл' : 'Автоскролл: выкл'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Плотная бесшовная стена поздравлений без пустых пространств */}
      <main className="wishes-content">
        <WishesMasonryGrid items={WISH_CARDS} onSelectImage={handleSelectImage} />
      </main>

      {/* Лаконичный нижний колонтитул с возвратом наверх и на главную */}
      <footer className="wishes-footer">
        <div className="wishes-footer__inner">
          <span className="wishes-footer__meta">
            {reachedBottom ? 'Конец стены поздравлений' : `Всего плиток: ${WISH_CARDS.length}`}
          </span>

          <div className="wishes-footer__actions">
            <button type="button" className="wishes-ctrl-btn" onClick={handleScrollToTop}>
              Наверх ↑
            </button>
            <Link to="/" className="wishes-ctrl-btn">
              На главную
            </Link>
          </div>
        </div>
      </footer>

      <BlogImageLightbox
        src={lightboxImage?.src}
        alt={lightboxImage?.alt ?? ''}
        dialogAriaLabel={lightboxImage?.title ?? 'Просмотр изображения поздравления'}
        onClose={() => setLightboxImage(null)}
      />
    </div>
  );
}
