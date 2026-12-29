/**
 * Краткий полнокадровый показ найденного свёртка в Сцене 6.3 Акта I (поверх 16:9 игровой сцены 1280×720).
 * Запускается сразу после того, как Лин Вэй вытягивает свёрток из тайника:
 * при скрытом диалоговом окне и без спрайта мягко затемняет игровой экран, показывает крупный PNG-предмет
 * по центру кадра на пару секунд, затем уменьшает его и уводит в нижний правый угол,
 * после чего автоматически возвращает диалог и спрайт на следующий шаг.
 */
import { useEffect, useRef, useState } from 'react';
import { ACT_ONE_BUNDLE_ITEM_IMAGE } from '../../data/actOneScript';
import { getPreloadedAssetUrl } from '../../services/gameAssetPreloader';

/** Длительность показа свёртка в центре экрана до начала убирания в угол (в миллисекундах) */
const DISPLAY_DURATION_MS = 2200;

/** Длительность анимации уменьшения и улёта свёртка в нижний правый угол (в миллисекундах) */
const STASH_ANIMATION_DURATION_MS = 640;

/** Свойства короткого показа найденного свёртка в Сцене 6.3 */
export interface ActOneBundleShowcaseProps {
  /** Колбэк, вызываемый после завершения улёта свёртка в нижний правый угол */
  onComplete: () => void;
}

/**
 * Рендерит затемнение игровой сцены и крупный PNG-предмет найденного свёртка по центру кадра,
 * автоматически убирая его в нижний правый угол спустя пару секунд и возвращая ход диалога.
 * @param props Колбэк перехода к следующему шагу диалога после завершения показа.
 * @returns JSX-разметка оверлея показа найденного свёртка.
 */
export function ActOneBundleShowcase({ onComplete }: ActOneBundleShowcaseProps) {
  const [stashing, setStashing] = useState(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  // Через пару секунд начинаем анимацию уменьшения и улёта свёртка в нижний правый угол, затем продолжаем диалог
  useEffect(() => {
    const stashTimer = window.setTimeout(() => {
      setStashing(true);
    }, DISPLAY_DURATION_MS);

    const completeTimer = window.setTimeout(() => {
      onCompleteRef.current();
    }, DISPLAY_DURATION_MS + STASH_ANIMATION_DURATION_MS);

    return () => {
      window.clearTimeout(stashTimer);
      window.clearTimeout(completeTimer);
    };
  }, []);

  return (
    <div
      className={`game-item-showcase ${stashing ? 'game-item-showcase--stashing' : ''}`}
      role="img"
      aria-label="Найденный предмет: старый свёрток в льняной холстине"
    >
      {/* Мягкое затемнение всей 16:9 игровой сцены за предметом */}
      <div className="game-item-showcase__scrim" aria-hidden="true" />

      {/* Контейнер анимации появления в центре кадра и улёта предмета в нижний правый угол */}
      <div className="game-item-showcase__stage">
        <div className="game-item-showcase__float">
          <img
            src={getPreloadedAssetUrl(ACT_ONE_BUNDLE_ITEM_IMAGE)}
            alt="Увесистый свёрток в потемневшей льняной холстине, перевязанный бечёвкой"
            className="game-item-showcase__image"
            decoding="sync"
            loading="eager"
            draggable={false}
          />
        </div>
      </div>
    </div>
  );
}
