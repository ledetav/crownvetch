/**
 * Единая шапка разделов отдельной страницы «ТЗ блога» (/tz/blog/*).
 * Отрисовывает хлебные крошки, заголовок со световыми прострелами, опциональное
 * внутреннее подменю слева и (на страницах обзора и таблицы готовности)
 * развёрнутую сводку готовности до дня рождения справа.
 */
import type { ReactNode } from 'react';
import {
  getTzBlogOverviewDataset,
  getTzBlogReadinessDataset,
} from '../../services/projectDataStore';
import { BlogBreadcrumbs } from './BlogBreadcrumbs';
import { BlogGlobalSummary } from './BlogGlobalSummary';

/** Входные свойства единой шапки раздела блога */
interface BlogSectionHeaderProps {
  /** Главный акцентный заголовок страницы */
  primaryWord: string;
  /** Вторичный приглушённый подзаголовок под основным названием */
  secondaryWord: string;
  /** Показывать ли справа развёрнутую карточку сводки (компактная сводка всегда есть в шапке) */
  showFullSummary?: boolean;
  /** Необязательный блок внутреннего подменю под заголовком слева */
  children?: ReactNode;
}

/**
 * Отрисовывает шапку страницы раздела «ТЗ блога» с хлебными крошками, заголовком
 * со световыми прострелами и опциональной полной сводкой готовности.
 * @param props Главный заголовок, подзаголовок, флаг полной сводки и необязательное подменю.
 * @returns JSX-разметка верхней шапки раздела блога.
 */
export function BlogSectionHeader({
  primaryWord,
  secondaryWord,
  showFullSummary = false,
  children,
}: BlogSectionHeaderProps) {
  const overviewData = getTzBlogOverviewDataset();
  const readinessData = getTzBlogReadinessDataset();

  return (
    <div
      className={`blog-overview-header ${
        showFullSummary ? 'blog-overview-header--with-summary' : 'blog-overview-header--compact'
      }`}
    >
      <div className="blog-overview-header__left">
        <BlogBreadcrumbs />

        <div className="dossier-headline-block">
          <div className="vyazel-wrapper">
            <div className="vyazel-ribbon" aria-hidden="true">
              <span className="vyazel-streak vyazel-streak--1" />
              <span className="vyazel-streak vyazel-streak--2" />
              <span className="vyazel-streak vyazel-streak--3" />
            </div>
            <h1 className="serif-vyazel serif-vyazel--blog">{primaryWord}</h1>
          </div>
          <p className="dossier-secondary-word">{secondaryWord}</p>
        </div>

        {children}
      </div>

      {showFullSummary && (
        <BlogGlobalSummary
          birthdayDate={overviewData.birthdayDate}
          sections={readinessData.readinessSections}
          variant="full"
        />
      )}
    </div>
  );
}
