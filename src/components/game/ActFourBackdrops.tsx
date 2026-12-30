/**
 * Атмосферные 16:9 декорации и финальный постскриптум Акта IV:
 * - Сцена 3: процедурное ночное небо с Млечным Путём, созвездием Ориона, зернистостью
 *   и метеорным потоком Ноябрьские Ориониды (`milkyWayRenderer.ts`);
 * - Сцена 4 (Эпилог-постскриптум): стол в тёплом свете с восстановленным сепийным портретом
 *   Лин Сюаня в аккуратном паспарту и кремовой запиской от Чэн Сяоши с P.S. от Лу Гуана.
 */
import { useEffect, useRef } from 'react';
import { ACT_FOUR_DAGUERREOTYPE_IMG } from '../../data/actFourScript';
import { getPreloadedAssetUrl } from '../../services/gameAssetPreloader';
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
  /** Переход к странице поздравлений (/wishes) по нажатию Пробела или клику */
  onOpenWishes: () => void;
}

/**
 * Рендерит Сцену 4 (Постскриптум Акта IV): восстановленную фотографию-дагеротип Лин Сюаня
 * со скруглёнными уголками рядом с живой запиской на состаренной бумаге с рваными краями
 * и подсказкой «Нажмите Пробел, чтобы продолжить» внизу для перехода к поздравлениям.
 * @param props Обработчик перехода к странице поздравлений (/wishes).
 * @returns JSX-разметка эпилога-постскриптума Акта IV.
 */
export function ActFourPostscriptShowcase({ onOpenWishes }: ActFourPostscriptOverlayProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      if (event.code === 'Space' || event.code === 'Enter') {
        event.preventDefault();
        onOpenWishes();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onOpenWishes]);

  return (
    <section
      className="act4-postscript"
      aria-label="Постскриптум: восстановленный портрет Лин Сюаня и записка из фотоателье Время"
      onClick={onOpenWishes}
    >
      <div className="act4-postscript__desk" onClick={(e) => e.stopPropagation()}>
        {/* Левая часть: восстановленная фотография-дагеротип Лин Сюаня со скруглёнными углами */}
        <figure className="act4-postscript__frame">
          <div className="act4-postscript__photo-card">
            <img
              src={getPreloadedAssetUrl(ACT_FOUR_DAGUERREOTYPE_IMG)}
              alt="Восстановленный портрет-дагеротип Лин Сюаня"
              className="act4-postscript__photo-img"
              decoding="sync"
              loading="eager"
              draggable={false}
            />
          </div>
          <figcaption className="act4-postscript__caption">
            Лин Сюань · автопортрет, 24 ноября 1859 г.
          </figcaption>
        </figure>

        {/* Правая часть: записка на текстурированной состаренной бумаге с рваными краями */}
        <div className="act4-postscript__note-wrap">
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
          </article>
        </div>
      </div>

      {/* Подсказка продолжения внизу страницы */}
      <button
        type="button"
        className="act4-postscript__continue"
        onClick={(e) => {
          e.stopPropagation();
          onOpenWishes();
        }}
      >
        Нажмите Пробел, чтобы продолжить
      </button>
    </section>
  );
}
