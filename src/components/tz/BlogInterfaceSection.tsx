/**
 * Секция «Интерфейс» внутри отдельной страницы «О блоге» (/tz/blog/interface).
 * Собирает в одном месте сквозные требования к UI-элементам (включая ТЗ на часы),
 * оформлению новеллы и технические правила для кодера (управление, PNG-оверлеи, процедурные слои).
 * Поддерживает синхронизацию активной внутренней вкладки с якорем URL (#watch | #novel-ui | #code).
 */
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getTzBlogInterfaceDataset } from '../../services/projectDataStore';
import type { BlogInterfaceTab, BlogInterfaceTabId } from '../../types/project';
import { BlogInterfaceTable } from './BlogInterfaceTable';
import { BlogSectionHeader } from './BlogSectionHeader';

/**
 * Определяет активную внутреннюю вкладку раздела «Интерфейс» по хэшу адресной строки.
 * @param hash Текущий хэш URL (например, #watch, #novel-ui, #code).
 * @param tabs Доступные вкладки из tzBlogInterface.json.
 * @returns Идентификатор активной вкладки.
 */
function resolveInterfaceTabFromHash(
  hash: string,
  tabs: BlogInterfaceTab[],
): BlogInterfaceTabId {
  const matched = tabs.find((tab) => tab.anchor === hash);
  return matched?.id ?? tabs[0]?.id ?? 'watch';
}

/**
 * Отрисовывает страницу «О блоге → Интерфейс» с общей сводкой готовности,
 * переключателем внутренних вкладок («Часы», «Оформление новеллы», «Для кодера»)
 * и структурированными карточками технических требований.
 * @returns JSX-разметка раздела /tz/blog/interface.
 */
export function BlogInterfaceSection() {
  const { hash } = useLocation();
  const navigate = useNavigate();
  const interfaceData = getTzBlogInterfaceDataset();
  const [activeTabId, setActiveTabId] = useState<BlogInterfaceTabId>(() =>
    resolveInterfaceTabFromHash(hash, interfaceData.tabs),
  );

  // Синхронизируем активную вкладку при переходах по ссылкам из таблицы готовности, сайдбара и памятки
  useEffect(() => {
    if (!hash) {
      return;
    }
    setActiveTabId(resolveInterfaceTabFromHash(hash, interfaceData.tabs));
  }, [hash, interfaceData.tabs]);

  const activeTab =
    interfaceData.tabs.find((tab) => tab.id === activeTabId) ?? interfaceData.tabs[0];

  if (!activeTab) {
    return null;
  }

  /** Переключает внутреннюю вкладку и синхронизирует якорь URL */
  const handleSelectTab = (tab: BlogInterfaceTab) => {
    setActiveTabId(tab.id);
    navigate(tab.anchor, { replace: true });
  };

  return (
    <section
      data-section="blog-interface"
      className="viewfinder-slide viewfinder-slide--active"
      aria-label="О блоге: Интерфейс и код"
    >
      <div className="blog-overview-frame">
        <BlogSectionHeader
          primaryWord={interfaceData.primaryWord}
          secondaryWord={interfaceData.secondaryWord}
        >
          {/* Внутреннее меню раздела «Интерфейс»: Часы, Оформление новеллы, Для кодера */}
          <div
            className="blog-microtabs blog-acts-nav"
            role="tablist"
            aria-label="Подразделы требований к интерфейсу и коду"
          >
            {interfaceData.tabs.map((tab) => {
              const isActive = tab.id === activeTab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`interface-panel-${tab.id}`}
                  className={`blog-microtabs__item ${
                    isActive ? 'blog-microtabs__item--active' : ''
                  }`}
                  onClick={() => handleSelectTab(tab)}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </BlogSectionHeader>

        {/* Рабочая панель выбранного подраздела интерфейса и кода */}
        <section
          id={`interface-panel-${activeTab.id}`}
          role="tabpanel"
          className="blog-readiness-panel blog-interface-panel"
          aria-labelledby="blog-interface-heading"
        >
          <div className="blog-readiness-head">
            <div className="blog-panel-head">
              <h2 id="blog-interface-heading" className="dossier-bio__heading">
                {activeTab.heading}
              </h2>
              <p className="blog-panel-lead">{activeTab.lead}</p>
            </div>

            <Link to="/tz/blog/readiness" className="blog-tz-link">
              <span>Таблица готовности</span>
              <span aria-hidden="true">↗</span>
            </Link>
          </div>

          {activeTab.comingSoon ? (
            <div className="blog-coming-soon-plate" role="status" aria-live="polite">
              <span className="blog-coming-soon-plate__eyebrow">{activeTab.label}</span>
              <span className="blog-coming-soon-plate__title">СКОРО</span>
              {activeTab.summary && (
                <p className="blog-coming-soon-plate__note">{activeTab.summary}</p>
              )}
              {activeTab.relatedLink && (
                <Link to={activeTab.relatedLink.target} className="blog-tz-link">
                  <span>{activeTab.relatedLink.label}</span>
                  <span aria-hidden="true">↗</span>
                </Link>
              )}
            </div>
          ) : (
            <div className="blog-interface-blocks">
              {activeTab.blocks?.map((block) => (
                <article
                  key={block.id}
                  className="blog-guide-card blog-interface-block"
                  aria-labelledby={`interface-block-${block.id}`}
                >
                  <h3 id={`interface-block-${block.id}`} className="blog-guide-card__title">
                    {block.title}
                  </h3>

                  {block.points && block.points.length > 0 && (
                    <ul className="blog-guide-list">
                      {block.points.map((point, index) => (
                        <li
                          key={`${block.id}-point-${index}`}
                          className="blog-guide-list__item"
                        >
                          {point}
                        </li>
                      ))}
                    </ul>
                  )}

                  {block.orderedPoints && block.orderedPoints.length > 0 && (
                    <ol className="blog-interface-ordered-list">
                      {block.orderedPoints.map((item, index) => (
                        <li
                          key={`${block.id}-step-${index}`}
                          className="blog-interface-ordered-list__item"
                        >
                          <span className="blog-interface-ordered-list__num" aria-hidden="true">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ol>
                  )}

                  {block.table && <BlogInterfaceTable table={block.table} />}

                  {block.note && <p className="blog-guide-note">{block.note}</p>}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </section>
  );
}
