/**
 * Компонент навигационной цепочки (хлебных крошек) для всех разделов «ТЗ блога» (/tz/blog/*).
 * Автоматически определяет текущее положение пользователя по URL и хэшу
 * (например, «ТЗ блога / Сценарий и разработка / Акты / Акт II»), чтобы в любой момент
 * было понятно, где именно находится открытая страница и как подняться на уровень выше.
 */
import { Fragment } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  getTzBlogActsDataset,
  getTzBlogCharactersDataset,
  getTzBlogInterfaceDataset,
} from '../../services/projectDataStore';
import { resolveActTargetFromHash } from '../../utils/blogActHash';
import { resolveCharacterTargetFromHash } from '../../utils/blogCharacterHash';

/** Отдельный элемент навигационной цепочки */
interface BreadcrumbItem {
  /** Отображаемый текст крошки */
  label: string;
  /** Целевой маршрут (если не задан — текущий неактивный пункт) */
  to?: string;
}

/**
 * Формирует упорядоченный список хлебных крошек по текущему маршруту и якорю URL.
 * @param pathname Текущий путь из React Router.
 * @param hash Текущий хэш URL.
 * @returns Массив элементов цепочки навигации.
 */
function buildBreadcrumbs(pathname: string, hash: string): BreadcrumbItem[] {
  const normalizedPath = pathname.replace(/\/+$/, '');
  const segments = normalizedPath.split('/');
  const section = segments[segments.length - 1] ?? 'overview';

  const items: BreadcrumbItem[] = [{ label: 'ТЗ блога', to: '/tz/blog/overview' }];

  if (section === 'overview') {
    if (hash === '#guide') {
      items.push({ label: 'Основная информация', to: '/tz/blog/overview' });
      items.push({ label: 'Памятка художнику' });
    } else {
      items.push({ label: 'Дорожная карта' });
    }
    return items;
  }

  if (section === 'readiness') {
    items.push({ label: 'Основная информация', to: '/tz/blog/overview' });
    items.push({ label: 'Таблица готовности' });
    return items;
  }

  if (section === 'characters') {
    const charactersData = getTzBlogCharactersDataset();
    const target = resolveCharacterTargetFromHash(hash, charactersData.characters);
    const activeChar = charactersData.characters.find((item) => item.id === target.characterId);
    items.push({ label: 'Визуал', to: '/tz/blog/overview' });
    items.push({ label: 'Персонажи', to: '/tz/blog/characters' });
    if (activeChar) {
      items.push({ label: activeChar.label });
    }
    return items;
  }

  if (section === 'palette') {
    items.push({ label: 'Визуал', to: '/tz/blog/overview' });
    items.push({ label: 'Палитра' });
    return items;
  }

  if (section === 'header') {
    items.push({ label: 'Визуал', to: '/tz/blog/overview' });
    items.push({ label: 'Шапка блога' });
    return items;
  }

  if (section === 'acts') {
    const actsData = getTzBlogActsDataset();
    const target = resolveActTargetFromHash(hash, actsData.acts);
    const activeAct = actsData.acts.find((item) => item.id === target.actId);
    items.push({ label: 'Текст и код', to: '/tz/blog/overview' });
    items.push({ label: 'Акты', to: '/tz/blog/acts' });
    if (activeAct) {
      items.push({ label: activeAct.label });
    }
    return items;
  }

  if (section === 'interface') {
    const interfaceData = getTzBlogInterfaceDataset();
    const activeTab =
      interfaceData.tabs.find((tab) => tab.anchor === hash) ?? interfaceData.tabs[0];
    items.push({ label: 'Текст и код', to: '/tz/blog/overview' });
    if (activeTab && interfaceData.tabs.length > 1) {
      items.push({ label: 'Интерфейс и код', to: '/tz/blog/interface' });
      items.push({ label: activeTab.label });
    } else {
      items.push({ label: 'Интерфейс и код' });
    }
    return items;
  }

  return items;
}

/**
 * Отрисовывает компактные хлебные крошки над заголовком текущей страницы ТЗ.
 * @returns JSX-разметка навигационной цепочки.
 */
export function BlogBreadcrumbs() {
  const { pathname, hash } = useLocation();
  const crumbs = buildBreadcrumbs(pathname, hash);

  return (
    <nav className="blog-breadcrumbs" aria-label="Текущий путь в ТЗ">
      <ol className="blog-breadcrumbs__list">
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1;
          return (
            <Fragment key={`${crumb.label}-${index}`}>
              {index > 0 && (
                <li className="blog-breadcrumbs__sep" aria-hidden="true">
                  /
                </li>
              )}
              <li className="blog-breadcrumbs__item">
                {crumb.to && !isLast ? (
                  <Link to={crumb.to} className="blog-breadcrumbs__link">
                    {crumb.label}
                  </Link>
                ) : (
                  <span
                    className="blog-breadcrumbs__current"
                    aria-current={isLast ? 'page' : undefined}
                  >
                    {crumb.label}
                  </span>
                )}
              </li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
