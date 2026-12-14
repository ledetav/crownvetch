/**
 * Чистые утилиты разбора встроенного курсива (*фрагмент*) в тексте игровой сцены.
 * Позволяют аккуратно выделять отдельные звукоподражания и акценты внутри
 * обычного повествования (например, «— *кап-кап, кап-кап,* —») без появления
 * служебных звёздочек при стриминговом выводе и в окне истории диалогов (Лог).
 */

/** Отдельный текстовый фрагмент абзаца с признаком курсивного начертания */
export interface InlineTextSegment {
  /** Отображаемый текст фрагмента без служебных маркеров */
  text: string;
  /** Выделять ли фрагмент курсивом */
  italic: boolean;
}

/** Фрагмент абзаца после разбиения счётчиком потоковой печати */
export interface StreamedInlineSegment extends InlineTextSegment {
  /** Раскрыт ли уже этот фрагмент (false — скрытый хвост с visibility: hidden) */
  visible: boolean;
}

/**
 * Разбирает абзац с опциональной разметкой *курсив* на упорядоченный список фрагментов.
 * @param paragraph Исходный текст одного абзаца.
 * @returns Массив текстовых фрагментов с флагом italic.
 */
export function parseInlineItalicSegments(paragraph: string): InlineTextSegment[] {
  const segments: InlineTextSegment[] = [];
  const pattern = /\*([^*]+)\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null = pattern.exec(paragraph);

  while (match !== null) {
    if (match.index > lastIndex) {
      segments.push({
        text: paragraph.slice(lastIndex, match.index),
        italic: false,
      });
    }
    if (match[1]) {
      segments.push({
        text: match[1],
        italic: true,
      });
    }
    lastIndex = match.index + match[0].length;
    match = pattern.exec(paragraph);
  }

  if (lastIndex < paragraph.length) {
    segments.push({
      text: paragraph.slice(lastIndex),
      italic: false,
    });
  }

  return segments.length > 0 ? segments : [{ text: paragraph, italic: false }];
}

/**
 * Возвращает чистый текст абзаца без маркеров встроенного курсива для точного подсчёта символов печати.
 * @param segments Разобранные фрагменты одного абзаца.
 * @returns Объединённая строка отображаемых символов.
 */
export function joinInlineSegmentsText(segments: InlineTextSegment[]): string {
  return segments.map((segment) => segment.text).join('');
}

/**
 * Распределяет счётчик раскрытых символов по массиву разобранных абзацев.
 * Сохраняет границы курсивных вставок и для видимой, и для скрытой части абзаца,
 * чтобы вёрстка строк не прыгала во время посимвольного появления текста.
 * @param parsedParagraphs Массив абзацев, каждый из которых разбит на InlineTextSegment[].
 * @param visibleCount Общее количество уже раскрытых символов.
 * @returns Массив абзацев со списками видимых и скрытых фрагментов.
 */
export function sliceParsedParagraphsByCount(
  parsedParagraphs: InlineTextSegment[][],
  visibleCount: number,
): StreamedInlineSegment[][] {
  let remaining = Math.max(0, visibleCount);

  return parsedParagraphs.map((segments) => {
    const streamed: StreamedInlineSegment[] = [];

    for (const segment of segments) {
      if (remaining <= 0) {
        streamed.push({ text: segment.text, italic: segment.italic, visible: false });
        continue;
      }

      if (remaining >= segment.text.length) {
        remaining -= segment.text.length;
        streamed.push({ text: segment.text, italic: segment.italic, visible: true });
        continue;
      }

      const visiblePart = segment.text.slice(0, remaining);
      const hiddenPart = segment.text.slice(remaining);
      remaining = 0;

      if (visiblePart) {
        streamed.push({ text: visiblePart, italic: segment.italic, visible: true });
      }
      if (hiddenPart) {
        streamed.push({ text: hiddenPart, italic: segment.italic, visible: false });
      }
    }

    return streamed;
  });
}
