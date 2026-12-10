/**
 * Секция «Таблица готовности» внутри отдельной страницы «ТЗ блога» (/tz/blog/readiness).
 * Отображает единую шапку с заголовком «ТАБЛИЦА ГОТОВНОСТИ», а ниже — интерактивную
 * таблицу готовности работ по разделам с фильтрацией по тегам, исполнителям и поиску,
 * а также карточки дедлайна и прогресса выбранного раздела.
 */
import { getTzBlogReadinessDataset } from '../../services/projectDataStore';
import { BlogReadinessTable } from './BlogReadinessTable';
import { BlogSectionHeader } from './BlogSectionHeader';

/**
 * Отрисовывает самостоятельную страницу «ТЗ блога → Таблица готовности».
 * @returns JSX-разметка раздела /tz/blog/readiness.
 */
export function BlogReadinessSection() {
  const readinessData = getTzBlogReadinessDataset();

  return (
    <section
      data-section="blog-readiness"
      className="viewfinder-slide viewfinder-slide--active"
      aria-label="ТЗ блога: Таблица готовности"
    >
      <div className="blog-overview-frame">
        <BlogSectionHeader
          primaryWord={readinessData.primaryWord}
          secondaryWord={readinessData.secondaryWord}
        />

        <BlogReadinessTable
          heading={readinessData.readinessHeading}
          note={readinessData.readinessNote}
          allSectionsDeadlineDate={readinessData.allSectionsDeadlineDate}
          sections={readinessData.readinessSections}
        />
      </div>
    </section>
  );
}
