/**
 * Автономная страница предпросмотра сборной анимированной шапки блога по маршруту /header.
 * Размещает 16:9 холст BlogAnimatedHeader в фирменной тёмной оболочке без лишнего шума,
 * позволяя тестировать вихрь полароидов, глитч-часы и процедурную анимацию трёх спрайтов.
 */
import { useEffect } from 'react';
import { BlogAnimatedHeader } from '../components/header/BlogAnimatedHeader';

/**
 * Рендерит страницу-стенд сборной анимированной шапки блога.
 * @returns JSX-разметка маршрута /header.
 */
export function HeaderPreviewPage() {
  useEffect(() => {
    document.title = 'Шапка — ВЯЗЕЛЬ // ЛИН ВЭЙ';
  }, []);

  return (
    <section className="blog-header-page" aria-label="Предпросмотр сборной шапки блога">
      <div className="blog-header-page__frame">
        <BlogAnimatedHeader />
      </div>
    </section>
  );
}
