/**
 * Текстовое описание (пересказ) выбранного акта в разделе «О блоге → Акты».
 * Отрисовывает пронумерованные смысловые части акта в оформлении тёмной фотолаборатории
 * с сохранением авторской разбивки на абзацы и кнопкой копирования текста в буфер обмена.
 */
import { useEffect, useRef, useState } from 'react';
import type { BlogActDescriptionPart } from '../../types/project';
import { formatActDescriptionForClipboard } from '../../utils/blogActClipboard';
import { copyTextToClipboard } from '../../utils/clipboard';

/** Входные свойства компонента текстового описания акта */
interface BlogActDescriptionProps {
  /** Пронумерованные смысловые части текстового описания акта */
  parts: BlogActDescriptionPart[];
  /** Заголовок акта для доступной подписи списка */
  actHeading: string;
}

/**
 * Рендерит текстовое описание акта в виде пронумерованных карточек-эпизодов
 * с панелью быстрого копирования полного текста описания в буфер обмена.
 * @param props Массив пронумерованных частей текста и заголовок акта.
 * @returns JSX-разметка вкладки «Текстовое описание» внутри акта.
 */
export function BlogActDescription({ parts, actHeading }: BlogActDescriptionProps) {
  const [isCopied, setIsCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  // Сбрасываем статус «Скопировано» при смене акта или размонтировании компонента
  useEffect(() => {
    setIsCopied(false);
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, [actHeading, parts]);

  /** Копирует всё текстовое описание акта в буфер обмена с временным подтверждением */
  const handleCopyDescription = async () => {
    const formattedText = formatActDescriptionForClipboard(parts);
    await copyTextToClipboard(formattedText);
    setIsCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setIsCopied(false);
    }, 2000);
  };

  return (
    <div className="blog-act-description-wrap">
      <div className="act-flowchart__toolbar blog-act-description__toolbar">
        <span className="act-flowchart__counter">
          Частей в описании: <strong>{parts.length}</strong>
        </span>

        <div className="act-flowchart__controls">
          <button
            type="button"
            className={`act-flowchart__ctrl-btn act-flowchart__ctrl-btn--copy ${
              isCopied ? 'act-flowchart__ctrl-btn--copied' : ''
            }`}
            onClick={() => void handleCopyDescription()}
            aria-label={`Скопировать текстовое описание: ${actHeading}`}
          >
            {isCopied ? 'Скопировано ✓' : 'Скопировать описание'}
          </button>
        </div>
      </div>

      <ol
        className="blog-act-description"
        aria-label={`Текстовое описание: ${actHeading}`}
      >
        {parts.map((part) => (
          <li key={part.index} className="blog-act-description__item">
            <div className="blog-act-description__index" aria-hidden="true">
              {part.index}.
            </div>
            <div className="blog-act-description__content">
              {part.paragraphs.map((paragraph, paragraphIndex) => (
                <p
                  key={`${part.index}-${paragraphIndex}`}
                  className="blog-act-description__paragraph"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
