/**
 * Атмосферный SVG-фон-заготовка интерьера фотоателье «Время» для Сцены 4 Акта II
 * (до подключения финального 16:9 фона первого этажа фотоателье).
 * Вынесен в отдельный модуль по принципу SRP.
 */

import { ACT_TWO_STUDIO_BG } from '../../data/actTwoScript';
import { getPreloadedAssetUrl } from '../../services/gameAssetPreloader';

/** Свойства фонового компонента интерьера фотоателье «Время» */
export interface ActTwoPhotoStudioBackdropProps {
  /** Режим освещения за витринным окном: утреннее солнце (Акт II, начало Акта III) или ноябрьский вечер/ночь (Акт III Сц. 6–10, Акт IV Сц. 1) */
  lighting?: 'morning' | 'evening';
}

/**
 * Рендерит интерьер фотоателье «Время»: в утреннем режиме показывает готовый 16:9 PNG-фон,
 * а в вечерне-ночном режиме — атмосферную SVG-заготовку до готовности ночного варианта.
 * @param props Режим освещения сцены ('morning' по умолчанию или 'evening').
 * @returns JSX-разметка фонового слоя фотоателье «Время».
 */
export function ActTwoPhotoStudioBackdrop({
  lighting = 'morning',
}: ActTwoPhotoStudioBackdropProps = {}) {
  const isEvening = lighting === 'evening';

  if (!isEvening) {
    return (
      <div
        className="act-stage-backdrop"
        aria-label="Интерьер фотоателье «Время» в золотистом утреннем свете"
      >
        <img
          src={getPreloadedAssetUrl(ACT_TWO_STUDIO_BG)}
          alt="Интерьер фотоателье «Время» в золотистом утреннем свете"
          className="game-backdrop-image"
          decoding="sync"
          loading="eager"
          draggable={false}
        />
      </div>
    );
  }

  return (
    <div
      className="act-stage-backdrop"
      aria-label="Интерьер фотоателье «Время» глубоким ноябрьским вечером под светом ламп и уличного фонаря"
    >
      <svg
        className="act-stage-backdrop__svg"
        viewBox="0 0 1280 720"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`studio-wall-${lighting}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isEvening ? '#1a1920' : '#352a21'} />
            <stop offset="54%" stopColor={isEvening ? '#141318' : '#251e18'} />
            <stop offset="100%" stopColor={isEvening ? '#0a0b0f' : '#16120f'} />
          </linearGradient>

          <linearGradient id={`studio-window-glow-${lighting}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop
              offset="0%"
              stopColor={isEvening ? '#122033' : '#ffeab0'}
              stopOpacity={isEvening ? '0.96' : '0.82'}
            />
            <stop
              offset="55%"
              stopColor={isEvening ? '#1b2b3d' : '#e8c279'}
              stopOpacity={isEvening ? '0.92' : '0.48'}
            />
            <stop
              offset="100%"
              stopColor={isEvening ? '#0d1522' : '#b5884a'}
              stopOpacity={isEvening ? '0.96' : '0.2'}
            />
          </linearGradient>

          <radialGradient id={`studio-streetlight-${lighting}`} cx="22%" cy="32%" r="48%">
            <stop offset="0%" stopColor="#ffd78a" stopOpacity="0.68" />
            <stop offset="45%" stopColor="#d69c4f" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#0d1522" stopOpacity="0" />
          </radialGradient>

          <linearGradient id={`studio-sun-beam-${lighting}`} x1="6%" y1="12%" x2="66%" y2="86%">
            <stop
              offset="0%"
              stopColor={isEvening ? '#6f96c4' : '#ffefb8'}
              stopOpacity={isEvening ? '0.16' : '0.26'}
            />
            <stop
              offset="52%"
              stopColor={isEvening ? '#44638c' : '#e5ba6a'}
              stopOpacity={isEvening ? '0.07' : '0.11'}
            />
            <stop offset="100%" stopColor="#d49e48" stopOpacity="0" />
          </linearGradient>

          <linearGradient id={`studio-counter-top-${lighting}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={isEvening ? '#382a20' : '#4f3a2a'} />
            <stop offset="100%" stopColor={isEvening ? '#201812' : '#322319'} />
          </linearGradient>

          <radialGradient id={`studio-lamp-cone-${lighting}`} cx="68%" cy="62%" r="28%">
            <stop
              offset="0%"
              stopColor="#fff2c8"
              stopOpacity={isEvening ? '0.44' : '0.34'}
            />
            <stop
              offset="58%"
              stopColor="#e2b462"
              stopOpacity={isEvening ? '0.18' : '0.12'}
            />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>

          <radialGradient id={`studio-ceiling-cone-${lighting}`} cx="50%" cy="6%" r="54%">
            <stop offset="0%" stopColor="#ffdf9e" stopOpacity="0.22" />
            <stop offset="56%" stopColor="#b88442" stopOpacity="0.07" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Тёплая или приглушённая ночная деревянная стена фотоателье */}
        <rect width="1280" height="720" fill={`url(#studio-wall-${lighting})`} />

        {/* Витринное окно слева: утреннее солнце либо тёмный ноябрьский вечер со светом уличного фонаря */}
        <g>
          <rect x="44" y="54" width="232" height="338" fill={`url(#studio-window-glow-${lighting})`} />
          {isEvening && (
            <>
              <rect x="44" y="54" width="232" height="338" fill={`url(#studio-streetlight-${lighting})`} />
              {/* Силуэт уличного фонаря за витриной */}
              <line x1="94" y1="158" x2="94" y2="392" stroke="#0c1118" strokeWidth="5" />
              <circle cx="94" cy="152" r="10" fill="#ffe4a4" opacity="0.88" />
            </>
          )}
          <rect
            x="44"
            y="54"
            width="232"
            height="338"
            fill="none"
            stroke={isEvening ? '#1a1512' : '#2a2018'}
            strokeWidth="12"
          />
          <line x1="160" y1="54" x2="160" y2="392" stroke={isEvening ? '#1a1512' : '#2a2018'} strokeWidth="7" />
          <line x1="44" y1="224" x2="276" y2="224" stroke={isEvening ? '#1a1512' : '#2a2018'} strokeWidth="7" />
          {/* Зеркальная надпись на витрине */}
          <text
            x="160"
            y="148"
            textAnchor="middle"
            fill={isEvening ? '#a9c0d9' : '#2b2016'}
            opacity={isEvening ? '0.24' : '0.32'}
            fontFamily="monospace"
            fontSize="20"
            letterSpacing="4"
          >
            ВРЕМЯ
          </text>
        </g>

        {/* Ряды рамок и выцветших снимков на задней стене */}
        <g stroke={isEvening ? '#453528' : '#5b4532'} strokeWidth="4">
          <rect x="348" y="88" width="96" height="122" fill={isEvening ? '#1d1917' : '#2c2520'} />
          <rect x="360" y="100" width="72" height="98" fill="#8b7a64" opacity={isEvening ? '0.18' : '0.32'} stroke="none" />

          <rect x="468" y="104" width="84" height="106" fill={isEvening ? '#1d1917' : '#2c2520'} />
          <rect x="478" y="114" width="64" height="86" fill="#7c6d5a" opacity={isEvening ? '0.16' : '0.28'} stroke="none" />

          <rect x="356" y="232" width="114" height="86" fill={isEvening ? '#1c1816' : '#2b231d'} />
          <rect x="368" y="242" width="90" height="66" fill="#9a886f" opacity={isEvening ? '0.16' : '0.26'} stroke="none" />

          <rect x="492" y="230" width="78" height="94" fill={isEvening ? '#1d1916' : '#2c241e'} />
          <rect x="502" y="240" width="58" height="74" fill="#736657" opacity={isEvening ? '0.17' : '0.28'} stroke="none" />

          <rect x="756" y="92" width="108" height="124" fill={isEvening ? '#1b1815' : '#2a231e'} />
          <rect x="768" y="104" width="84" height="100" fill="#8c7b66" opacity={isEvening ? '0.16' : '0.26'} stroke="none" />

          <rect x="888" y="114" width="92" height="104" fill={isEvening ? '#1b1815' : '#2a231e'} />
          <rect x="898" y="124" width="72" height="84" fill="#75685a" opacity={isEvening ? '0.15' : '0.24'} stroke="none" />
        </g>

        {/* Круглые настенные часы по центру задней стены (утром ~10:15, вечером ~22:00) */}
        <g>
          <circle cx="654" cy="144" r="46" fill="#1b1815" stroke={isEvening ? '#5b4832' : '#7d6142'} strokeWidth="6" />
          <circle cx="654" cy="144" r="38" fill="#dfd2b8" opacity={isEvening ? '0.52' : '0.72'} />
          <line
            x1="654"
            y1="144"
            x2={isEvening ? '654' : '654'}
            y2={isEvening ? '114' : '118'}
            stroke="#221b15"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <line
            x1="654"
            y1="144"
            x2={isEvening ? '634' : '676'}
            y2={isEvening ? '132' : '152'}
            stroke="#221b15"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="654" cy="144" r="3.5" fill="#221b15" />
        </g>

        {/* Полка справа со стопкой картонных рамок и старыми камерами */}
        <g>
          <rect x="978" y="256" width="258" height="14" fill={isEvening ? '#31241b' : '#463325'} />
          <rect x="978" y="366" width="258" height="14" fill={isEvening ? '#31241b' : '#463325'} />
          {/* Старый фотоаппарат */}
          <rect x="1006" y="214" width="66" height="42" rx="4" fill="#1d2226" stroke="#5c6268" strokeWidth="2" />
          <circle cx="1039" cy="235" r="13" fill="#0d1114" stroke="#858e96" strokeWidth="2.5" />
          {/* Стопка картонных рамок */}
          <rect x="1102" y="226" width="94" height="30" fill={isEvening ? '#594b3c' : '#7c6852'} stroke="#423428" strokeWidth="2" />
          <line x1="1102" y1="236" x2="1196" y2="236" stroke="#423428" strokeWidth="2" />
          <line x1="1102" y1="246" x2="1196" y2="246" stroke="#423428" strokeWidth="2" />
          {/* Коробки с плёнками на нижней полке */}
          <rect x="1012" y="318" width="54" height="48" fill={isEvening ? '#45372a' : '#5e4b39'} stroke="#30251c" strokeWidth="2" />
          <rect x="1078" y="328" width="76" height="38" fill={isEvening ? '#2b343b' : '#3a454d'} stroke="#21282d" strokeWidth="2" />
        </g>

        {/* Деревянная стойка-прилавок на переднем плане */}
        <g>
          <polygon points="108,494 1172,494 1236,568 44,568" fill={`url(#studio-counter-top-${lighting})`} />
          <rect x="44" y="568" width="1192" height="152" fill={isEvening ? '#18120e' : '#231912'} />
          <line x1="44" y1="568" x2="1236" y2="568" stroke={isEvening ? '#4f3b2c' : '#6c513b'} strokeWidth="3" />

          {/* Настольная лампа мастера справа на стойке */}
          <ellipse cx="944" cy="526" rx="34" ry="10" fill="#262c30" />
          <path d="M944 522 L958 432 L898 408" fill="none" stroke="#3b4348" strokeWidth="6" strokeLinecap="round" />
          <polygon points="872,396 922,418 898,448 854,424" fill="#2f4a46" stroke="#1b2a28" strokeWidth="2.5" />

          {/* Маленькая часовая лупа на дереве стойки */}
          <ellipse cx="812" cy="534" rx="16" ry="7" fill="#181c20" stroke="#98825d" strokeWidth="2" />
        </g>

        {/* Конус верхнего света (в ночном режиме), свет из витрины и конус настольной лампы */}
        {isEvening && <rect width="1280" height="720" fill={`url(#studio-ceiling-cone-${lighting})`} />}
        <polygon points="56,66 268,58 764,720 144,720" fill={`url(#studio-sun-beam-${lighting})`} />
        <rect width="1280" height="720" fill={`url(#studio-lamp-cone-${lighting})`} />

        {/* Пыльная взвесь в луче света */}
        <g fill={isEvening ? '#ffdca0' : '#fff0c2'} opacity={isEvening ? '0.28' : '0.54'}>
          <circle cx="212" cy="242" r="2.2" />
          <circle cx="288" cy="296" r="1.6" />
          <circle cx="334" cy="368" r="2.1" />
          <circle cx="412" cy="422" r="1.8" />
          <circle cx="256" cy="412" r="1.4" />
          <circle cx="486" cy="462" r="2.0" />
          <circle cx="378" cy="284" r="1.5" />
          <circle cx="552" cy="396" r="1.7" />
        </g>
      </svg>
    </div>
  );
}
