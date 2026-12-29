/**
 * Сборная анимированная 16:9 шапка блога crownvetch (оптимизированная версия).
 * Управляет всеми слоями композиции из единого цикла requestAnimationFrame
 * с автоматической паузой вне области видимости и при сворачивании вкладки:
 * 1) предзапечённая воронка и глубокий зернистый туман фона (HeaderGrainyMistLayer: backdrop);
 * 2) полупрозрачные глитчующие аналоговые часы (HeaderGlitchClock);
 * 3) задний и передний слои изогнутых непересекающихся полароидов (HeaderPolaroidVortex);
 * 4) плотные зернистые туманы под спрайтами Предка и Лин Вэя (HeaderGrainyMistLayer: under-sprites);
 * 5) три оптимизированных спрайта с процедурным холодным освещением на Лин Вэе (HeaderCharacterRig);
 * 6) передние клочья зернистого тумана, пылинки, плёночное зерно и кинематографическая виньетка.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { getFilmGrainPatternUrl } from '../../utils/headerTextures';
import { HeaderCharacterRig, type HeaderCharacterRigHandle } from './HeaderCharacterRig';
import { HeaderGlitchClock, type HeaderGlitchClockHandle } from './HeaderGlitchClock';
import { HeaderGrainyMistLayer, type HeaderGrainyMistHandle } from './HeaderGrainyMistLayer';
import { HeaderPolaroidVortex, type HeaderPolaroidVortexHandle } from './HeaderPolaroidVortex';
import { HeaderStartButton } from './HeaderStartButton';
import '../../styles/blogHeader.css';

/** Базовые габариты композиционной сцены шапки (16:9) */
const HEADER_BASE_WIDTH = 1280;
const HEADER_BASE_HEIGHT = 720;

/** Свойства сборной анимированной шапки блога */
export interface BlogAnimatedHeaderProps {
  /** Дополнительный CSS-класс внешнего контейнера */
  className?: string;
  /** Отображать ли центральную глитч-кнопку «НАЧАТЬ» с переходом на /act-1 (по умолчанию true) */
  showStartButton?: boolean;
}

/**
 * Рендерит масштабируемую 16:9 анимированную шапку с зернистыми туманами,
 * глитч-часами, изогнутыми непересекающимися полароидами и процедурно освещёнными спрайтами.
 * @param props Опциональный дополнительный CSS-класс и флаг отображения кнопки «НАЧАТЬ».
 * @returns JSX-разметка сборной анимированной шапки.
 */
export function BlogAnimatedHeader({
  className = '',
  showStartButton = true,
}: BlogAnimatedHeaderProps) {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const backdropMistRef = useRef<HeaderGrainyMistHandle | null>(null);
  const underSpritesMistRef = useRef<HeaderGrainyMistHandle | null>(null);
  const foregroundMistRef = useRef<HeaderGrainyMistHandle | null>(null);
  const clockRef = useRef<HeaderGlitchClockHandle | null>(null);
  const polaroidsRef = useRef<HeaderPolaroidVortexHandle | null>(null);
  const rigRef = useRef<HeaderCharacterRigHandle | null>(null);
  const [scale, setScale] = useState(1);

  // Предгенерируем бесшовный 192×192 тайл аналогового зерна один раз за всё время работы приложения
  const filmGrainUrl = useMemo(() => getFilmGrainPatternUrl(), []);

  // Пропорционально масштабируем базовый 1280×720 холст под любую ширину контейнера без искажений
  useEffect(() => {
    const outerNode = outerRef.current;
    if (!outerNode) {
      return undefined;
    }

    const updateScale = () => {
      const rect = outerNode.getBoundingClientRect();
      if (rect.width > 0) {
        setScale(rect.width / HEADER_BASE_WIDTH);
      }
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(outerNode);
    return () => observer.disconnect();
  }, []);

  // Единый цикл requestAnimationFrame с автопаузой при уходе с экрана или скрытии вкладки
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      return undefined;
    }

    let rafId = 0;
    let isInViewport = true;
    let isTabVisible = document.visibilityState !== 'hidden';
    let elapsedSec = 0;
    let lastTs: number | null = null;

    const frame = (nowTs: number) => {
      if (!isInViewport || !isTabVisible) {
        rafId = 0;
        lastTs = null;
        return;
      }

      const dtSec = lastTs === null ? 0.016 : Math.min(0.05, (nowTs - lastTs) / 1000);
      lastTs = nowTs;
      elapsedSec += dtSec;

      backdropMistRef.current?.renderAt(elapsedSec);
      clockRef.current?.step(dtSec);
      polaroidsRef.current?.stepAndRender(elapsedSec, dtSec);
      underSpritesMistRef.current?.renderAt(elapsedSec);
      rigRef.current?.renderAt(elapsedSec);
      foregroundMistRef.current?.renderAt(elapsedSec);

      rafId = requestAnimationFrame(frame);
    };

    const syncLoop = () => {
      if (isInViewport && isTabVisible) {
        if (!rafId) {
          lastTs = null;
          rafId = requestAnimationFrame(frame);
        }
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
        lastTs = null;
      }
    };

    const handleVisibility = () => {
      isTabVisible = document.visibilityState !== 'hidden';
      syncLoop();
    };

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined' && outerRef.current) {
      io = new IntersectionObserver(
        (entries) => {
          isInViewport = entries.some((entry) => entry.isIntersecting);
          syncLoop();
        },
        { threshold: 0.02 },
      );
      io.observe(outerRef.current);
    }

    document.addEventListener('visibilitychange', handleVisibility);
    syncLoop();

    return () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
      }
      io?.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return (
    <div
      ref={outerRef}
      className={`blog-header-viewport ${className}`.trim()}
      role="region"
      aria-label="Анимированная шапка блога crownvetch: зернистые туманы, аналоговые часы, изогнутые полароид-снимки, парящие силуэты Предка и Лин Вэя и кнопка Начать"
    >
      <div
        ref={stageRef}
        className="blog-header-canvas"
        style={{
          width: `${HEADER_BASE_WIDTH}px`,
          height: `${HEADER_BASE_HEIGHT}px`,
          transform: `scale(${scale})`,
        }}
      >
        {/* 1. Глубокая воронка и зернистый туман под часами и полароидами (z-index: 2) */}
        <HeaderGrainyMistLayer ref={backdropMistRef} plane="backdrop" />

        {/* 2. Полупрозрачные глитчующие аналоговые часы в центре вихря (z-index: 4) */}
        <HeaderGlitchClock ref={clockRef} />

        {/* 3. Задний (z-index: 8) и передний (z-index: 16) слои изогнутых непересекающихся полароидов */}
        <HeaderPolaroidVortex ref={polaroidsRef} />

        {/* 4. Плотные зернистые туманы под спрайтами Предка и Лин Вэя + центральный свет (z-index: 10) */}
        <HeaderGrainyMistLayer ref={underSpritesMistRef} plane="under-sprites" />

        {/* 5. Три спрайтовых слоя персонажей с процедурным освещением Лин Вэя (z-index: 12) */}
        <HeaderCharacterRig ref={rigRef} stageRef={stageRef} />

        {/* 6. Передние клочья зернистого тумана и парящие пылинки (z-index: 18) */}
        <HeaderGrainyMistLayer ref={foregroundMistRef} plane="foreground" />

        {/* 7. Тактильное аналоговое зерно фотолаборатории поверх сцены (z-index: 19) */}
        {filmGrainUrl && (
          <div
            className="blog-header-grain-overlay"
            style={{ backgroundImage: `url(${filmGrainUrl})` }}
            aria-hidden="true"
          />
        )}

        {/* 8. Кинематографическая виньетка и деликатная фактура киноплёнки (z-index: 20) */}
        <div className="blog-header-vignette" aria-hidden="true" />

        {/* 9. Центральная глитч-кнопка «НАЧАТЬ» в стиле заголовков ТЗ (z-index: 24, переход на /act-1) */}
        {showStartButton && <HeaderStartButton />}
      </div>
    </div>
  );
}
