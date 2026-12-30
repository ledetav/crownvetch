/**
 * Единая точка реэкспорта всех интерактивных мини-игр Акта III:
 * - #3А (Сцена 5.3): круглый латунный нониус (`ActThreeVernierDial`);
 * - #3Б (Сцена 5.4): деревянно-латунная коробочка с линзами 3×3 (`ActThreePrismBox`);
 * - #3В (Сцена 5.5): латунный прижимной винт (`ActThreeScrewDial`);
 * - #4А / #4Б (Сцены 6 и 8.1): латунно-стеклянный QTE-медальон (`ActThreeQteGauge`);
 * - #5А (Сцена 10): «Чернильная черта» прямо по раскрытому дневнику (`ActThreeInkSmudgeOverlay`).
 */
export { ActThreeVernierMinigame } from './ActThreeVernierDial';
export { ActThreePrismPuzzleMinigame } from './ActThreePrismBox';
export { ActThreeScrewMinigame } from './ActThreeScrewDial';
export { ActThreeQteOverlay } from './ActThreeQteGauge';
export { ActThreeInkSmudgeMinigame } from './ActThreeInkSmudgeOverlay';
