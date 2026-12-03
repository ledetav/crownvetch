/**
 * Секция «Таблица готовности» внутри отдельной страницы «О блоге» (/tz/blog/readiness).
 * Отображает единую шапку с заголовком «ТАБЛИЦА ГОТОВНОСТИ» и общей сводкой
 * до дня рождения справа, а ниже — интерактивную таблицу готовности работ
 * по разделам с фильтрацией по тегам и правой панелью дедлайнов и прогресса.
 */
import { getTzBlogReadinessDataset } from '../../services/projectDataStore';
import { BlogReadinessTable } from './BlogReadinessTable';
import { BlogSectionHeader } from './BlogSectionHeader';

/**
 * Отрисовывает самостоятельную страницу «О блоге → Таблица готовности».
 * @returns JSX-разметка раздела /tz/blog/readiness.
 */
export function BlogReadinessSection() {
  const readinessData = getTzBlogReadinessDataset();

  return (
    <section
      data-section="blog-readiness"
      className="viewfinder-slide viewfinder-slide--active"
      aria-label="О блоге: Таблица готовности"
    >
      <div className="blog-overview-frame">
        <BlogSectionHeader
          primaryWord={readinessData.primaryWord}
          secondaryWord={readinessData.secondaryWord}
          showFullSummary
        />

        <BlogReadinessTable
          heading={readinessData.readinessHeading}
          note={readinessData.readinessNote}
          sections={readinessData.readinessSections}
        />
      </div>
    </section>
  );
}
