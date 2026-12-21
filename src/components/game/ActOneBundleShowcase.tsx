/**
 * Полнокадровый показ найденного свёртка в Сцене 6.3 Акта I (поверх 16:9 игровой сцены 1280×720).
 * Мягко затемняет игровой экран и выводит крупный прозрачный PNG-предмет свёртка в центре кадра,
 * а при скрытии (переходе к установке ведра) плавно уменьшает свёрток и уводит его в нижний правый угол,
 * словно Лин Вэй забрал находку с собой.
 */
import { useEffect, useState } from 'react';
import { ACT_ONE_BUNDLE_ITEM_IMAGE } from '../../data/actOneScript';
import { resolveAssetUrl } from '../../utils/assetUrl';

/** Длительность анимации убирания свёртка в нижний правый угол (в миллисекундах) */
const STASH_ANIMATION_DURATION_MS = 640;

/** Фаза отображения предмета свёртка на игровом экране */
type BundleShowcasePhase = 'hidden' | 'visible' | 'stashing';

/** Свойства оверлея демонстрации свёртка в Сцене 6.3 */
export interface ActOneBundleShowcaseProps {
  /** Должен ли предмет сейчас отображаться поверх затемнённого экрана */
  visible: boolean;
}

/**
 * Рендерит полноэкранное затемнение игровой сцены и крупный PNG-предмет найденного свёртка
 * с плавным уходом в нижний правый угол при скрытии.
 * @param props Флаг видимости предмета на текущем шаге Сцены 6.3.
 * @returns JSX-разметка оверлея находки или null, когда предмет полностью скрыт.
 */
export function ActOneBundleShowcase({ visible }: ActOneBundleShowcaseProps) {
  const [phase, setPhase] = useState<BundleShowcasePhase>(() => (visible ? 'visible' : 'hidden'));

  // Реагируем на смену visible: появление сразу переводит в visible, а скрытие запускает анимацию убирания в угол
  useEffect(() => {
    if (visible) {
      setPhase('visible');
      return undefined;
    }

    setPhase((prev) => (prev === 'visible' ? 'stashing' : prev));
    return undefined;
  }, [visible]);

  // По завершении анимации улёта в нижний правый угол полностью размонтируем оверлей
  useEffect(() => {
    if (phase !== 'stashing') {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setPhase('hidden');
    }, STASH_ANIMATION_DURATION_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [phase]);

  if (phase === 'hidden') {
    return null;
  }

  const isStashing = phase === 'stashing';

  return (
    <div
      className={`game-item-showcase ${isStashing ? 'game-item-showcase--stashing' : ''}`}
      role="img"
      aria-label="Найденный предмет: старый свёрток в льняной холстине"
    >
      {/* Мягкое затемнение всей 16:9 игровой сцены за предметом */}
      <div className="game-item-showcase__scrim" aria-hidden="true" />

      {/* Контейнер анимации появления и улёта предмета в нижний правый угол */}
      <div className="game-item-showcase__stage">
        <div className="game-item-showcase__float">
          <img
            src={resolveAssetUrl(ACT_ONE_BUNDLE_ITEM_IMAGE)}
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
