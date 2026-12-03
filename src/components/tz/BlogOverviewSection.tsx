/**
 * Секция «Дорожная карта» внутри отдельной страницы «ТЗ блога» (/tz/blog/overview).
 * Отображает единую шапку с заголовком со световыми прострелами, переключателем двух
 * внутренних вкладок («Дорожная карта» и «Памятка художнику») слева и основной плашкой
 * прогресса справа (только на вкладке «Дорожная карта»), а ниже — содержимое активной вкладки.
 * При открытии устаревшей ссылки /tz/blog/overview#readiness выполняет мягкий редирект
 * на самостоятельную страницу /tz/blog/readiness.
 */
import { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { getTzBlogOverviewDataset } from '../../services/projectDataStore';
import type { BlogOverviewMicroTab } from '../../types/project';
import { BlogAnnotationBlock } from './BlogAnnotationBlock';
import { BlogOverviewSubnav } from './BlogOverviewSubnav';
import { BlogSectionHeader } from './BlogSectionHeader';
import { BlogTzMap } from './BlogTzMap';
import { BlogWorkGuidePanel } from './BlogWorkGuidePanel';

type OverviewTabId = BlogOverviewMicroTab['id'];

/**
 * Определяет активную внутреннюю вкладку по хэшу адресной строки (#annotation | #guide).
 * @param hash Текущий хэш URL.
 * @returns Идентификатор активной вкладки.
 */
function resolveOverviewTabFromHash(hash: string): OverviewTabId {
  if (hash === '#guide') {
    return 'guide';
  }
  return 'annotation';
}

/**
 * Отрисовывает содержимое вкладки «Дорожная карта» с шапкой, основной плашкой прогресса,
 * аннотацией, навигатором по ролям и картой разделов, а также вкладку «Памятка художнику».
 * @returns JSX-разметка страницы /tz/blog/overview или редирект при якоре #readiness.
 */
export function BlogOverviewSection() {
  const { hash } = useLocation();
  const navigate = useNavigate();
  const overviewData = getTzBlogOverviewDataset();
  const [activeTab, setActiveTab] = useState<OverviewTabId>(() =>
    resolveOverviewTabFromHash(hash),
  );

  useEffect(() => {
    setActiveTab(resolveOverviewTabFromHash(hash));
  }, [hash]);

  /** Переключает внутреннюю вкладку и синхронизирует хэш URL для бокового меню и хлебных крошек */
  const handleSelectTab = (tabId: OverviewTabId) => {
    setActiveTab(tabId);
    navigate(`#${tabId}`, { replace: true });
  };

  // Сохраняем совместимость со старыми внешними ссылками /tz/blog/overview#readiness
  if (hash === '#readiness') {
    return <Navigate to="/tz/blog/readiness" replace />;
  }

  return (
    <section
      data-section="blog-overview"
      className="viewfinder-slide viewfinder-slide--active"
      aria-label="ТЗ блога: Дорожная карта"
    >
      <div className="blog-overview-frame">
        <BlogSectionHeader
          primaryWord={overviewData.primaryWord}
          secondaryWord={overviewData.secondaryWord}
          showFullSummary={activeTab === 'annotation'}
        >
          <BlogOverviewSubnav
            tabs={overviewData.microTabs}
            activeId={activeTab}
            onSelect={handleSelectTab}
          />
        </BlogSectionHeader>

        {activeTab === 'annotation' && (
          <>
            <BlogAnnotationBlock body={overviewData.annotationBody} />
            <BlogTzMap />
          </>
        )}

        {activeTab === 'guide' && <BlogWorkGuidePanel guide={overviewData.workGuide} />}
      </div>
    </section>
  );
}
