/**
 * Хук пропорционального масштабирования каноничной 16:9 игровой сцены (1280×720).
 * Повторяет подход страницы «О персонаже» (/tz/character):
 * - на вертикальных (портретных) телефонах и планшетах (width <= height при width <= 1180px)
 *   блокирует экран заглушкой с предложением повернуть устройство горизонтально;
 * - на любых горизонтальных экранах (телефоны в ландшафте, планшеты, ноутбуки и мониторы)
 *   равномерно масштабирует внутренний 16:9 холст 1280×720 целиком, чтобы фоны,
 *   PNG-оверлеи, спрайты, хотспоты и SVG-часы всегда совпадали с точностью до пикселя.
 */
import { useEffect, useState } from 'react';

/** Каноничная ширина 16:9 сцены игры в виртуальных пикселях */
export const GAME_STAGE_BASE_WIDTH = 1280;
/** Каноничная высота 16:9 сцены игры в виртуальных пикселях */
export const GAME_STAGE_BASE_HEIGHT = 720;

/** Максимальная ширина экрана, при которой вертикальная ориентация блокируется заглушкой */
const PORTRAIT_GUARD_MAX_WIDTH = 1180;
/** Порог компактных горизонтальных экранов (телефоны), на которых отключаются внешние поля */
const COMPACT_LANDSCAPE_MAX_HEIGHT = 540;
/** Внешний защитный отступ по периметру сцены на десктопе и больших планшетах */
const DESKTOP_STAGE_PADDING_PX = 20;

/** Расчётные параметры ориентации и масштаба 16:9 сцены */
export interface GameStageScaleState {
  /** True, если мобильное устройство или планшет находится в вертикальной ориентации */
  isPortraitBlocked: boolean;
  /** Коэффициент равномерного масштабирования каноничного холста 1280×720 */
  scale: number;
  /** Фактическая ширина вписанной рамки на экране (в px) */
  renderedWidth: number;
  /** Фактическая высота вписанной рамки на экране (в px) */
  renderedHeight: number;
}

/**
 * Вычисляет масштаб и признак блокировки портретной ориентации по текущему вьюпорту.
 * @returns Параметры масштаба и итоговые габариты вписанной 16:9 сцены.
 */
function computeGameStageScale(): GameStageScaleState {
  if (typeof window === 'undefined') {
    return {
      isPortraitBlocked: false,
      scale: 1,
      renderedWidth: GAME_STAGE_BASE_WIDTH,
      renderedHeight: GAME_STAGE_BASE_HEIGHT,
    };
  }

  const vw = Math.max(window.innerWidth, 1);
  const vh = Math.max(window.innerHeight, 1);

  // На телефонах и планшетах игра доступна строго в горизонтальной ориентации
  const isPortraitBlocked = vw <= vh && vw <= PORTRAIT_GUARD_MAX_WIDTH;
  if (isPortraitBlocked) {
    return {
      isPortraitBlocked: true,
      scale: 1,
      renderedWidth: GAME_STAGE_BASE_WIDTH,
      renderedHeight: GAME_STAGE_BASE_HEIGHT,
    };
  }

  // На альбомных телефонах используем максимум полезной площади экрана без лишних полей
  const padding = vh <= COMPACT_LANDSCAPE_MAX_HEIGHT ? 4 : DESKTOP_STAGE_PADDING_PX;
  const availWidth = Math.max(vw - padding * 2, 1);
  const availHeight = Math.max(vh - padding * 2, 1);

  const rawScale = Math.min(
    availWidth / GAME_STAGE_BASE_WIDTH,
    availHeight / GAME_STAGE_BASE_HEIGHT,
  );
  // Ограничиваем верхний предел масштаба, чтобы на ультрабольших 4K-мониторах UI не становился гигантским
  const scale = Math.min(rawScale, 1.35);

  return {
    isPortraitBlocked: false,
    scale,
    renderedWidth: Math.round(GAME_STAGE_BASE_WIDTH * scale),
    renderedHeight: Math.round(GAME_STAGE_BASE_HEIGHT * scale),
  };
}

/**
 * Подписывается на изменения размеров и ориентации экрана для 16:9 игровой сцены.
 * @returns Актуальное состояние блокировки портрета и коэффициента масштабирования.
 */
export function useGameStageScale(): GameStageScaleState {
  const [state, setState] = useState<GameStageScaleState>(() => computeGameStageScale());

  useEffect(() => {
    const handleUpdate = () => {
      setState(computeGameStageScale());
    };

    handleUpdate();
    window.addEventListener('resize', handleUpdate);
    window.addEventListener('orientationchange', handleUpdate);
    window.visualViewport?.addEventListener('resize', handleUpdate);

    return () => {
      window.removeEventListener('resize', handleUpdate);
      window.removeEventListener('orientationchange', handleUpdate);
      window.visualViewport?.removeEventListener('resize', handleUpdate);
    };
  }, []);

  return state;
}
