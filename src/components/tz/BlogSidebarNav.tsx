/**
 * Постоянное левое боковое оглавление (Desktop Sidebar) и выдвижное мобильное меню (Drawer)
 * для всех страниц «ТЗ блога» (/tz/blog/*).
 * Группирует все разделы ТЗ на три понятных смысловых блока:
 * 1) Основная информация (Дорожная карта, Памятка художнику, Таблица готовности);
 * 2) Визуал (Персонажи с подпунктами героев, Палитра, Шапка блога);
 * 3) Текст и код (Акты I–IV с быстрыми переходами, Интерфейс и код).
 */
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BookOpen,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  Compass,
  Film,
  Image,
  Palette,
  Sliders,
  Users,
  X,
} from 'lucide-react';
import {
  getTzBlogActsDataset,
  getTzBlogCharactersDataset,
  getTzBlogInterfaceDataset,
  getTzBlogPaletteDataset,
  getTzBlogReadinessDataset,
} from '../../services/projectDataStore';

/** Входные свойства бокового навигатора ТЗ */
interface BlogSidebarNavProps {
  /** Флаг открытия мобильного выдвижного меню */
  isMobileOpen: boolean;
  /** Колбэк закрытия мобильного меню */
  onCloseMobile: () => void;
}

/** Подпункт раскрывающегося раздела в боковом оглавлении */
interface SidebarSubItem {
  /** Уникальный ключ подпункта */
  id: string;
  /** Короткое название подпункта */
  label: string;
  /** Маршрут + якорь перехода */
  to: string;
  /** Проверка активности подпункта по текущему хэшу */
  isActive: boolean;
  /** Пометка «скоро» для ещё не заполненных подразделов */
  comingSoon?: boolean;
}

/**
 * Отрисовывает структурированное боковое оглавление ТЗ (на десктопе — липкая левая колонка,
 * на мобильных и планшетах — выдвижной drawer с затемнением фона).
 * @param props Состояние и обработчик закрытия мобильного drawer.
 * @returns JSX-разметка боковой навигации ТЗ.
 */
export function BlogSidebarNav({ isMobileOpen, onCloseMobile }: BlogSidebarNavProps) {
  const { pathname, hash } = useLocation();
  const readinessData = getTzBlogReadinessDataset();
  const charactersData = getTzBlogCharactersDataset();
  const paletteData = getTzBlogPaletteDataset();
  const actsData = getTzBlogActsDataset();
  const interfaceData = getTzBlogInterfaceDataset();

  const normalizedPath = pathname.replace(/\/+$/, '');
  const isOverview = normalizedPath.endsWith('/overview') || normalizedPath.endsWith('/blog');
  const isGuide = isOverview && hash === '#guide';
  const isOverviewHome = isOverview && !isGuide;
  const isReadiness = normalizedPath.endsWith('/readiness');
  const isCharacters = normalizedPath.endsWith('/characters');
  const isPalette = normalizedPath.endsWith('/palette');
  const isHeader = normalizedPath.endsWith('/header');
  const isActs = normalizedPath.endsWith('/acts');
  const isInterface = normalizedPath.endsWith('/interface');

  // Локальное состояние раскрытия вложенных веток (активный раздел всегда раскрывается автоматически)
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    characters: isCharacters,
    acts: isActs,
    interface: isInterface,
  });

  useEffect(() => {
    setExpanded((prev) => ({
      characters: isCharacters ? true : prev.characters,
      acts: isActs ? true : prev.acts,
      interface: isInterface ? true : prev.interface,
    }));
  }, [isCharacters, isActs, isInterface]);

  // Закрываем мобильное меню при смене маршрута или якоря
  useEffect(() => {
    onCloseMobile();
  }, [pathname, hash, onCloseMobile]);

  // Поддержка закрытия мобильного drawer по клавише Escape
  useEffect(() => {
    if (!isMobileOpen) {
      return undefined;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseMobile();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileOpen, onCloseMobile]);

  // Живые метрики из JSON для счётчиков в меню
  const allWorks = readinessData.readinessSections.flatMap((section) => section.works);
  const doneWorks = allWorks.filter((work) => work.status === 'done').length;
  const totalWorks = allWorks.length;

  const characterSubItems: SidebarSubItem[] = charactersData.characters.map((character) => ({
    id: character.id,
    label: character.label,
    to: `/tz/blog/characters${character.anchor}`,
    isActive:
      isCharacters &&
      (hash === character.anchor ||
        hash.startsWith(`#${character.id}-`) ||
        (!hash && character.id === charactersData.characters[0]?.id)),
  }));

  const actSubItems: SidebarSubItem[] = actsData.acts.map((act) => ({
    id: act.id,
    label: act.label,
    to: `/tz/blog/acts${act.anchor}`,
    isActive:
      isActs &&
      (hash === act.anchor ||
        hash.startsWith(`#${act.id}-`) ||
        (!hash && act.id === actsData.acts[0]?.id)),
    comingSoon: act.comingSoon,
  }));

  const interfaceSubItems: SidebarSubItem[] = interfaceData.tabs.map((tab) => ({
    id: tab.id,
    label: tab.label,
    to: `/tz/blog/interface${tab.anchor}`,
    isActive:
      isInterface && (hash === tab.anchor || (!hash && tab.id === interfaceData.tabs[0]?.id)),
    comingSoon: tab.comingSoon,
  }));

  /** Переключает раскрытие списка подпунктов для указанного раздела */
  const toggleGroup = (key: 'characters' | 'acts' | 'interface') => {
    setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  /** Прокручивает страницу вверх при переходе между разделами */
  const handleNavClick = () => {
    if (window.scrollY > 0) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    onCloseMobile();
  };

  const navContent = (
    <div className="blog-sidebar__inner">
      <div className="blog-sidebar__mobile-head">
        <span className="blog-sidebar__mobile-title">Оглавление ТЗ</span>
        <button
          type="button"
          className="blog-sidebar__close-btn"
          onClick={onCloseMobile}
          aria-label="Закрыть оглавление ТЗ"
        >
          <X size={18} />
        </button>
      </div>

      <nav className="blog-sidebar__nav" aria-label="Оглавление технического задания">
        {/* Блок 1: Основная информация */}
        <div className="blog-sidebar__group">
          <span className="blog-sidebar__group-label">01 · Основная информация</span>
          <ul className="blog-sidebar__list">
            <li>
              <Link
                to="/tz/blog/overview#annotation"
                className={`blog-sidebar__link ${isOverviewHome ? 'blog-sidebar__link--active' : ''}`}
                aria-current={isOverviewHome ? 'page' : undefined}
                onClick={handleNavClick}
              >
                <Compass size={15} className="blog-sidebar__icon" aria-hidden="true" />
                <span className="blog-sidebar__text">Дорожная карта</span>
              </Link>
            </li>
            <li>
              <Link
                to="/tz/blog/overview#guide"
                className={`blog-sidebar__link ${isGuide ? 'blog-sidebar__link--active' : ''}`}
                aria-current={isGuide ? 'page' : undefined}
                onClick={handleNavClick}
              >
                <BookOpen size={15} className="blog-sidebar__icon" aria-hidden="true" />
                <span className="blog-sidebar__text">Памятка художнику</span>
              </Link>
            </li>
            <li>
              <Link
                to="/tz/blog/readiness"
                className={`blog-sidebar__link ${isReadiness ? 'blog-sidebar__link--active' : ''}`}
                aria-current={isReadiness ? 'page' : undefined}
                onClick={handleNavClick}
              >
                <CheckSquare size={15} className="blog-sidebar__icon" aria-hidden="true" />
                <span className="blog-sidebar__text">Таблица готовности</span>
                <span className="blog-sidebar__meta">
                  {doneWorks}/{totalWorks}
                </span>
              </Link>
            </li>
          </ul>
        </div>

        {/* Блок 2: Визуал */}
        <div className="blog-sidebar__group">
          <span className="blog-sidebar__group-label">02 · Визуал</span>
          <ul className="blog-sidebar__list">
            <li>
              <div className="blog-sidebar__branch-row">
                <Link
                  to="/tz/blog/characters"
                  className={`blog-sidebar__link blog-sidebar__link--branch ${
                    isCharacters ? 'blog-sidebar__link--active' : ''
                  }`}
                  aria-current={isCharacters ? 'page' : undefined}
                  onClick={handleNavClick}
                >
                  <Users size={15} className="blog-sidebar__icon" aria-hidden="true" />
                  <span className="blog-sidebar__text">Персонажи</span>
                  <span className="blog-sidebar__meta">{charactersData.characters.length}</span>
                </Link>
                <button
                  type="button"
                  className="blog-sidebar__expand-btn"
                  aria-expanded={expanded.characters}
                  aria-label={
                    expanded.characters ? 'Свернуть список персонажей' : 'Показать список персонажей'
                  }
                  onClick={() => toggleGroup('characters')}
                >
                  {expanded.characters ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                </button>
              </div>
              {expanded.characters && (
                <ul className="blog-sidebar__sublist">
                  {characterSubItems.map((sub) => (
                    <li key={sub.id}>
                      <Link
                        to={sub.to}
                        className={`blog-sidebar__sublink ${
                          sub.isActive ? 'blog-sidebar__sublink--active' : ''
                        }`}
                        onClick={handleNavClick}
                      >
                        <span>{sub.label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>

            <li>
              <Link
                to="/tz/blog/palette"
                className={`blog-sidebar__link ${isPalette ? 'blog-sidebar__link--active' : ''}`}
                aria-current={isPalette ? 'page' : undefined}
                onClick={handleNavClick}
              >
                <Palette size={15} className="blog-sidebar__icon" aria-hidden="true" />
                <span className="blog-sidebar__text">Палитра</span>
                <span className="blog-sidebar__meta">{paletteData.groups.length}</span>
              </Link>
            </li>

            <li>
              <Link
                to="/tz/blog/header"
                className={`blog-sidebar__link ${isHeader ? 'blog-sidebar__link--active' : ''}`}
                aria-current={isHeader ? 'page' : undefined}
                onClick={handleNavClick}
              >
                <Image size={15} className="blog-sidebar__icon" aria-hidden="true" />
                <span className="blog-sidebar__text">Шапка блога</span>
              </Link>
            </li>
          </ul>
        </div>

        {/* Блок 3: Текст и код */}
        <div className="blog-sidebar__group">
          <span className="blog-sidebar__group-label">03 · Текст и код</span>
          <ul className="blog-sidebar__list">
            <li>
              <div className="blog-sidebar__branch-row">
                <Link
                  to="/tz/blog/acts"
                  className={`blog-sidebar__link blog-sidebar__link--branch ${
                    isActs ? 'blog-sidebar__link--active' : ''
                  }`}
                  aria-current={isActs ? 'page' : undefined}
                  onClick={handleNavClick}
                >
                  <Film size={15} className="blog-sidebar__icon" aria-hidden="true" />
                  <span className="blog-sidebar__text">Сценарий (Акты)</span>
                  <span className="blog-sidebar__meta">{actsData.acts.length}</span>
                </Link>
                <button
                  type="button"
                  className="blog-sidebar__expand-btn"
                  aria-expanded={expanded.acts}
                  aria-label={expanded.acts ? 'Свернуть список актов' : 'Показать список актов'}
                  onClick={() => toggleGroup('acts')}
                >
                  {expanded.acts ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                </button>
              </div>
              {expanded.acts && (
                <ul className="blog-sidebar__sublist">
                  {actSubItems.map((sub) => (
                    <li key={sub.id}>
                      <Link
                        to={sub.to}
                        className={`blog-sidebar__sublink ${
                          sub.isActive ? 'blog-sidebar__sublink--active' : ''
                        } ${sub.comingSoon ? 'blog-sidebar__sublink--muted' : ''}`}
                        onClick={handleNavClick}
                      >
                        <span>{sub.label}</span>
                        {sub.comingSoon && <span className="blog-sidebar__subtag">скоро</span>}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>

            <li>
              {interfaceSubItems.length > 1 ? (
                <>
                  <div className="blog-sidebar__branch-row">
                    <Link
                      to="/tz/blog/interface"
                      className={`blog-sidebar__link blog-sidebar__link--branch ${
                        isInterface ? 'blog-sidebar__link--active' : ''
                      }`}
                      aria-current={isInterface ? 'page' : undefined}
                      onClick={handleNavClick}
                    >
                      <Sliders size={15} className="blog-sidebar__icon" aria-hidden="true" />
                      <span className="blog-sidebar__text">Интерфейс и код</span>
                    </Link>
                    <button
                      type="button"
                      className="blog-sidebar__expand-btn"
                      aria-expanded={expanded.interface}
                      aria-label={
                        expanded.interface
                          ? 'Свернуть подразделы интерфейса'
                          : 'Показать подразделы интерфейса'
                      }
                      onClick={() => toggleGroup('interface')}
                    >
                      {expanded.interface ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    </button>
                  </div>
                  {expanded.interface && (
                    <ul className="blog-sidebar__sublist">
                      {interfaceSubItems.map((sub) => (
                        <li key={sub.id}>
                          <Link
                            to={sub.to}
                            className={`blog-sidebar__sublink ${
                              sub.isActive ? 'blog-sidebar__sublink--active' : ''
                            } ${sub.comingSoon ? 'blog-sidebar__sublink--muted' : ''}`}
                            onClick={handleNavClick}
                          >
                            <span>{sub.label}</span>
                            {sub.comingSoon && <span className="blog-sidebar__subtag">скоро</span>}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              ) : (
                <Link
                  to="/tz/blog/interface"
                  className={`blog-sidebar__link ${
                    isInterface ? 'blog-sidebar__link--active' : ''
                  }`}
                  aria-current={isInterface ? 'page' : undefined}
                  onClick={handleNavClick}
                >
                  <Sliders size={15} className="blog-sidebar__icon" aria-hidden="true" />
                  <span className="blog-sidebar__text">Интерфейс и код</span>
                </Link>
              )}
            </li>
          </ul>
        </div>
      </nav>
    </div>
  );

  return (
    <>
      {/* Постоянная боковая колонка на десктопе */}
      <aside className="blog-sidebar blog-sidebar--desktop" aria-label="Навигация по разделам ТЗ">
        {navContent}
      </aside>

      {/* Выдвижное оглавление (drawer) на мобильных и планшетах */}
      {isMobileOpen && (
        <div className="blog-drawer-backdrop" onClick={onCloseMobile} role="presentation">
          <aside
            className="blog-sidebar blog-sidebar--drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Оглавление технического задания"
            onClick={(event) => event.stopPropagation()}
          >
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
