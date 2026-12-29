/**
 * Многослойный 16:9 фон стола (вид сверху вниз) для Сцен 7, 8 и 9.1 Акта I.
 * Собирает композицию полностью из готовых PNG-слоёв:
 * 1) базовый фон деревянной столешницы (общий для свёрнутого и развёрнутого состояний);
 * 2) оверлей свёрнутого свёртка (Сцена 7, подсвечивается мягким янтарным контуром);
 * 3) оверлей развёрнутой льняной холстины (Сцены 8 и 9.1);
 * 4) оверлей кожаного дневника (Сцены 8 и 9.1, подсвечивается до осмотра);
 * 5) оверлей пластинки дагеротипа (Сцены 8 и 9.1, подсвечивается до осмотра и мягко акцентируется при осмотре прямо над столом);
 * 6) оверлеи ноутбука и кружки — при разворачивании свёртка слегка сдвигаются к углам,
 *    чтобы на края холстины падали ТОЛЬКО их мягкие тени, а сами предметы не перекрывали ткань.
 */
import { ACT_ONE_DESK_BG, ACT_ONE_DESK_LAYERS } from '../../data/actOneScript';
import { getPreloadedAssetUrl } from '../../services/gameAssetPreloader';

/** Параметры состояния стола и оверлеев свёртка в Сценах 7, 8 и 9.1 */
export interface ActOneDeskBackdropProps {
  /** Развёрнута ли уже холстина (false — свёрнутый свёрток; true — холстина, дневник и дагеротип) */
  unwrapped: boolean;
  /** Подсвечивать ли свёрнутый свёрток (интерактивный шаг Сцены 7) */
  highlightBundle: boolean;
  /** Текущий прогресс удержания разворачивания свёртка (0–1) для живого визуального отклика */
  unwrapProgress: number;
  /** Подсвечивать ли дневник на развёрнутой ткани (в хабе Сцены 8 до осмотра) */
  highlightDiary: boolean;
  /** Подсвечивать ли пластинку дагеротипа на развёрнутой ткани (в хабе Сцены 8 до осмотра) */
  highlightPhoto: boolean;
  /** Рассматривается ли сейчас пластинка дагеротипа прямо над разложенными предметами (Сцена 9.1) */
  inspectingPhoto?: boolean;
}

/**
 * Рендерит вид сверху вниз на деревянный стол из готовых 16:9 PNG-слоёв:
 * столешницы, свёрнутого свёртка, развёрнутой холстины, дневника, дагеротипа, ноутбука и кружки.
 * @param props Состояние развёрнутости, подсветки предметов, прогресса удержания и осмотра дагеротипа.
 * @returns JSX-разметка многослойного 16:9 фона стола.
 */
export function ActOneDeskBackdrop({
  unwrapped,
  highlightBundle,
  unwrapProgress,
  highlightDiary,
  highlightPhoto,
  inspectingPhoto = false,
}: ActOneDeskBackdropProps) {
  // При удержании E / тапа свёрток слегка подрагивает и приподнимается, давая тактильный отклик
  const isUnwrappingBundle = !unwrapped && unwrapProgress > 0.01;
  const bundleJitterX = isUnwrappingBundle ? Math.sin(unwrapProgress * 44) * 2.6 : 0;
  const bundleScale = isUnwrappingBundle ? 1 + unwrapProgress * 0.025 : 1;

  return (
    <div
      className="act-stage-backdrop act-desk-backdrop"
      aria-label={
        inspectingPhoto
          ? 'Стол с развёрнутым свёртком: осмотр пластинки дагеротипа над предметами'
          : unwrapped
            ? 'Стол с развёрнутым свёртком: старый дневник и металлическая пластинка дагеротипа'
            : 'Стол со свёрнутым в льняную холстину свёртком'
      }
    >
      {/* 1. Базовый 16:9 фон столешницы (общий для свёрнутого и развёрнутого свёртка) */}
      <img
        src={getPreloadedAssetUrl(ACT_ONE_DESK_BG)}
        alt="Поверхность деревянного стола сверху вниз"
        className="act-desk-layer act-desk-layer--base"
        decoding="sync"
        loading="eager"
        draggable={false}
      />

      {/* 2а. Оверлей свёрнутого свёртка (Сцена 7) — подсвечивается мягким янтарным контуром */}
      <img
        src={getPreloadedAssetUrl(ACT_ONE_DESK_LAYERS.bundle)}
        alt="Свёрнутый в старую льняную холстину и перевязанный бечёвкой свёрток"
        aria-hidden={unwrapped || undefined}
        className={`act-desk-layer ${
          unwrapped ? 'act-desk-layer--hidden' : ''
        } ${!unwrapped && highlightBundle ? 'game-overlay-image--highlighted' : ''} ${
          isUnwrappingBundle ? 'act-desk-layer--moving' : ''
        }`}
        style={
          isUnwrappingBundle
            ? { transform: `translate3d(${bundleJitterX}px, 0, 0) scale(${bundleScale})` }
            : undefined
        }
        data-desk-part="wrapped-bundle"
        decoding="sync"
        loading="eager"
        draggable={false}
      />

      {/* 2б. Оверлей развёрнутой ветхой льняной холстины (Сцены 8 и 9.1) */}
      <img
        src={getPreloadedAssetUrl(ACT_ONE_DESK_LAYERS.cloth)}
        alt="Развёрнутая ветхая льняная холстина на столе"
        aria-hidden={!unwrapped || undefined}
        className={`act-desk-layer ${unwrapped ? '' : 'act-desk-layer--hidden'}`}
        data-desk-part="unwrapped-cloth"
        decoding="sync"
        loading="eager"
        draggable={false}
      />

      {/* 3. Оверлей отодвинутого ноутбука слева сверху: при развёрнутой холстине сдвигается, чтобы на ткань падала только тень */}
      <img
        src={getPreloadedAssetUrl(ACT_ONE_DESK_LAYERS.laptop)}
        alt="Отодвинутый к краю стола ноутбук"
        className={`act-desk-layer act-desk-layer--shiftable ${
          unwrapped ? 'act-desk-layer--laptop-shifted' : ''
        }`}
        data-desk-part="laptop"
        decoding="sync"
        loading="eager"
        draggable={false}
      />

      {/* 4. Оверлей кружки какао справа сверху: при развёрнутой холстине сдвигается, чтобы на ткань падала только тень */}
      <img
        src={getPreloadedAssetUrl(ACT_ONE_DESK_LAYERS.mug)}
        alt="Отодвинутая к краю стола кружка с какао"
        className={`act-desk-layer act-desk-layer--shiftable ${
          unwrapped ? 'act-desk-layer--mug-shifted' : ''
        }`}
        data-desk-part="mug"
        decoding="sync"
        loading="eager"
        draggable={false}
      />

      {/* 5. Оверлей кожаного дневника Лин Сюаня на холстине (Сцены 8 и 9.1) */}
      <img
        src={getPreloadedAssetUrl(ACT_ONE_DESK_LAYERS.diary)}
        alt="Старый дневник Лин Сюаня в потёртом кожаном переплёте"
        aria-hidden={!unwrapped || undefined}
        className={`act-desk-layer ${
          unwrapped ? '' : 'act-desk-layer--hidden'
        } ${unwrapped && highlightDiary ? 'game-overlay-image--highlighted' : ''}`}
        data-desk-part="diary"
        decoding="sync"
        loading="eager"
        draggable={false}
      />

      {/* 6. Оверлей пластинки дагеротипа на холстине (в Сцене 9.1 мягко приподнимается прямо над предметами) */}
      <img
        src={getPreloadedAssetUrl(ACT_ONE_DESK_LAYERS.daguerreotype)}
        alt="Старая металлическая пластинка дагеротипа"
        aria-hidden={!unwrapped || undefined}
        className={`act-desk-layer act-desk-layer--photo ${
          unwrapped ? '' : 'act-desk-layer--hidden'
        } ${unwrapped && highlightPhoto ? 'game-overlay-image--highlighted' : ''} ${
          unwrapped && inspectingPhoto ? 'act-desk-layer--photo-inspecting' : ''
        }`}
        data-desk-part="daguerreotype"
        decoding="sync"
        loading="eager"
        draggable={false}
      />
    </div>
  );
}
