/**
 * Хук потокового (стримингового) появления текста для игровой сцены.
 * Постепенно раскрывает символы через requestAnimationFrame и позволяет
 * мгновенно показать весь текст целиком при нажатии Пробела / E или клике по экрану.
 * Также предоставляет чистую утилиту разбиения абзацев на видимую и скрытую части,
 * чтобы во время печати текст не дёргался и не перепрыгивал по строкам.
 */
import { useCallback, useEffect, useRef, useState } from 'react';

/** Пара видимой и ещё скрытой частей одного абзаца при потоковом появлении */
export interface StreamedParagraphSlice {
  /** Уже появившаяся часть абзаца */
  visible: string;
  /** Ещё не раскрытая часть абзаца (рендерится с visibility: hidden для стабильной вёрстки) */
  hidden: string;
}

/** Возвращаемое состояние хука потокового вывода текста */
export interface TypewriterTextState {
  /** Количество уже раскрытых символов среди всех абзацев */
  visibleCount: number;
  /** Идёт ли сейчас анимация появления текста */
  isTyping: boolean;
  /** Мгновенно раскрывает весь текст целиком */
  revealAll: () => void;
}

/** Скорость потокового появления текста по умолчанию (символов в секунду) */
const DEFAULT_CHARS_PER_SECOND = 58;

/**
 * Разделяет текст шага на непустые абзацы по двойному переносу строки.
 * @param text Исходный текст сцены.
 * @returns Массив отдельных абзацев.
 */
export function splitTextParagraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);
}

/**
 * Распределяет счётчик раскрытых символов по массиву абзацев.
 * Нераскрытый хвост возвращается отдельно, чтобы абзац заранее занимал финальную высоту и ширину.
 * @param paragraphs Массив абзацев текущего шага.
 * @param visibleCount Общее число уже раскрытых символов.
 * @returns Массив пар { visible, hidden } для каждого абзаца.
 */
export function sliceParagraphsByCount(
  paragraphs: string[],
  visibleCount: number,
): StreamedParagraphSlice[] {
  let remaining = Math.max(0, visibleCount);
  return paragraphs.map((paragraph) => {
    if (remaining <= 0) {
      return { visible: '', hidden: paragraph };
    }
    if (remaining >= paragraph.length) {
      remaining -= paragraph.length;
      return { visible: paragraph, hidden: '' };
    }
    const visible = paragraph.slice(0, remaining);
    const hidden = paragraph.slice(remaining);
    remaining = 0;
    return { visible, hidden };
  });
}

/**
 * Проверяет предпочтение пользователя на уменьшение анимаций в системе.
 * @returns True, если включён режим prefers-reduced-motion: reduce.
 */
function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Управляет потоковым появлением текста с поддержкой паузы/возобновления
 * (например, при скрытии интерфейса или открытии модального окна) и мгновенного полного раскрытия.
 * @param paragraphs Массив абзацев, которые нужно раскрыть посимвольно.
 * @param charsPerSecond Скорость печати в символах в секунду.
 * @param paused Признак приостановки анимации: замораживает прогресс на текущем символе и продолжает с него после снятия паузы.
 * @returns Число видимых символов, признак активной печати и функцию мгновенного показа.
 */
export function useTypewriterText(
  paragraphs: string[],
  charsPerSecond = DEFAULT_CHARS_PER_SECOND,
  paused = false,
): TypewriterTextState {
  const totalChars = paragraphs.reduce((sum, p) => sum + p.length, 0);
  const textKey = paragraphs.join('\n\n');
  const rafRef = useRef<number | null>(null);
  // Хранит точное число уже раскрытых символов для текущего шага, чтобы корректно ставить на паузу и продолжать без сброса
  const progressRef = useRef<{ key: string; count: number }>({
    key: textKey,
    count: prefersReducedMotion() ? totalChars : 0,
  });

  const [state, setState] = useState<{ key: string; count: number }>(() => ({
    key: textKey,
    count: prefersReducedMotion() ? totalChars : 0,
  }));

  // Если текст сменился на новый шаг, синхронно считаем текущее количество символов равным 0 (или сразу полным при reduced-motion)
  const effectiveCount =
    state.key === textKey ? state.count : prefersReducedMotion() ? totalChars : 0;

  useEffect(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    // При переходе на новый текст сбрасываем внутренний счётчик прогресса
    if (progressRef.current.key !== textKey) {
      progressRef.current = {
        key: textKey,
        count: prefersReducedMotion() ? totalChars : 0,
      };
    }

    if (totalChars === 0 || prefersReducedMotion()) {
      progressRef.current = { key: textKey, count: totalChars };
      setState({ key: textKey, count: totalChars });
      return undefined;
    }

    const baseCount = Math.min(totalChars, progressRef.current.count);

    // Если анимация на паузе (скрыт интерфейс или открыто меню) — замораживаем текущий прогресс
    if (paused) {
      setState((prev) =>
        prev.key === textKey && prev.count === baseCount
          ? prev
          : { key: textKey, count: baseCount },
      );
      return undefined;
    }

    // Если текст уже был полностью раскрыт до паузы — не запускаем анимацию заново
    if (baseCount >= totalChars) {
      setState((prev) =>
        prev.key === textKey && prev.count === totalChars
          ? prev
          : { key: textKey, count: totalChars },
      );
      return undefined;
    }

    let startTimestamp: number | null = null;
    setState((prev) =>
      prev.key === textKey && prev.count === baseCount
        ? prev
        : { key: textKey, count: baseCount },
    );

    const tick = (timestamp: number) => {
      if (startTimestamp === null) {
        startTimestamp = timestamp;
      }
      const elapsedSeconds = (timestamp - startTimestamp) / 1000;
      // Продолжаем ровно с символа baseCount, на котором анимация была приостановлена
      const nextCount = Math.min(totalChars, baseCount + Math.floor(elapsedSeconds * charsPerSecond));
      progressRef.current = { key: textKey, count: nextCount };

      setState((prev) =>
        prev.key === textKey && prev.count === nextCount
          ? prev
          : { key: textKey, count: nextCount },
      );

      if (nextCount < totalChars) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [textKey, totalChars, charsPerSecond, paused]);

  /** Немедленно останавливает анимацию и раскрывает весь текст текущего шага целиком */
  const revealAll = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    progressRef.current = { key: textKey, count: totalChars };
    setState({ key: textKey, count: totalChars });
  }, [textKey, totalChars]);

  return {
    visibleCount: effectiveCount,
    isTyping: effectiveCount < totalChars,
    revealAll,
  };
}
