/**
 * Фон экрана ноутбука для Сцены 11 Акта I (16:9 сцена 1280×720).
 * Отображает окно браузера с вкладкой курсовой по звёздной эволюции на фоне,
 * картой районов и поэтапной подгрузкой отзывов по каждому городскому фотоателье,
 * с акцентом на отзыв «Лисички_со_спичками», полуночные часы и закрытие крышки ноутбука.
 */
import {
  ACT_ONE_LAPTOP_STUDIOS,
  ACT_ONE_LAPTOP_STUDIOS_BY_ID,
  type LaptopStudioId,
} from '../../data/actOneLaptopReviews';

/** Свойства экрана ноутбука Сцены 11 */
export interface ActOneLaptopBackdropProps {
  /** Текущая открытая карточка ателье (null — обзорная карта всех результатов) */
  activeStudioId: LaptopStudioId | null;
  /** Список уже просмотренных и отсеянных ателье */
  rejectedStudioIds: LaptopStudioId[];
  /** Идентификатор отзыва, на котором в данный момент фокусируется взгляд Лин Вэя */
  highlightedReviewId?: string | null;
  /** Подсвечивать ли ночные часы в углу экрана ноутбука */
  highlightClock?: boolean;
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
 * Рендерит экран ноутбука Лин Вэя в Сцене 11 с картой районов и отзывами фотоателье.
 * Вёрстка расположена строго в верхней области 1280×720, чтобы нижнее диалоговое окно
 * никогда не перекрывало карточки отзывов.
 * @param props Текущее состояние просмотра карточек, подсветки отзыва и часов.
 * @returns JSX-разметка экрана ноутбука Сцены 11.
 */
export function ActOneLaptopBackdrop({
  activeStudioId,
  rejectedStudioIds,
  highlightedReviewId = null,
  highlightClock = false,
  closingLid = false,
}: ActOneLaptopBackdropProps) {
  const rejectedSet = new Set<LaptopStudioId>(rejectedStudioIds);
  const activeStudio = activeStudioId ? ACT_ONE_LAPTOP_STUDIOS_BY_ID[activeStudioId] : null;

  return (
    <div
      className={`act-laptop-backdrop ${closingLid ? 'act-laptop-backdrop--closing' : ''}`}
      aria-label="Экран ноутбука Лин Вэя с поиском фотоателье"
    >
      {/* Верхняя рамка крышки ноутбука с индикатором камеры */}
      <div className="act-laptop-bezel">
        <span className="act-laptop-bezel__camera" aria-hidden="true" />
      </div>

      {/* Окно браузера (расположено строго выше нижней диалоговой плашки) */}
      <div className="act-laptop-screen">
        {/* Полоса вкладок браузера и ночные системные часы в правом углу */}
        <header className="act-laptop-tabs">
          <div className="act-laptop-tab act-laptop-tab--background">
            <span className="act-laptop-tab__dot act-laptop-tab__dot--muted" aria-hidden="true" />
            <span>Курсовая_звёздная_эволюция.xlsx</span>
          </div>
          <div className="act-laptop-tab act-laptop-tab--active">
            <span className="act-laptop-tab__dot act-laptop-tab__dot--cyan" aria-hidden="true" />
            <span>Карты · реставрация старых фото</span>
          </div>

          <div
            className={`act-laptop-clock ${highlightClock ? 'act-laptop-clock--highlighted' : ''}`}
            aria-label="Время на ноутбуке: 00:47"
          >
            <span className="act-laptop-clock__time">00:47</span>
            <span className="act-laptop-clock__date">17 нояб.</span>
          </div>
        </header>

        {/* Строка поиска и адрес */}
        <div className="act-laptop-addressbar">
          <span className="act-laptop-addressbar__pill">ПОИСК ПО ГОРОДУ</span>
          <span className="act-laptop-addressbar__query">
            реставрация дагеротипа и старых фотографий · отзывы
          </span>
        </div>

        {/* Основная область: слева список найденных ателье, справа карта или подгруженные отзывы */}
        <div className="act-laptop-workspace">
          <aside className="act-laptop-sidebar" aria-label="Найденные фотоателье">
            <p className="act-laptop-sidebar__heading">Найдено 4 места</p>
            <ul className="act-laptop-studio-list">
              {ACT_ONE_LAPTOP_STUDIOS.map((studio) => {
                const isActive = studio.id === activeStudioId;
                const isRejected = rejectedSet.has(studio.id);
                return (
                  <li
                    key={studio.id}
                    className={`act-laptop-studio-item ${
                      isActive ? 'act-laptop-studio-item--active' : ''
                    } ${isRejected ? 'act-laptop-studio-item--rejected' : ''} ${
                      studio.id === 'time-studio' && isActive
                        ? 'act-laptop-studio-item--chosen'
                        : ''
                    }`}
                  >
                    <div className="act-laptop-studio-item__top">
                      <span className="act-laptop-studio-item__name">{studio.name}</span>
                      <span className="act-laptop-studio-item__rating">★ {studio.ratingLabel}</span>
                    </div>
                    <span className="act-laptop-studio-item__loc">{studio.locationLabel}</span>
                  </li>
                );
              })}
            </ul>
          </aside>

          <main className="act-laptop-main">
            {!activeStudio ? (
              /* Стартовый обзор: стилизованная карта городских районов с метками ателье */
              <div className="act-laptop-map-view">
                <svg
                  className="act-laptop-map-svg"
                  viewBox="0 0 640 320"
                  preserveAspectRatio="xMidYMid slice"
                  aria-hidden="true"
                >
                  <rect width="640" height="320" fill="#0d171d" />
                  {/* Сетка кварталов и река */}
                  <path
                    d="M -20 250 C 120 215, 220 285, 390 220 C 500 178, 560 198, 660 155"
                    fill="none"
                    stroke="rgba(59, 199, 214, 0.22)"
                    strokeWidth="22"
                  />
                  <g stroke="rgba(234, 226, 208, 0.1)" strokeWidth="1.2">
                    <line x1="0" y1="68" x2="640" y2="68" />
                    <line x1="0" y1="142" x2="640" y2="142" />
                    <line x1="0" y1="216" x2="640" y2="216" />
                    <line x1="126" y1="0" x2="126" y2="320" />
                    <line x1="274" y1="0" x2="274" y2="320" />
                    <line x1="422" y1="0" x2="422" y2="320" />
                    <line x1="548" y1="0" x2="548" y2="320" />
                  </g>
                  {/* Метка дома Лин Вэя */}
                  <g transform="translate(174 228)">
                    <circle r="14" fill="rgba(59, 199, 214, 0.18)" />
                    <circle r="5" fill="#7ee9f5" />
                    <text
                      x="10"
                      y="4"
                      fill="#9fdbe4"
                      fontSize="11"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      Ваш район
                    </text>
                  </g>
                  {/* Метки четырёх фотоателье */}
                  {ACT_ONE_LAPTOP_STUDIOS.map((studio) => (
                    <g key={studio.id} transform={`translate(${studio.mapPin.x} ${studio.mapPin.y})`}>
                      <circle r="11" fill="rgba(232, 190, 103, 0.2)" />
                      <circle r="5.5" fill="#e8be67" />
                      <text
                        x="10"
                        y="4"
                        fill="#efe5d1"
                        fontSize="11.5"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {studio.name}
                      </text>
                    </g>
                  ))}
                </svg>
                <div className="act-laptop-map-caption">
                  <span>Карта районов · отбор мастерских по отзывам</span>
                </div>
              </div>
            ) : (
              /* Подгруженная карточка выбранного фотоателье со всеми отзывами в 2-колоночной сетке */
              <div
                key={activeStudio.id}
                className="act-laptop-studio-detail"
                aria-label={`Отзывы о ${activeStudio.name}`}
              >
                <div className="act-laptop-detail-header">
                  <div className="act-laptop-detail-header__left">
                    <h2 className="act-laptop-detail-header__title">{activeStudio.name}</h2>
                    <span className="act-laptop-detail-header__meta">
                      ★ {activeStudio.ratingLabel} · {activeStudio.locationLabel}
                    </span>
                  </div>
                  <span
                    className={`act-laptop-badge act-laptop-badge--${activeStudio.badgeTone}`}
                  >
                    {activeStudio.badgeLabel}
                  </span>
                </div>

                <div className="act-laptop-reviews-grid">
                  {activeStudio.reviews.map((review) => {
                    const isFocused = highlightedReviewId === review.id;
                    return (
                      <article
                        key={review.id}
                        className={`act-laptop-review-card ${
                          isFocused ? 'act-laptop-review-card--focused' : ''
                        }`}
                      >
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
                    );
                  })}
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Тёмная завеса плавного закрытия крышки ноутбука */}
      <div className="act-laptop-lid-curtain" aria-hidden="true" />
    </div>
  );
}
