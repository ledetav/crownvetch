/**
 * Фон экрана ноутбука для Сцены 11 Акта I (16:9 сцена 1280×720).
 * До перехода к отзывам «ФотоМига» отображает пустой экран, а затем поэтапно
 * показывает карточки отзывов текущего фотоателье без лишнего интерфейса и подсветок.
 */
import {
  ACT_ONE_LAPTOP_STUDIOS_BY_ID,
  type LaptopStudioId,
} from '../../data/actOneLaptopReviews';

/** Свойства экрана ноутбука Сцены 11 */
export interface ActOneLaptopBackdropProps {
  /** Текущее открытое фотоателье (null — пустой экран до просмотра отзывов «ФотоМига») */
  activeStudioId: LaptopStudioId | null;
  /** Активирована ли анимация закрытия крышки ноутбука в финале Акта I */
  closingLid?: boolean;
}

/**
 * Формирует строку звёздного рейтинга для карточки отзыва.
 * @param rating Целая оценка от 1 до 5.
 * @returns Строка из заполненных и пустых звёзд.
 */
function renderStars(rating: number): string {
  const clamped = Math.max(0, Math.min(5, Math.round(rating)));
  return '★'.repeat(clamped) + '☆'.repeat(5 - clamped);
}

/**
 * Рендерит минималистичный экран ноутбука Лин Вэя в Сцене 11.
 * До первого фотоателье оставляет экран пустым, а на шагах просмотра
 * выводит название текущего ателье и сетку его отзывов строго выше диалогового окна.
 * @param props Идентификатор текущего фотоателье и флаг закрытия крышки.
 * @returns JSX-разметка экрана ноутбука Сцены 11.
 */
export function ActOneLaptopBackdrop({
  activeStudioId,
  closingLid = false,
}: ActOneLaptopBackdropProps) {
  const activeStudio = activeStudioId ? ACT_ONE_LAPTOP_STUDIOS_BY_ID[activeStudioId] : null;

  return (
    <div
      className={`act-laptop-backdrop ${closingLid ? 'act-laptop-backdrop--closing' : ''}`}
      aria-label="Экран ноутбука Лин Вэя"
    >
      {/* Верхняя рамка крышки ноутбука с индикатором камеры */}
      <div className="act-laptop-bezel">
        <span className="act-laptop-bezel__camera" aria-hidden="true" />
      </div>

      {/* Экран ноутбука (расположен строго выше нижней диалоговой плашки) */}
      <div
        className={`act-laptop-screen ${!activeStudio ? 'act-laptop-screen--empty' : ''}`}
      >
        {activeStudio && (
          <div
            key={activeStudio.id}
            className="act-laptop-studio-detail"
            aria-label={`Отзывы о ${activeStudio.name}`}
          >
            <header className="act-laptop-detail-header">
              <h2 className="act-laptop-detail-header__title">{activeStudio.name}</h2>
            </header>

            <div className="act-laptop-reviews-grid">
              {activeStudio.reviews.map((review) => (
                <article key={review.id} className="act-laptop-review-card">
                  <div className="act-laptop-review-card__head">
                    <span className="act-laptop-review-card__author">{review.author}</span>
                    <span
                      className="act-laptop-review-card__stars"
                      aria-label={`Оценка ${review.rating} из 5`}
                    >
                      {renderStars(review.rating)}
                    </span>
                  </div>
                  <p className="act-laptop-review-card__text">{review.text}</p>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Тёмная завеса плавного закрытия крышки ноутбука */}
      <div className="act-laptop-lid-curtain" aria-hidden="true" />
    </div>
  );
}
