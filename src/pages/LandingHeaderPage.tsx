/**
 * Главная входная страница проекта на корневом маршруте (/).
 * Работает в три последовательных фазы без провисаний и лагов шапки:
 * 1) «loading» — экран предзагрузки с песочными часами (ComingSoonHourglass) и шкалой 0..100%,
 *    декодирующий спрайты, полароиды, плёночное зерно и аудиодорожку шапки (часть 1 до 1:34);
 * 2) «ready» — часы продолжают ход, а под ними появляется приглашение
 *    «Нажмите любую кнопку, чтобы продолжить» (срабатывает от клавиши или клика/тапа);
 * 3) «revealed» — плавное проявление сборной анимированной шапки с центральной глитч-кнопкой
 *    «НАЧАТЬ» (/act-1) и зацикленной музыкой с кнопкой управления звуком.
 */
import { useCallback, useEffect, useState } from 'react';
import { ComingSoonHourglass } from '../components/comingSoon/ComingSoonHourglass';
import { BlogAnimatedHeader } from '../components/header/BlogAnimatedHeader';
import { useLoopingAudio } from '../hooks/useLoopingAudio';
import {
  HEADER_THEME_AUDIO_PATH,
  preloadHeaderExperience,
} from '../services/headerAssetPreloader';
import { resolveAssetUrl } from '../utils/assetUrl';
import '../styles/blogHeader.css';
import '../styles/darkroomHero.css';

/** Фаза жизненного цикла входного экрана шапки */
type LandingPhase = 'loading' | 'ready' | 'fading' | 'revealed';

/** Клавиши-модификаторы, одиночное нажатие которых не считается действием продолжения */
const IGNORED_MODIFIER_KEYS = new Set([
  'Shift',
  'Control',
  'Alt',
  'Meta',
  'CapsLock',
  'NumLock',
  'ScrollLock',
]);

/** Короткая пауза на 100% перед сменой шкалы на приглашение к входу */
const COMPLETE_HOLD_MS = 220;

/** Длительность плавного растворения стартового оверлея с часами */
const GATE_FADE_MS = 420;

/**
 * Рендерит входной экран с песочными часами, предзагрузкой, ожиданием нажатия любой кнопки
 * и последующим открытием сборной шапки с зацикленной музыкой и кнопкой «НАЧАТЬ».
 * @returns JSX-разметка корневого маршрута /.
 */
export function LandingHeaderPage() {
  const [phase, setPhase] = useState<LandingPhase>('loading');
  const [percent, setPercent] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string>(() => resolveAssetUrl(HEADER_THEME_AUDIO_PATH));

  const isHeaderActive = phase === 'fading' || phase === 'revealed';
  const { isMuted, autoplayBlocked, startFromGesture, toggleMute } = useLoopingAudio({
    src: audioUrl,
    active: isHeaderActive,
    volume: 0.78,
  });

  useEffect(() => {
    document.title = 'ВЯЗЕЛЬ // ЛИН ВЭЙ';
  }, []);

  // Запускаем реальную предзагрузку всех спрайтов, полароидов, зерна и MP3-трека шапки
  useEffect(() => {
    let cancelled = false;
    let holdTimer: number | null = null;

    void preloadHeaderExperience((nextPercent) => {
      if (!cancelled) {
        setPercent(nextPercent);
      }
    }).then((bundle) => {
      if (cancelled) {
        return;
      }
      setAudioUrl(bundle.audioUrl);
      setPercent(100);
      holdTimer = window.setTimeout(() => {
        if (!cancelled) {
          setPhase('ready');
        }
      }, COMPLETE_HOLD_MS);
    });

    return () => {
      cancelled = true;
      if (holdTimer !== null) {
        window.clearTimeout(holdTimer);
      }
    };
  }, []);

  /** Открывает шапку и синхронно запускает зацикленную музыку в контексте пользовательского жеста */
  const handleContinue = useCallback(() => {
    if (phase !== 'ready') {
      return;
    }
    startFromGesture();
    setPhase('fading');
  }, [phase, startFromGesture]);

  // После окончания плавного растворения убираем стартовый экран из DOM
  useEffect(() => {
    if (phase !== 'fading') {
      return undefined;
    }
    const timer = window.setTimeout(() => {
      setPhase('revealed');
    }, GATE_FADE_MS);

    return () => window.clearTimeout(timer);
  }, [phase]);

  // Подписываемся на нажатие любой значимой клавиши, когда предзагрузка завершена
  useEffect(() => {
    if (phase !== 'ready') {
      return undefined;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (IGNORED_MODIFIER_KEYS.has(event.key)) {
        return;
      }
      event.preventDefault();
      handleContinue();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [phase, handleContinue]);

  const soundLabel = isMuted || autoplayBlocked ? 'Звук выкл' : 'Звук вкл';

  return (
    <section
      className="blog-header-page landing-header-page"
      aria-label="Стартовый экран crownvetch"
    >
      {/* Основная сборная 16:9 шапка монтируется сразу после завершения предзагрузки и плавно проявляется */}
      {isHeaderActive && (
        <div
          className={`blog-header-page__frame landing-header-stage ${
            phase === 'revealed' ? 'landing-header-stage--visible' : ''
          }`}
        >
          <BlogAnimatedHeader showStartButton />

          <button
            type="button"
            className="landing-audio-toggle"
            onClick={toggleMute}
            aria-pressed={!isMuted && !autoplayBlocked}
            aria-label={
              isMuted || autoplayBlocked
                ? 'Включить фоновую музыку шапки'
                : 'Выключить фоновую музыку шапки'
            }
          >
            <svg
              className="landing-audio-toggle__icon"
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
              {isMuted || autoplayBlocked ? (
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
            <span className="landing-audio-toggle__label">{soundLabel}</span>
          </button>
        </div>
      )}

      {/* Входной оверлей фотолаборатории: песочные часы, прогресс предзагрузки и ожидание нажатия любой кнопки */}
      {phase !== 'revealed' && (
        <div
          className={`darkroom-hero coming-soon-screen landing-gate-overlay ${
            phase === 'fading' ? 'landing-gate-overlay--fading' : ''
          } ${phase === 'ready' ? 'landing-gate-overlay--interactive' : ''}`}
          onClick={phase === 'ready' ? handleContinue : undefined}
          role={phase === 'ready' ? 'button' : 'status'}
          tabIndex={phase === 'ready' ? 0 : undefined}
          aria-live="polite"
          aria-label={
            phase === 'loading'
              ? `Загрузка сцены: ${percent}%`
              : 'Нажмите любую кнопку, чтобы продолжить'
          }
        >
          <div className="coming-soon-vhs" aria-hidden="true">
            <span className="coming-soon-vhs__tracking" />
            <span className="coming-soon-vhs__streak coming-soon-vhs__streak--top" />
            <span className="coming-soon-vhs__streak coming-soon-vhs__streak--bottom" />
            <span className="coming-soon-vhs__grain" />
          </div>

          <div className="film-rail film-rail--left" aria-hidden="true" />

          <div className="darkroom-stage coming-soon-stage">
            <div className="viewfinder-shell coming-soon-shell">
              <span
                className="viewfinder-corner coming-soon-corner viewfinder-corner--tl"
                aria-hidden="true"
              />
              <span
                className="viewfinder-corner coming-soon-corner viewfinder-corner--tr"
                aria-hidden="true"
              />
              <span
                className="viewfinder-corner coming-soon-corner viewfinder-corner--bl"
                aria-hidden="true"
              />
              <span
                className="viewfinder-corner coming-soon-corner viewfinder-corner--br"
                aria-hidden="true"
              />

              <div className="coming-soon-center landing-gate-center">
                <ComingSoonHourglass />

                {phase === 'loading' ? (
                  <div className="landing-gate-progress">
                    <div
                      className="landing-gate-progress__track"
                      role="progressbar"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={percent}
                    >
                      <div
                        className="landing-gate-progress__fill"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <span className="landing-gate-progress__percent">{percent}%</span>
                  </div>
                ) : (
                  <p className="landing-gate-prompt">
                    Нажмите любую кнопку, чтобы продолжить
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="film-rail film-rail--right" aria-hidden="true" />
        </div>
      )}
    </section>
  );
}
