/**
 * Атмосферный SVG-фон-заготовка чердачной лестницы для Сцены 5 Акта I
 * (до подключения финального 16:9 фона лестницы в луче фонарика).
 * Вынесен в отдельный модуль по принципу SRP.
 */

/**
 * Рендерит тёмную чердачную лестницу с конусом света от фонарика и силуэтами ступеней.
 * @returns JSX-разметка фонового слоя Сцены 5.
 */
export function ActOneAtticStairsBackdrop() {
  return (
    <div className="act-stage-backdrop" aria-label="Чердачная лестница в луче фонарика">
      <svg
        className="act-stage-backdrop__svg"
        viewBox="0 0 1280 720"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="attic-beam" cx="30%" cy="32%" r="54%">
            <stop offset="0%" stopColor="#d9e7eb" stopOpacity="0.24" />
            <stop offset="38%" stopColor="#7ba4b0" stopOpacity="0.11" />
            <stop offset="78%" stopColor="#0f181d" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#05080b" stopOpacity="0.96" />
          </radialGradient>
          <linearGradient id="attic-beam-cone" x1="16%" y1="92%" x2="42%" y2="12%">
            <stop offset="0%" stopColor="#dcebf0" stopOpacity="0.22" />
            <stop offset="55%" stopColor="#9ec3cc" stopOpacity="0.09" />
            <stop offset="100%" stopColor="#9ec3cc" stopOpacity="0" />
          </linearGradient>
        </defs>

        <rect width="1280" height="720" fill="#070c10" />
        <rect width="1280" height="720" fill="url(#attic-beam)" />

        {/* Чердачный люк наверху */}
        <rect x="270" y="76" width="236" height="96" fill="#0d151a" stroke="#2c3e47" strokeWidth="2" />
        <line x1="270" y1="124" x2="506" y2="124" stroke="#1d2c33" strokeWidth="2" />

        {/* Крутая деревянная лестница в полумраке */}
        <line x1="296" y1="146" x2="184" y2="720" stroke="#26333a" strokeWidth="14" />
        <line x1="480" y1="146" x2="572" y2="720" stroke="#1c272d" strokeWidth="14" />
        <line x1="286" y1="226" x2="492" y2="226" stroke="#2f4048" strokeWidth="12" />
        <line x1="270" y1="306" x2="508" y2="306" stroke="#2b3b43" strokeWidth="13" />
        <line x1="254" y1="392" x2="524" y2="392" stroke="#25343b" strokeWidth="14" />
        <line x1="236" y1="484" x2="542" y2="484" stroke="#202d34" strokeWidth="15" />
        <line x1="216" y1="582" x2="560" y2="582" stroke="#1b262c" strokeWidth="16" />
        <line x1="196" y1="682" x2="576" y2="682" stroke="#151e23" strokeWidth="18" />

        {/* Конус света от фонарика снизу вверх */}
        <polygon points="180,720 420,720 620,60 120,60" fill="url(#attic-beam-cone)" />
      </svg>
    </div>
  );
}
