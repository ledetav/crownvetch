/**
 * Набор атмосферных 16:9 SVG-фонов и катсцен-заготовок для Акта III
 * (до подключения финальных иллюстраций):
 * - Катсцена 6 (POV 1859: испачканные в чернилах лапы надевают латунную крышку на камеру);
 * - Раскрытый дневник в лапах + руки Лу Гуана с процедурным фотообъективным размытием (Сцена 3);
 * - Мансарда-мастерская 1859 года (закрытое и распахнутое звёздное слуховое окно);
 * - Верстак 1859 года сверху (захламлённый / чистый / с раскрытым дневником / разлитыми / размазанными чернилами);
 * - Катсцена 7 (лапы Лин Сюаня с телеграммой от 22 ноября);
 * - Катсцена 8 (предрассветное окно и силуэт Лин Сюаня).
 */
import { useState } from 'react';
import {
  ACT_ONE_DIARY_SPREADS,
  type DiaryPageContent,
} from '../../data/actOneDiaryContent';
import { ACT_ONE_DESK_BG, ACT_ONE_DESK_LAYERS } from '../../data/actOneScript';
import type { ActThreeBackdropKind } from '../../data/actThreeScript';
import { getPreloadedAssetUrl } from '../../services/gameAssetPreloader';
import { ActTwoPhotoStudioBackdrop } from './ActTwoPhotoStudioBackdrop';
import { DiaryInkblotGraphic } from './DiaryInkblotGraphic';

/** Свойства универсального рендера фоновых декораций Акта III */
export interface ActThreeBackdropProps {
  /** Идентификатор отображаемого фона или катсцены */
  kind: ActThreeBackdropKind;
  /** Прогресс удержания (0..1) для плавного снятия объективного размытия в Сцене 3 */
  holdReadProgress?: number;
}

/**
 * Рендерит Катсцену 6: вид от первого лица глазами Сяоши в 1859 году —
 * полутёмная мансарда, оплывшие свечи, чертежи и лапы в чернилах у объектива камеры.
 * @returns JSX-разметка Катсцены 6.
 */
function CutsceneSixCameraPov() {
  return (
    <div className="act-stage-backdrop" aria-label="Катсцена 6: вид от первого лица на камеру в мансарде 1859 года">
      <svg className="act-stage-backdrop__svg" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <radialGradient id="c6-glow" cx="50%" cy="44%" r="58%">
            <stop offset="0%" stopColor="#4c3923" />
            <stop offset="56%" stopColor="#1e1712" />
            <stop offset="100%" stopColor="#090706" />
          </radialGradient>
          <radialGradient id="c6-candle" cx="24%" cy="52%" r="22%">
            <stop offset="0%" stopColor="#ffcf78" stopOpacity="0.62" />
            <stop offset="55%" stopColor="#c47c2b" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1280" height="720" fill="url(#c6-glow)" />
        {/* Стропила мансарды */}
        <path d="M0 190 L640 14 L1280 190" fill="none" stroke="#15100c" strokeWidth="26" />
        <line x1="0" y1="300" x2="360" y2="120" stroke="#120d0a" strokeWidth="14" />
        <line x1="1280" y1="300" x2="920" y2="120" stroke="#120d0a" strokeWidth="14" />
        {/* Чертежи и оплывшие свечи на заднем плане */}
        <rect x="120" y="470" width="260" height="120" fill="#2c2218" stroke="#473726" strokeWidth="2" />
        <rect x="148" y="492" width="160" height="74" fill="#b8a586" opacity="0.24" />
        <rect x="292" y="376" width="18" height="94" rx="4" fill="#d9c69e" opacity="0.82" />
        <ellipse cx="301" cy="364" rx="7" ry="14" fill="#ffcf72" />
        <rect width="1280" height="720" fill="url(#c6-candle)" />
        {/* Деревянная фотокамера XIX века на штативе строго по центру */}
        <g>
          <line x1="640" y1="450" x2="468" y2="720" stroke="#2f2117" strokeWidth="16" strokeLinecap="round" />
          <line x1="640" y1="450" x2="812" y2="720" stroke="#2f2117" strokeWidth="16" strokeLinecap="round" />
          <line x1="640" y1="450" x2="640" y2="720" stroke="#22170f" strokeWidth="14" />
          <rect x="506" y="218" width="268" height="232" rx="8" fill="#3a281b" stroke="#6d5034" strokeWidth="5" />
          <rect x="526" y="236" width="228" height="196" fill="#261910" stroke="#533b25" strokeWidth="2" />
          {/* Латунный объектив */}
          <circle cx="640" cy="334" r="76" fill="#18120e" stroke="#b99047" strokeWidth="12" />
          <circle cx="640" cy="334" r="54" fill="#0d1114" stroke="#7d5d29" strokeWidth="5" />
          <circle cx="622" cy="316" r="14" fill="#9bc7d4" opacity="0.22" />
        </g>
        {/* Чужие испачканные в чернилах лапы, надевающие латунную крышку на объектив */}
        <g>
          <path d="M236 720 C310 560 444 456 544 402 C572 388 606 410 594 438 C538 518 468 624 410 720 Z" fill="#1f1e22" stroke="#0c0c0e" strokeWidth="4" />
          <path d="M1044 720 C970 554 832 440 732 382 C704 366 672 390 684 418 C742 508 812 622 872 720 Z" fill="#1f1e22" stroke="#0c0c0e" strokeWidth="4" />
          {/* Чернильные пятна на пальцах */}
          <ellipse cx="556" cy="414" rx="22" ry="12" fill="#0f0b12" opacity="0.72" />
          <ellipse cx="718" cy="396" rx="24" ry="14" fill="#0f0b12" opacity="0.74" />
          {/* Латунная крышка объектива в лапах */}
          <ellipse cx="668" cy="368" rx="64" ry="58" fill="#8f6d34" stroke="#d9b263" strokeWidth="5" opacity="0.95" />
          <ellipse cx="668" cy="368" rx="46" ry="42" fill="#6d5022" />
        </g>
      </svg>
    </div>
  );
}

/**
 * Отрисовывает одну страницу реального разворота дневника для фона фокусировки Сцены 3.
 * @param props Данные страницы дневника и префикс ключей React.
 * @returns JSX-разметка страницы дневника.
 */
function HoldDiarySpreadPage({
  page,
  keyPrefix,
}: {
  page: DiaryPageContent;
  keyPrefix: string;
}) {
  return (
    <article
      className={`act-diary-page act-diary-page--handwritten ${
        page.shakyStyle ? 'act-diary-page--shaky' : ''
      }`}
    >
      {page.dateHeading && <h3 className="act-diary-page__date">{page.dateHeading}</h3>}
      {page.paragraphs.map((paragraph, index) => (
        <p key={`${keyPrefix}-${index}`} className="act-diary-page__paragraph">
          {paragraph}
        </p>
      ))}
      {page.interruptedLine && (
        <p className="act-diary-page__interrupted">{page.interruptedLine}</p>
      )}
      {page.hasInkblot && (
        <div className="act-diary-inkblot">
          <DiaryInkblotGraphic ariaLabel="Бурая чернильная клякса под оборванной записью" />
        </div>
      )}
    </article>
  );
}

/**
 * Рендерит раскрытый PNG-дневник Лин Сюаня на случайном реальном развороте поверх стола
 * с радиальным хроматическим размытием по краям кадра, которое плавно проясняется
 * при заполнении шкалы удержания (Сцена 3).
 * @param props Текущий прогресс удержания (0..1).
 * @returns JSX-разметка фона Сцены 3.
 */
function DiaryHoldBackdrop({ holdReadProgress = 0 }: { holdReadProgress?: number }) {
  const [randomSpread] = useState(() => {
    const idx = Math.floor(Math.random() * ACT_ONE_DIARY_SPREADS.length);
    return ACT_ONE_DIARY_SPREADS[idx] ?? ACT_ONE_DIARY_SPREADS[0];
  });
  const blurStrength = Math.max(0, 1 - holdReadProgress);
  return (
    <div className="act-stage-backdrop act-desk-backdrop act3-diary-hold" aria-label="Раскрытый дневник с постепенной фокусировкой взгляда">
      {/* 1. Тёмная поверхность стола под раскрытым дневником */}
      <img
        src={getPreloadedAssetUrl(ACT_ONE_DESK_BG)}
        alt="Поверхность стола под дневником"
        className="act-desk-layer act-desk-layer--base"
        decoding="sync"
        loading="eager"
        draggable={false}
      />

      {/* 2. Реальный PNG-разворот дневника XIX века */}
      <img
        src={getPreloadedAssetUrl(ACT_ONE_DESK_LAYERS.diaryOpen)}
        alt="Раскрытый разворот дневника Лин Сюаня"
        className="act-desk-layer act-diary-spread-layer"
        decoding="sync"
        loading="eager"
        draggable={false}
      />

      {/* 3. Настоящий случайный разворот дневника Лин Сюаня поверх PNG-страниц */}
      {randomSpread && (
        <div className="act-diary-preview-spread" aria-hidden="true">
          <div className="act-diary-reader__page-slot act-diary-reader__page-slot--left">
            <HoldDiarySpreadPage page={randomSpread.leftPage} keyPrefix="hold-left" />
          </div>
          <div className="act-diary-reader__page-slot act-diary-reader__page-slot--right">
            <HoldDiarySpreadPage page={randomSpread.rightPage} keyPrefix="hold-right" />
          </div>
        </div>
      )}

      {/* 4. Радиальное фотообъективное размытие с лёгкой радужной дисперсией по краям */}
      <div
        className="act3-lens-blur"
        style={{
          opacity: blurStrength,
          backdropFilter: `blur(${(blurStrength * 11).toFixed(2)}px)`,
        }}
        aria-hidden="true"
      />
    </div>
  );
}

/**
 * Рендерит общий план мансарды-мастерской Лин Сюаня (1859 год).
 * Поддерживает закрытое тёмное окно (Сцены 4–5, 11) и распахнутую створку в звёздную ночь (Сцены 6–9).
 * @param props Признак открытой створки слухового окна.
 * @returns JSX-разметка фона мансарды 1859 года.
 */
function AtticWorkshopBackdrop({ windowOpen }: { windowOpen: boolean }) {
  return (
    <div
      className="act-stage-backdrop"
      aria-label={
        windowOpen
          ? 'Мансарда-мастерская 1859 года с распахнутой створкой окна в морозное звёздное небо'
          : 'Полутёмная мансарда-мастерская 1859 года с верстаком, камерой и ртутной баней'
      }
    >
      <svg className="act-stage-backdrop__svg" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="attic59-bg" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1c1510" />
            <stop offset="60%" stopColor="#261c14" />
            <stop offset="100%" stopColor="#120d09" />
          </linearGradient>
          <radialGradient id="attic59-lamp" cx="38%" cy="56%" r="36%">
            <stop offset="0%" stopColor="#ffcf78" stopOpacity="0.46" />
            <stop offset="58%" stopColor="#c78332" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="attic59-nightsky" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#050b18" />
            <stop offset="100%" stopColor="#10223d" />
          </linearGradient>
        </defs>
        <rect width="1280" height="720" fill="url(#attic59-bg)" />

        {/* Скошенные балки крыши мансарды */}
        <polygon points="0,0 320,0 0,280" fill="#130e0a" />
        <polygon points="1280,0 960,0 1280,280" fill="#130e0a" />
        <line x1="0" y1="268" x2="324" y2="0" stroke="#36271b" strokeWidth="14" />
        <line x1="1280" y1="268" x2="956" y2="0" stroke="#36271b" strokeWidth="14" />
        <line x1="250" y1="62" x2="1030" y2="62" stroke="#2c1f16" strokeWidth="12" />

        {/* Слуховое окно по центру-справа */}
        <g>
          <rect
            x="664"
            y="108"
            width="238"
            height="226"
            fill={windowOpen ? 'url(#attic59-nightsky)' : '#0a0d14'}
            stroke="#443222"
            strokeWidth="12"
          />
          {windowOpen ? (
            <>
              {/* Звёздное безлунное небо и иней по краю рамы */}
              <g fill="#e6f4ff">
                <circle cx="702" cy="148" r="2" />
                <circle cx="748" cy="134" r="1.4" />
                <circle cx="792" cy="164" r="2.2" />
                <circle cx="842" cy="142" r="1.6" />
                <circle cx="868" cy="186" r="1.8" />
                <circle cx="722" cy="212" r="1.3" />
                <circle cx="776" cy="228" r="2" />
                <circle cx="834" cy="244" r="1.4" />
                <circle cx="696" cy="274" r="1.5" />
                <circle cx="862" cy="284" r="1.7" />
              </g>
              {/* Распахнутая створка и холодный иней */}
              <polygon points="902,108 972,82 972,356 902,334" fill="#2c2016" stroke="#533d29" strokeWidth="4" />
              <rect x="668" y="112" width="230" height="218" fill="none" stroke="#9fd2f0" strokeOpacity="0.28" strokeWidth="4" />
            </>
          ) : (
            <>
              <line x1="783" y1="108" x2="783" y2="334" stroke="#3a2a1c" strokeWidth="7" />
              <line x1="664" y1="221" x2="902" y2="221" stroke="#3a2a1c" strokeWidth="7" />
            </>
          )}
        </g>

        {/* Секретер у левой стены (тайник для чертежей) */}
        <rect x="74" y="256" width="168" height="278" fill="#2c1f15" stroke="#473322" strokeWidth="4" />
        <line x1="74" y1="364" x2="242" y2="364" stroke="#4c3624" strokeWidth="3" />
        <line x1="74" y1="432" x2="242" y2="432" stroke="#4c3624" strokeWidth="3" />

        {/* Массивный рабочий верстак XIX века */}
        <polygon points="186,474 1094,474 1184,562 96,562" fill="#463322" stroke="#634830" strokeWidth="3" />
        <rect x="96" y="562" width="1088" height="158" fill="#241911" />

        {/* Предметы на верстаке: масляная лампа, камера, ртутная баня, часы 5:45, письма, прибор */}
        <g>
          {/* Масляная лампа */}
          <ellipse cx="466" cy="494" rx="22" ry="8" fill="#9a7538" />
          <path d="M454 490 Q466 432 478 490 Z" fill="#f7d788" opacity="0.72" />
          {/* Камера на штативе слева-сзади */}
          <rect x="292" y="348" width="96" height="74" fill="#352418" stroke="#6b4e32" strokeWidth="3" />
          <circle cx="388" cy="384" r="18" fill="#9a7538" stroke="#d1ab5d" strokeWidth="3" />
          <line x1="340" y1="422" x2="310" y2="516" stroke="#22170f" strokeWidth="6" />
          <line x1="340" y1="422" x2="372" y2="516" stroke="#22170f" strokeWidth="6" />
          {/* Тёплая чугунная ртутная баня над спиртовкой */}
          <rect x="526" y="454" width="66" height="44" rx="4" fill="#2b2e33" stroke="#5c626b" strokeWidth="2.5" />
          <ellipse cx="559" cy="508" rx="14" ry="5" fill="#e58c3b" opacity="0.65" />
          {/* Латунный оптический прибор у окна */}
          <line x1="762" y1="442" x2="884" y2="352" stroke="#b38a42" strokeWidth="20" strokeLinecap="round" />
          <line x1="816" y1="412" x2="816" y2="496" stroke="#6e5326" strokeWidth="10" />
          {/* Стопка нераспечатанных писем */}
          <rect x="928" y="492" width="84" height="30" rx="2" fill="#d9cab0" stroke="#78664e" strokeWidth="2" />
          <line x1="934" y1="504" x2="1006" y2="504" stroke="#8c7a62" strokeWidth="2" />
          {/* Карманные часы с откинутой крышкой (5:45) */}
          <circle cx="654" cy="512" r="20" fill="#e5d7b8" stroke="#b58d46" strokeWidth="4" />
          <line x1="654" y1="512" x2="654" y2="524" stroke="#1e1710" strokeWidth="2.5" />
          <line x1="654" y1="512" x2="639" y2="512" stroke="#1e1710" strokeWidth="2" />
        </g>

        {/* Тёплый свет масляной лампы */}
        <rect width="1280" height="720" fill="url(#attic59-lamp)" />
      </svg>
    </div>
  );
}

/**
 * Рендерит вид сверху на деревянный верстак XIX века с нужными слоями состояния:
 * захламление, раскрытый дневник, разлитые чернила или размазанная клякса.
 * @param props Режим состояния верстака.
 * @returns JSX-разметка фона верстака 1859 года.
 */
function WorkbenchTopBackdrop({
  variant,
}: {
  variant: 'cluttered' | 'clean' | 'diary' | 'spilled' | 'smudged';
}) {
  const showClutter = variant === 'cluttered';
  const showDiary = variant === 'diary' || variant === 'spilled' || variant === 'smudged';
  const showSpill = variant === 'spilled' || variant === 'smudged';
  const showSmudge = variant === 'smudged';

  return (
    <div className="act-stage-backdrop" aria-label="Крупный план сверху на старый деревянный верстак XIX века">
      <svg className="act-stage-backdrop__svg" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="wb-wood" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4c3724" />
            <stop offset="50%" stopColor="#3c2b1c" />
            <stop offset="100%" stopColor="#261a11" />
          </linearGradient>
          <radialGradient id="wb-lamp" cx="50%" cy="44%" r="54%">
            <stop offset="0%" stopColor="#ffd78c" stopOpacity="0.24" />
            <stop offset="70%" stopColor="#000000" stopOpacity="0" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.46" />
          </radialGradient>
        </defs>
        <rect width="1280" height="720" fill="url(#wb-wood)" />
        {/* Доски и царапины старого верстака */}
        <g stroke="#291c12" strokeWidth="3" opacity="0.7">
          <line x1="0" y1="142" x2="1280" y2="142" />
          <line x1="0" y1="296" x2="1280" y2="296" />
          <line x1="0" y1="454" x2="1280" y2="454" />
          <line x1="0" y1="604" x2="1280" y2="604" />
        </g>

        {/* Постоянные приметы быта по краям верстака */}
        {/* Остывшая кружка слева */}
        <circle cx="112" cy="148" r="46" fill="#4f4842" stroke="#28231f" strokeWidth="6" />
        <circle cx="112" cy="148" r="34" fill="#231812" />
        {/* Чертежи слева внизу */}
        <rect x="44" y="420" width="210" height="232" transform="rotate(-6 149 536)" fill="#cfc09f" opacity="0.72" stroke="#63513a" strokeWidth="2" />
        {/* Стопка нераспечатанных писем справа */}
        <g transform="translate(1010 112) rotate(5)">
          <rect x="0" y="0" width="194" height="122" rx="3" fill="#dfd2b4" stroke="#6b5944" strokeWidth="3" />
          <path d="M0 0 L97 64 L194 0" fill="none" stroke="#826d54" strokeWidth="2.5" />
          <circle cx="152" cy="36" r="14" fill="none" stroke="#7d3b32" strokeWidth="2" opacity="0.65" />
        </g>
        {/* Открытая (или опрокинутая) чернильница справа-внизу */}
        {showSpill ? (
          <g transform="translate(952 442) rotate(68)">
            <rect x="0" y="0" width="46" height="58" rx="8" fill="#1b1c20" stroke="#4f545e" strokeWidth="3" />
            <rect x="10" y="-14" width="26" height="16" fill="#2c2f36" />
          </g>
        ) : (
          <g transform="translate(1022 464)">
            <circle cx="28" cy="28" r="28" fill="#1b1c20" stroke="#5c626d" strokeWidth="3" />
            <circle cx="28" cy="28" r="14" fill="#0d0a12" />
          </g>
        )}

        {/* Слой захламлённого центра верстака (Сцена 5.2 до расчистки) */}
        {showClutter && (
          <g>
            <rect x="336" y="136" width="290" height="214" transform="rotate(-8 481 243)" fill="#d6c6a5" stroke="#6a5841" strokeWidth="2" />
            <rect x="524" y="218" width="278" height="224" transform="rotate(11 663 330)" fill="#cbb994" stroke="#6a5841" strokeWidth="2" />
            {/* Тряпки и склянки с реактивами */}
            <path d="M372 396 C432 344 522 364 568 424 C598 468 518 532 426 516 C356 502 332 436 372 396 Z" fill="#5b6268" stroke="#2c3135" strokeWidth="3" />
            <circle cx="776" cy="222" r="34" fill="#3a6a5e" opacity="0.76" stroke="#85b5a8" strokeWidth="3" />
            <circle cx="838" cy="296" r="26" fill="#7c562c" opacity="0.82" stroke="#c99c5f" strokeWidth="3" />
          </g>
        )}

        {/* Оверлей раскрытого дневника в центре верстака (Сцены 7, 8.1, 8.2, 10) */}
        {showDiary && (
          <g>
            <rect x="318" y="138" width="628" height="398" rx="8" fill="#2c1e14" stroke="#5e442c" strokeWidth="4" />
            <rect x="336" y="152" width="292" height="370" fill="#e2d5b7" />
            <rect x="636" y="152" width="292" height="370" fill="#d9c9a6" />
            <text x="364" y="210" fill="#3a2819" fontFamily="serif" fontSize="18" fontStyle="italic">
              24 ноября 1859 года
            </text>
            <text x="364" y="256" fill="#3b2919" fontFamily="serif" fontSize="16">
              Расчёты сошлись!
            </text>
            <text x="364" y="294" fill="#3b2919" fontFamily="serif" fontSize="16" fontWeight="700">
              Сегодня я наконец-то смогу завершить—
            </text>
            {showSmudge && (
              <text x="664" y="346" fill="#2d1c12" fontFamily="serif" fontSize="16" fontStyle="italic">
                Это того не стоит.. Чертежи я спрятал…
              </text>
            )}
          </g>
        )}

        {/* Оверлей разлитых чернил (Сцены 8.1, 8.2, 10) */}
        {showSpill && (
          <g opacity="0.9">
            <path
              d="M936 442 C868 418 796 362 722 336 C654 312 608 320 558 308 C524 300 546 274 602 276 C684 278 764 294 844 272 C906 254 962 216 1018 198 C1004 248 972 340 936 442 Z"
              fill="#1b110d"
            />
            <ellipse cx="648" cy="312" rx="64" ry="26" fill="#261710" />
            <circle cx="984" cy="236" r="18" fill="#1e120d" />
          </g>
        )}

        {/* Оверлей размазанной жирной чернильной черты с потёками поверх строки (после Интерактива #5А) */}
        {showSmudge && (
          <g>
            {/* Вертикальные акварельные потёки, уходящие вниз от перечёркнутой строки */}
            <path
              d="M402 292 C416 322 422 362 406 392 C398 408 386 408 384 396 C382 372 372 346 382 308 Z"
              fill="#3d2c20"
              opacity="0.7"
            />
            <path
              d="M524 294 C544 316 554 352 540 384 C534 398 524 412 522 430 C518 432 515 426 514 406 C504 394 494 378 504 352 C512 332 514 312 524 294 Z"
              fill="#38281d"
              opacity="0.68"
            />
            {/* Жирный яростный мазок поперёк строки */}
            <path
              d="M348 282 C432 274 528 278 622 288 C632 294 624 308 594 310 C510 314 422 318 350 306 Z"
              fill="#1c120d"
              opacity="0.94"
            />
            <path d="M356 290 C444 285 538 286 614 294" stroke="#0d0806" strokeWidth="2.8" fill="none" opacity="0.78" />
            <circle cx="566" cy="368" r="6" fill="#2a1c14" opacity="0.76" />
            <circle cx="468" cy="378" r="4" fill="#2d1e15" opacity="0.7" />
          </g>
        )}

        <rect width="1280" height="720" fill="url(#wb-lamp)" />
      </svg>
    </div>
  );
}

/**
 * Рендерит Катсцену 7: крупный план на испачканные в чернилах лапы Лин Сюаня,
 * держащие выхваченный из-под чернил телеграфный бланк со штампом 22 ноября.
 * @returns JSX-разметка Катсцены 7.
 */
function CutsceneSevenTelegram() {
  return (
    <div className="act-stage-backdrop" aria-label="Катсцена 7: испачканные в чернилах лапы держат телеграмму от 22 ноября">
      <svg className="act-stage-backdrop__svg" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="1280" height="720" fill="#17110d" />
        {/* Бланк телеграммы */}
        <g transform="translate(284 74) rotate(-1.5)">
          <rect x="0" y="0" width="712" height="446" rx="4" fill="#e5d7b8" stroke="#6c5840" strokeWidth="4" />
          <line x1="36" y1="92" x2="676" y2="92" stroke="#3c2b1d" strokeWidth="2.5" />
          <text x="356" y="64" textAnchor="middle" fill="#231810" fontFamily="serif" fontSize="36" fontWeight="700" letterSpacing="8">
            ТЕЛЕГРАММА
          </text>
          <text x="58" y="138" fill="#3a2a1d" fontFamily="monospace" fontSize="18">
            Кому: г-ну Лин Сюаню · Штамп: 22 ноября 1859
          </text>
          <text x="64" y="210" fill="#2d2016" fontFamily="serif" fontSize="24" fontStyle="italic">
            …малыш сегодня сделал свои первые шаги…
          </text>
          <text x="64" y="264" fill="#2d2016" fontFamily="serif" fontSize="24" fontStyle="italic">
            …тянулся к окну…
          </text>
          <text x="64" y="318" fill="#2d2016" fontFamily="serif" fontSize="24" fontStyle="italic">
            …очень ждём тебя…
          </text>
          {/* Свежие брызги чернил по краям бланка */}
          <path d="M582 0 C618 46 668 58 712 104 L712 0 Z" fill="#1a100c" opacity="0.86" />
          <circle cx="566" cy="48" r="10" fill="#1f130e" opacity="0.82" />
          <circle cx="628" cy="128" r="7" fill="#1f130e" opacity="0.78" />
          <path d="M0 374 C44 388 78 416 112 446 L0 446 Z" fill="#1d120d" opacity="0.84" />
        </g>
        {/* Чернильные лапы по бокам */}
        <path d="M126 720 C172 544 234 452 316 418 C354 404 374 446 346 486 C296 558 262 632 232 720 Z" fill="#1c1b20" />
        <path d="M1154 720 C1108 544 1046 452 964 418 C926 404 906 446 934 486 C984 558 1018 632 1048 720 Z" fill="#1c1b20" />
      </svg>
    </div>
  );
}

/**
 * Рендерит Катсцену 8: Лин Сюань у распахнутого окна мансарды перед рассветом —
 * глубокое синее предрассветное небо с бледной полосой на горизонте и тёплый отсвет свечи за спиной.
 * @returns JSX-разметка Катсцены 8.
 */
function CutsceneEightDawnWindow() {
  return (
    <div className="act-stage-backdrop" aria-label="Катсцена 8: Лин Сюань у распахнутого окна перед рассветом">
      <svg className="act-stage-backdrop__svg" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="c8-sky" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0a162b" />
            <stop offset="58%" stopColor="#1b3557" />
            <stop offset="86%" stopColor="#4c7498" />
            <stop offset="100%" stopColor="#b8cde0" />
          </linearGradient>
          <radialGradient id="c8-candle-back" cx="12%" cy="74%" r="48%">
            <stop offset="0%" stopColor="#f5a742" stopOpacity="0.44" />
            <stop offset="54%" stopColor="#a65f1f" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1280" height="720" fill="#161210" />
        {/* Проём распахнутого слухового окна */}
        <rect x="82" y="42" width="668" height="494" fill="url(#c8-sky)" stroke="#2c2119" strokeWidth="16" />
        {/* Редкие угасающие звёзды */}
        <g fill="#eef6ff" opacity="0.72">
          <circle cx="164" cy="118" r="2" />
          <circle cx="294" cy="96" r="1.5" />
          <circle cx="446" cy="134" r="1.8" />
          <circle cx="612" cy="108" r="1.6" />
          <circle cx="534" cy="186" r="1.3" />
        </g>
        {/* Далёкие силуэты крыш на горизонте */}
        <path d="M82 472 L182 430 L276 462 L396 414 L514 456 L628 422 L750 472 L750 536 L82 536 Z" fill="#111d2c" />
        {/* Силуэт Лин Сюаня, опёршегося предплечьями на подоконник */}
        <g>
          <ellipse cx="384" cy="306" rx="56" ry="62" fill="#151b24" />
          <polygon points="342,262 328,214 368,248" fill="#151b24" />
          <polygon points="424,262 438,214 398,248" fill="#151b24" />
          <path d="M286 520 C296 402 332 362 384 362 C436 362 472 402 484 520 Z" fill="#181f29" />
          {/* Холодный рассветный блик на профиле и сложенных лапах */}
          <path d="M340 282 C348 258 386 248 418 268" fill="none" stroke="#a6cbe6" strokeWidth="3" opacity="0.52" />
          <rect x="256" y="492" width="268" height="36" rx="16" fill="#1d242e" stroke="#6f93b0" strokeOpacity="0.34" strokeWidth="2" />
        </g>
        {/* Подоконник */}
        <rect x="52" y="528" width="728" height="32" fill="#32241a" stroke="#533d2c" strokeWidth="3" />
        {/* Тёплый янтарный контровой отсвет догорающей свечи из глубины комнаты */}
        <rect width="1280" height="720" fill="url(#c8-candle-back)" />
      </svg>
    </div>
  );
}

/**
 * Единый рендер всех фоновых декораций и катсцен Акта III.
 * @param props Тип фона и опциональный прогресс удержания для Сцены 3.
 * @returns JSX-разметка фонового слоя Акта III.
 */
export function ActThreeBackdrop({ kind, holdReadProgress = 0 }: ActThreeBackdropProps) {
  switch (kind) {
    case 'studio-morning':
      return <ActTwoPhotoStudioBackdrop lighting="morning" />;
    case 'studio-evening':
      return <ActTwoPhotoStudioBackdrop lighting="evening" />;
    case 'cutscene-6':
      return <CutsceneSixCameraPov />;
    case 'diary-hold':
      return <DiaryHoldBackdrop holdReadProgress={holdReadProgress} />;
    case 'attic-closed':
      return <AtticWorkshopBackdrop windowOpen={false} />;
    case 'attic-open':
      return <AtticWorkshopBackdrop windowOpen />;
    case 'workbench-cluttered':
      return <WorkbenchTopBackdrop variant="cluttered" />;
    case 'workbench-clean':
      return <WorkbenchTopBackdrop variant="clean" />;
    case 'workbench-diary':
      return <WorkbenchTopBackdrop variant="diary" />;
    case 'workbench-spilled':
      return <WorkbenchTopBackdrop variant="spilled" />;
    case 'workbench-smudged':
      return <WorkbenchTopBackdrop variant="smudged" />;
    case 'cutscene-7':
      return <CutsceneSevenTelegram />;
    case 'cutscene-8':
      return <CutsceneEightDawnWindow />;
  }
}
