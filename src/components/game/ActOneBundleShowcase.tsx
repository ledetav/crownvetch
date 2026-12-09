/**
 * Интерактивная карточка демонстрации найденного свёртка в Сцене 6.3 Акта I.
 * Появляется на экране после того, как Лин Вэй достаёт находку из-под приподнятой половицы,
 * и аккуратно исчезает, когда он пристраивает свёрток под мышкой перед установкой ведра.
 */

/**
 * Рендерит предметную карточку увесистого свёртка в ветхой льняной холстине.
 * @returns JSX-разметка карточки предмета поверх игровой сцены.
 */
export function ActOneBundleShowcase() {
  return (
    <aside
      className="game-item-showcase"
      aria-label="Найденный предмет: старый свёрток в льняной холстине"
    >
      <div className="game-item-showcase__header">
        <span className="game-item-showcase__kicker">Находка · Тайник</span>
      </div>

      <div className="game-item-showcase__art">
        <svg
          className="game-item-showcase__svg"
          viewBox="0 0 220 144"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="bundle-linen" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#b9a585" />
              <stop offset="55%" stopColor="#8d795c" />
              <stop offset="100%" stopColor="#5e4e39" />
            </linearGradient>
            <radialGradient id="bundle-aura" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#e8be67" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#e8be67" stopOpacity="0" />
            </radialGradient>
          </defs>

          <ellipse cx="110" cy="74" rx="96" ry="56" fill="url(#bundle-aura)" />
          <ellipse cx="112" cy="118" rx="74" ry="12" fill="#05080b" fillOpacity="0.55" />

          {/* Прямоугольный тяжёлый свёрток в потемневшей льняной холстине */}
          <g transform="rotate(-4 110 72)">
            <rect
              x="36"
              y="32"
              width="148"
              height="82"
              rx="4"
              fill="url(#bundle-linen)"
              stroke="#3b2f21"
              strokeWidth="2.5"
            />
            {/* Складки ткани и потемневшие сырые края */}
            <path d="M36 42 L98 74 L184 40" fill="none" stroke="#4d3d2b" strokeWidth="2" />
            <path d="M36 102 L106 72 L184 106" fill="none" stroke="#574531" strokeWidth="1.6" opacity="0.8" />
            <ellipse cx="48" cy="102" rx="14" ry="9" fill="#3a3023" fillOpacity="0.48" />
            <ellipse cx="172" cy="44" rx="12" ry="8" fill="#3a3023" fillOpacity="0.42" />
            {/* Грубая бечёвка крест-накрест */}
            <line x1="108" y1="30" x2="108" y2="116" stroke="#3c2b1b" strokeWidth="4" />
            <line x1="34" y1="73" x2="186" y2="73" stroke="#3c2b1b" strokeWidth="4" />
            <circle cx="108" cy="73" r="6" fill="#5d462e" stroke="#2c1f13" strokeWidth="2" />
            <path d="M108 73 Q122 84 128 96" fill="none" stroke="#4b3722" strokeWidth="2.2" />
            <path d="M108 73 Q96 86 92 98" fill="none" stroke="#4b3722" strokeWidth="2.2" />
          </g>
        </svg>
      </div>

      <p className="game-item-showcase__title">Увесистый свёрток</p>
      <p className="game-item-showcase__desc">Льняная холстина, потемневшая от сырости</p>
    </aside>
  );
}
