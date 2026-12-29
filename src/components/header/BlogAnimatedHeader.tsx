/**
 * Сборная анимированная 16:9 шапка блога crownvetch.
 * Объединяет все композиционные слои:
 * 1) глубокий тёмный вихрь фотолаборатории с мягкой спиральной дымкой;
 * 2) полупрозрачные аналоговые часы с глитч-перемоткой и скачками назад (HeaderGlitchClock);
 * 3) задний и передний слои кружащихся полароид-карточек с неузнаваемыми отфильтрованными катсценами (HeaderPolaroidVortex);
 * 4) три процедурно анимируемых спрайтовых слоя персонажей (HeaderCharacterRig);
 * 5) лёгкую кинематографическую виньетку и зерно плёнки по краям кадра.
 */
import { useEffect, useRef, useState } from 'react';
import { HeaderCharacterRig } from './HeaderCharacterRig';
import { HeaderGlitchClock } from './HeaderGlitchClock';
import { HeaderPolaroidVortex } from './HeaderPolaroidVortex';
import '../../styles/blogHeader.css';

/** Базовые габариты композиционной сцены шапки (16:9) */
const HEADER_BASE_WIDTH = 1280;
const HEADER_BASE_HEIGHT = 720;

/** Свойства сборной анимированной шапки блога */
export interface BlogAnimatedHeaderProps {
  /** Дополнительный CSS-класс внешнего контейнера */
  className?: string;
}

/**
 * Рендерит масштабируемую 16:9 анимированную шапку с часами, вихрем полароидов и 3 спрайтами персонажей.
 * @param props Опциональный дополнительный CSS-класс.
 * @returns JSX-разметка сборной анимированной шапки.
 */
export function BlogAnimatedHeader({ className = '' }: BlogAnimatedHeaderProps) {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);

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

  return (
    <div
      ref={outerRef}
      className={`blog-header-viewport ${className}`.trim()}
      role="img"
      aria-label="Анимированная шапка блога crownvetch: аналоговые часы, вихрь полароид-снимков и парящие силуэты Предка и Вязеля"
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
        {/* 1. Глубокий закрученный фон вихря фотолаборатории */}
        <div className="blog-header-bg-swirl" aria-hidden="true">
          <div className="blog-header-bg-swirl__ring blog-header-bg-swirl__ring--outer" />
          <div className="blog-header-bg-swirl__ring blog-header-bg-swirl__ring--inner" />
          <div className="blog-header-bg-swirl__mist" />
        </div>

        {/* 2. Полупрозрачные глитчующие аналоговые часы за водоворотом карточек */}
        <HeaderGlitchClock />

        {/* 3. Задний план вихря полароид-карточек (поверх часов, позади персонажей) */}
        <HeaderPolaroidVortex layer="back" />

        {/* 4. Три процедурно анимируемых спрайтовых слоя персонажей */}
        <HeaderCharacterRig stageRef={stageRef} />

        {/* 5. Передний край вихря полароид-карточек для глубины пространства */}
        <HeaderPolaroidVortex layer="front" />

        {/* 6. Атмосферная виньетка и мягкое зерно киноплёнки */}
        <div className="blog-header-vignette" aria-hidden="true" />
      </div>
    </div>
  );
}
