/**
 * Многослойный 16:9 фон чердака для Сцен 6.1, 6.2 и 6.3 Акта I на готовых PNG-слоях.
 * Собирает сцену в едином изолированном контексте наложения (isolation: isolate), чтобы слой света
 * корректно смешивался (hard-light) с фоном чердака и подложенной под него половицей,
 * а лужа, оба положения сундука и ведро отображались строго поверх света:
 * 1) базовый фон чердака;
 * 2) оверлей приподнятой половицы (ПОД светом, с подсветкой в Сцене 6.2);
 * 3) слой света фонарика, лунного света и контуров (mix-blend-mode: hard-light);
 * 4) лужа и потёки сверху (ПОВЕРХ света);
 * 5) сундук 1 придвинутый / сундук 2 отодвинутый (ПОВЕРХ света и лужи);
 * 6) эмалированное ведро с каплями (ПОВЕРХ света, лужи и сундука в финале Сцены 6.3).
 */
import { ACT_ONE_ATTIC_BG, ACT_ONE_ATTIC_LAYERS } from '../../data/actOneScript';
import { getPreloadedAssetUrl } from '../../services/gameAssetPreloader';

/** Параметры состояния чердака в Сцене 6 */
export interface ActOneAtticBackdropProps {
  /** Сдвинут ли уже тяжёлый сундук в сторону от течи (сундук 1 → сундук 2) */
  chestMoved: boolean;
  /** Подсвечивать ли придвинутый сундук мягким янтарным свечением (Сцена 6.1) */
  highlightChest: boolean;
  /** Текущий прогресс удержания сдвига сундука (0–1) для тактильного отклика при сдвиге */
  chestMoveProgress: number;
  /** Подсвечивать ли приподнятую половицу (Сцена 6.2) */
  highlightPlank: boolean;
  /** Поставлено ли уже эмалированное ведро под течь (финал Сцены 6.3) */
  bucketPlaced: boolean;
}

/**
 * Рендерит многослойную 16:9 сцену чердака на реальных PNG-слоях с корректным смешиванием света.
 * Все слои смонтированы одновременно и переключаются через видимость, чтобы исключить мерцание при смене состояний.
 * @param props Состояние сундука, подсветки половицы и ведра.
 * @returns JSX-разметка фонового 16:9 слоя чердака.
 */
export function ActOneAtticBackdrop({
  chestMoved,
  highlightChest,
  chestMoveProgress,
  highlightPlank,
  bucketPlaced,
}: ActOneAtticBackdropProps) {
  // При удержании кнопки сдвига придвинутый сундук слегка поддаётся влево и мелко дрожит от усилия
  const isNudgingChest = !chestMoved && chestMoveProgress > 0.01;
  const chestShiftX = isNudgingChest ? -Math.round(chestMoveProgress * 34) : 0;
  const chestShakeY = isNudgingChest ? Math.sin(chestMoveProgress * 44) * 1.8 : 0;

  return (
    <div className="act-stage-backdrop act-attic-backdrop" aria-label="Старый чердак под скатом крыши">
      {/* 1. Базовый фон чердака без освещения */}
      <img
        src={getPreloadedAssetUrl(ACT_ONE_ATTIC_BG)}
        alt="Старый чердак под скатом крыши"
        className="act-attic-layer act-attic-layer--base"
        decoding="sync"
        loading="eager"
        draggable={false}
      />

      {/* 2. Оверлей приподнятой половицы — строго ПОД слоем света (т.к. на ней самой нет света) */}
      <img
        src={getPreloadedAssetUrl(ACT_ONE_ATTIC_LAYERS.floorboard)}
        alt="Приподнятая половица на полу чердака"
        className={`act-attic-layer act-attic-layer--floorboard ${
          highlightPlank ? 'game-overlay-image--highlighted' : ''
        }`}
        data-attic-part="loose-plank"
        decoding="sync"
        loading="eager"
        draggable={false}
      />

      {/* 3. Слой света фонарика, лунного света из окна и контуров — смешивается с фоном и половицей */}
      <img
        src={getPreloadedAssetUrl(ACT_ONE_ATTIC_LAYERS.light)}
        alt=""
        aria-hidden="true"
        className="act-attic-layer act-attic-layer--light"
        decoding="sync"
        loading="eager"
        draggable={false}
      />

      {/* 4. Потёк на потолке, капли и лужа на полу — ПОВЕРХ слоя света */}
      <img
        src={getPreloadedAssetUrl(ACT_ONE_ATTIC_LAYERS.puddle)}
        alt="Протечка с потолка и лужа на полу чердака"
        className="act-attic-layer"
        data-attic-part="puddle"
        decoding="sync"
        loading="eager"
        draggable={false}
      />

      {/* 5а. Сундук 1 (придвинутый под течь) — ПОВЕРХ света и лужи, виден до сдвига */}
      <img
        src={getPreloadedAssetUrl(ACT_ONE_ATTIC_LAYERS.chestClosed)}
        alt="Тяжёлый старый сундук под протечкой"
        aria-hidden={chestMoved || undefined}
        className={`act-attic-layer ${
          chestMoved ? 'act-attic-layer--hidden' : ''
        } ${!chestMoved && highlightChest ? 'game-overlay-image--highlighted' : ''} ${
          isNudgingChest ? 'act-attic-layer--chest-moving' : ''
        }`}
        style={
          isNudgingChest
            ? { transform: `translate3d(${chestShiftX}px, ${chestShakeY}px, 0)` }
            : undefined
        }
        data-attic-part="chest-closed"
        decoding="sync"
        loading="eager"
        draggable={false}
      />

      {/* 5б. Сундук 2 (отодвинутый влево) — ПОВЕРХ света и лужи, виден после сдвига */}
      <img
        src={getPreloadedAssetUrl(ACT_ONE_ATTIC_LAYERS.chestMoved)}
        alt="Отодвинутый в сторону тяжёлый сундук"
        aria-hidden={!chestMoved || undefined}
        className={`act-attic-layer ${chestMoved ? '' : 'act-attic-layer--hidden'}`}
        data-attic-part="chest-moved"
        decoding="sync"
        loading="eager"
        draggable={false}
      />

      {/* 6. Эмалированное ведро с каплями — ПОВЕРХ света, лужи и сундука (финал Сцены 6.3) */}
      <img
        src={getPreloadedAssetUrl(ACT_ONE_ATTIC_LAYERS.bucket)}
        alt="Эмалированное ведро под протечкой"
        aria-hidden={!bucketPlaced || undefined}
        className={`act-attic-layer ${bucketPlaced ? '' : 'act-attic-layer--hidden'}`}
        data-attic-part="bucket"
        decoding="sync"
        loading="eager"
        draggable={false}
      />
    </div>
  );
}
