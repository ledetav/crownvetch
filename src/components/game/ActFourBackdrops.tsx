/**
 * Атмосферные 16:9 декорации и финальный постскриптум Акта IV:
 * - Сцена 3: процедурное ночное небо с Млечным Путём, созвездием Ориона, зернистостью
 *   и метеорным потоком Ноябрьские Ориониды (`milkyWayRenderer.ts`);
 * - Сцена 4 (Эпилог-постскриптум): стол в тёплом свете с восстановленным сепийным портретом
 *   Лин Сюаня в аккуратном паспарту и кремовой запиской от Чэн Сяоши с P.S. от Лу Гуана.
 */
import { useEffect, useRef } from 'react';
import {
  createMilkyWayCache,
  renderMilkyWayFrame,
  type MilkyWaySceneCache,
} from '../../utils/milkyWayRenderer';

/**
 * Рендерит процедурное звёздное небо с Млечным Путём и метеорным потоком Ноябрьские Ориониды.
 * @returns JSX-разметка звёздного фона Сцены 3 Акта IV.
 */
export function ActFourOrionidsBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cacheRef = useRef<MilkyWaySceneCache | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;
    if (!cacheRef.current) {
      cacheRef.current = createMilkyWayCache(canvas.width, canvas.height);
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      renderMilkyWayFrame(ctx, cacheRef.current, 1.2);
      return undefined;
    }

    let rafId = 0;
    const startTs = performance.now();
    const tick = (now: number) => {
      renderMilkyWayFrame(ctx, cacheRef.current!, (now - startTs) / 1000);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <div
      className="act-stage-backdrop act4-milkyway-backdrop"
      aria-label="Ноябрьское ночное небо с Млечным Путём и метеорным потоком Ноябрьские Ориониды"
    >
      <canvas
        ref={canvasRef}
        width={1280}
        height={720}
        className="game-backdrop-image"
        aria-hidden="true"
      />
    </div>
  );
}

/** Свойства экрана-постскриптума Сцены 4 Акта IV */
export interface ActFourPostscriptOverlayProps {
  /** Переход к странице поздравлений (/wishes) сразу после постскриптума */
  onOpenWishes?: () => void;
  /** Переход в начало истории (Акт I) */
  onReplayActOne: () => void;
  /** Возврат к началу Акта IV */
  onReplayActFour: () => void;
  /** Возврат на стартовую страницу приложения */
  onGoHome: () => void;
}

/**
 * Рендерит Сцену 4 (Постскриптум Акта IV): восстановленный сепийный портрет Лин Сюаня
 * в аккуратном паспарту рядом с кремовой запиской от Чэн Сяоши и припиской Лу Гуана.
 * @param props Обработчики завершающей навигации после прохождения новеллы.
 * @returns JSX-разметка эпилога-постскриптума Акта IV.
 */
export function ActFourPostscriptShowcase({
  onOpenWishes,
  onReplayActOne,
  onReplayActFour,
  onGoHome,
}: ActFourPostscriptOverlayProps) {
  return (
    <section
      className="act4-postscript"
      aria-label="Постскриптум: восстановленный портрет Лин Сюаня и записка из фотоателье Время"
    >
      <div className="act4-postscript__desk">
        {/* Левая часть: восстановленный дагеротип Лин Сюаня в матовом паспарту */}
        <figure className="act4-postscript__frame">
          <div className="act4-postscript__passepartout">
            <div className="act4-postscript__photo" aria-label="Восстановленный портрет Лин Сюаня у оптического прибора">
              <svg viewBox="0 0 320 400" className="act4-postscript__photo-svg" aria-hidden="true">
                <defs>
                  <radialGradient id="epilogue-sepia" cx="50%" cy="38%" r="68%">
                    <stop offset="0%" stopColor="#d9c298" />
                    <stop offset="56%" stopColor="#8a6f4c" />
                    <stop offset="100%" stopColor="#2e2318" />
                  </radialGradient>
                </defs>
                <rect width="320" height="400" fill="url(#epilogue-sepia)" />
                {/* Оптический прибор рядом с Лин Сюанем */}
                <line x1="214" y1="312" x2="286" y2="218" stroke="#47341f" strokeWidth="18" strokeLinecap="round" />
                <line x1="244" y1="274" x2="244" y2="392" stroke="#362717" strokeWidth="9" />
                {/* Силуэт и проявившиеся спокойные черты Лин Сюаня */}
                <path d="M58 400 C66 286 98 242 152 242 C206 242 232 284 238 400 Z" fill="#2c2117" />
                <ellipse cx="152" cy="176" rx="52" ry="56" fill="#241b13" />
                <polygon points="112,134 102,88 136,120" fill="#241b13" />
                <polygon points="192,134 202,88 168,120" fill="#241b13" />
                {/* Мягкие светлые блики на морде и спокойный, чуть усталый взгляд */}
                <ellipse cx="134" cy="174" rx="7" ry="4.5" fill="#e6cfa3" opacity="0.88" />
                <ellipse cx="170" cy="174" rx="7" ry="4.5" fill="#e6cfa3" opacity="0.88" />
                <circle cx="135" cy="174" r="2.6" fill="#261b12" />
                <circle cx="171" cy="174" r="2.6" fill="#261b12" />
                <path d="M138 200 Q152 208 166 200" fill="none" stroke="#c8ae82" strokeWidth="2.4" strokeLinecap="round" />
                {/* Старинный жилет и воротник */}
                <polygon points="134,242 152,278 170,242" fill="#d7c29e" opacity="0.85" />
                <rect x="8" y="8" width="304" height="384" fill="none" stroke="#3a2a1b" strokeOpacity="0.36" strokeWidth="2" />
              </svg>
            </div>
          </div>
          <figcaption className="act4-postscript__caption">
            Лин Сюань · автопортрет, 24 ноября 1859 г.
          </figcaption>
        </figure>

        {/* Правая часть: кремовая записка от Чэн Сяоши и приписка Лу Гуана */}
        <article className="act4-postscript__note">
          <p className="act4-postscript__note-tag">Фотоателье «Время» · пару дней спустя</p>

          <p className="act4-postscript__note-body">
            Во! Мы всё-таки нашли способ вытянуть снимок — Лу Гуан два вечера провозился с косым
            светом и цифровой обработкой, но оно того стоило. Смотри, какой у твоего предка
            спокойный взгляд! И да: не засиживайся больше сутками над своей курсовой, заглядывай к
            нам просто так на чай.
          </p>

          <p className="act4-postscript__note-sign">— Чэн Сяоши</p>

          <div className="act4-postscript__ps">
            <span className="act4-postscript__ps-label">P.S.</span>
            <p className="act4-postscript__ps-text">
              Оригинал пластинки аккуратно упаковали в защитный футляр, чтобы серебро не портилось
              дальше. — Лу Гуан
            </p>
          </div>

          <div className="act4-postscript__actions">
            {onOpenWishes && (
              <button
                type="button"
                className="game-pause-action game-pause-action--primary"
                onClick={onOpenWishes}
              >
                Поздравления →
              </button>
            )}
            <button
              type="button"
              className={`game-pause-action ${!onOpenWishes ? 'game-pause-action--primary' : ''}`.trim()}
              onClick={onReplayActOne}
            >
              Начать с Акта I
            </button>
            <button type="button" className="game-pause-action" onClick={onReplayActFour}>
              Пересмотреть Акт IV
            </button>
            <button type="button" className="game-pause-action" onClick={onGoHome}>
              На главную
            </button>
          </div>
        </article>
      </div>
    </section>
  );
}
