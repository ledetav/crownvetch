/**
 * Блок «Аннотация» на странице «ТЗ блога → Обзор и карта ТЗ» (/tz/blog/overview).
 * Отрисовывает заголовок «Аннотация» в едином стиле секций страницы и дословный текст
 * аннотации в строгом оформлении тёмной фотолаборатории.
 */

/** Входные свойства текстового блока аннотации */
interface BlogAnnotationBlockProps {
  /** Дословный текст аннотации с разбивкой абзацев через пустую строку */
  body: string;
}

/**
 * Рендерит секцию аннотации с заголовком «Аннотация» и абзацами текста.
 * @param props Исходный текст аннотации блога.
 * @returns JSX-разметка блока «Аннотация».
 */
export function BlogAnnotationBlock({ body }: BlogAnnotationBlockProps) {
  const paragraphs = body
    .split('\n\n')
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <section
      id="annotation"
      role="tabpanel"
      className="blog-tz-map__block"
      aria-labelledby="blog-annotation-heading"
    >
      <div className="blog-tz-map__head">
        <h2 id="blog-annotation-heading" className="dossier-bio__heading">
          Аннотация
        </h2>
      </div>

      <div className="blog-annotation-panel">
        <div className="blog-annotation-body">
          {paragraphs.map((paragraph, index) => (
            <p key={index} className="blog-annotation-paragraph">
              {paragraph}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
