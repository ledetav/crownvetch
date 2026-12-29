/**
 * Реактивный хук определения сенсорного ввода (телефон/планшет) для адаптации подсказок управления.
 * Позволяет автоматически подменять клавиатурную клавишу [E] на компактную метку [HOLD] на мобильных устройствах.
 */
import { useEffect, useState } from 'react';

/**
 * Вычисляет, является ли основной способ ввода сенсорным (грубый указатель без точного наведения).
 * @returns true для смартфонов и планшетов, false для десктопа с мышью/клавиатурой.
 */
function detectTouchPrimary(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  const coarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const noHover = window.matchMedia?.('(hover: none)').matches ?? false;
  if (coarsePointer || noHover) {
    return true;
  }
  const hasFinePointer = window.matchMedia?.('(pointer: fine)').matches ?? false;
  if (!hasFinePointer && typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0) {
    return true;
  }
  return false;
}

/**
 * Возвращает флаг сенсорного устройства и динамически реагирует на смену режима ввода
 * (например, при подключении мыши, изменении эмуляции устройства или первом касании).
 * @returns true, если интерфейсу стоит показывать сенсорную кнопку HOLD вместо клавиши E.
 */
export function useIsTouchInput(): boolean {
  const [isTouch, setIsTouch] = useState<boolean>(() => detectTouchPrimary());

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return undefined;
    }

    const coarseQuery = window.matchMedia('(pointer: coarse)');
    const hoverQuery = window.matchMedia('(hover: none)');

    const syncInputMode = () => {
      setIsTouch(detectTouchPrimary());
    };

    const handleTouchStart = () => {
      setIsTouch(true);
    };

    coarseQuery.addEventListener?.('change', syncInputMode);
    hoverQuery.addEventListener?.('change', syncInputMode);
    window.addEventListener('touchstart', handleTouchStart, { passive: true, once: true });

    return () => {
      coarseQuery.removeEventListener?.('change', syncInputMode);
      hoverQuery.removeEventListener?.('change', syncInputMode);
      window.removeEventListener('touchstart', handleTouchStart);
    };
  }, []);

  return isTouch;
}
