/**
 * Единая шапка разделов отдельной страницы «О блоге» (/tz/blog/*).
 * Отрисовывает заголовок со световыми прострелами и опциональный слот
 * внутреннего подменю слева, а справа — компактную общую сводку готовности
 * и обратный отсчёт до дня рождения (BlogGlobalSummary), единую для всех страниц блога.
 */
import type { ReactNode } from 'react';
import {
  getTzBlogOverviewDataset,
  getTzBlogReadinessDataset,
} from '../../services/projectDataStore';
import { BlogGlobalSummary } from './BlogGlobalSummary';

/** Входные свойства единой шапки раздела блога */
interface BlogSectionHeaderProps {
  /** Главный акцентный заголовок страницы */
  primaryWord: string;
  /** Вторичный приглушённый подзаголовок под основным названием */
  secondaryWord: string;
  /** Необязательный блок внутреннего подменю под заголовком слева */
  children?: ReactNode;
}

/**
 * Отрисовывает двухколоночную шапку страницы раздела «О блоге» с заголовком
 * со световыми прострелами слева и сводкой готовности до дня рождения справа.
 * @param props Главный заголовок, подзаголовок и необязательное внутреннее меню.
 * @returns JSX-разметка верхней шапки раздела блога.
 */
export function BlogSectionHeader({
  primaryWord,
  secondaryWord,
  children,
}: BlogSectionHeaderProps) {
  const overviewData = getTzBlogOverviewDataset();
  const readinessData = getTzBlogReadinessDataset();

  return (
    <div className="blog-overview-header">
      <div className="blog-overview-header__left">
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

      <BlogGlobalSummary
        birthdayDate={overviewData.birthdayDate}
        sections={readinessData.readinessSections}
      />
    </div>
  );
}
