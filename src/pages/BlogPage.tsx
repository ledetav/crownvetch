/**
 * Отдельная страница рабочего пространства «ТЗ блога» (/tz/blog/*).
 * Использует единую оболочку видоискателя 35-мм киноплёнки с переработанной
 * интуитивной навигацией:
 * - компактная однострочная верхняя панель (кнопка мобильного меню, подписанный
 *   переход обратно к «О персонаже» / «О владельце», сквозной поиск Ctrl+K
 *   и живой индикатор прогресса);
 * - постоянное левое боковое оглавление (Sidebar) на десктопе и выдвижной drawer
 *   на мобильных устройствах с логической группировкой всех разделов ТЗ.
 */
import { useCallback, useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { ArrowLeft, Menu, Search } from 'lucide-react';
import { FilmStripFrame } from '../components/darkroom/FilmStripFrame';
import { BlogGlobalSummary } from '../components/tz/BlogGlobalSummary';
import { BlogSearchModal } from '../components/tz/BlogSearchModal';
import { BlogSidebarNav } from '../components/tz/BlogSidebarNav';
import {
  getTzBlogDataset,
  getTzBlogOverviewDataset,
  getTzBlogReadinessDataset,
} from '../services/projectDataStore';
import '../styles/darkroomHero.css';

/**
 * Определяет идентификатор активного раздела блога по текущему пути URL.
 * @param pathname Текущий pathname из React Router.
 * @param validIds Допустимые идентификаторы разделов блога.
 * @param fallbackId Идентификатор пункта по умолчанию.
 * @returns Идентификатор активного раздела блога.
 */
function resolveBlogTabFromPath(
  pathname: string,
  validIds: string[],
  fallbackId: string,
): string {
  const segments = pathname.replace(/\/+$/, '').split('/');
  const tail = segments[segments.length - 1] ?? '';
  return validIds.includes(tail) ? tail : fallbackId;
}

/**
 * Отрисовывает рабочее пространство «ТЗ блога» с компактной верхней панелью,
 * сквозным поиском (Ctrl+K), структурированным боковым оглавлением и контентом маршрута.
 * @returns JSX-разметка оболочки разделов блога.
 */
export function BlogPage() {
  const { pathname, hash } = useLocation();
  const blogData = getTzBlogDataset();
  const overviewData = getTzBlogOverviewDataset();
  const readinessData = getTzBlogReadinessDataset();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const validTabIds = blogData.navTabs.map((tab) => tab.id);
  const defaultTabId =
    blogData.navTabs.find((tab) => tab.highlighted)?.id ?? blogData.navTabs[0]?.id ?? 'overview';
  const activeTabId = resolveBlogTabFromPath(pathname, validTabIds, defaultTabId);
  const activeTab = blogData.navTabs.find((tab) => tab.id === activeTabId);

  const handleCloseMobile = useCallback(() => {
    setIsMobileMenuOpen(false);
  }, []);

  const handleCloseSearch = useCallback(() => {
    setIsSearchOpen(false);
  }, []);

  // Глобальное сочетание Ctrl+K / Cmd+K для мгновенного открытия поиска по ТЗ
  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  useEffect(() => {
    const subtitle =
      activeTabId === 'overview' && hash === '#guide'
        ? 'Памятка художнику'
        : (activeTab?.label ?? 'ТЗ блога');
    document.title = `ТЗ блога — ${subtitle}`;
  }, [activeTab, activeTabId, hash]);

  // Левая зона верхней панели: кнопка мобильного меню + отделённый переход обратно к анкете
  const topbarLeft = (
    <div className="blog-topbar-left">
      <button
        type="button"
        className="blog-mobile-menu-btn"
        onClick={() => setIsMobileMenuOpen(true)}
        aria-label="Открыть оглавление ТЗ"
        aria-expanded={isMobileMenuOpen}
      >
        <Menu size={16} aria-hidden="true" />
        <span>Разделы</span>
      </button>

      <nav className="blog-context-switch" aria-label="Возврат к анкете персонажа и владельца">
        <Link
          to={blogData.backTarget}
          className="blog-context-switch__back"
          aria-label="Вернуться к анкете персонажа и владельца"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          <span className="blog-context-switch__back-full">О персонаже</span>
          <span className="blog-context-switch__back-short">Анкета</span>
        </Link>
        <span className="blog-context-switch__sep" aria-hidden="true">
          ·
        </span>
        <Link to="/tz/owner" className="blog-context-switch__link">
          О владельце
        </Link>
      </nav>
    </div>
  );

  // Правая зона верхней панели: кнопка сквозного поиска + компактный индикатор готовности
  const topbarRight = (
    <div className="blog-topbar-right">
      <button
        type="button"
        className="blog-search-trigger"
        onClick={() => setIsSearchOpen(true)}
        aria-label="Открыть поиск по ТЗ (Ctrl+K)"
        title="Быстрый поиск по ТЗ (Ctrl+K)"
      >
        <Search size={14} aria-hidden="true" />
        <span className="blog-search-trigger__label">Поиск по ТЗ</span>
        <kbd className="blog-search-trigger__kbd">Ctrl K</kbd>
      </button>

      <BlogGlobalSummary
        birthdayDate={overviewData.birthdayDate}
        sections={readinessData.readinessSections}
        variant="compact"
      />
    </div>
  );

  return (
    <FilmStripFrame
      sectionLabel="ТЗ блога — рабочее пространство"
      leftSlot={topbarLeft}
      rightSlot={topbarRight}
    >
      <div className="viewfinder-route-stage">
        <div className="blog-workspace">
          <BlogSidebarNav
            isMobileOpen={isMobileMenuOpen}
            onCloseMobile={handleCloseMobile}
          />
          <div className="blog-workspace__main">
            <Outlet />
          </div>
        </div>
      </div>

      <BlogSearchModal isOpen={isSearchOpen} onClose={handleCloseSearch} />
    </FilmStripFrame>
  );
}
