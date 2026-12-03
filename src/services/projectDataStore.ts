/**
 * Сервис доступа к JSON-данным проекта.
 * Предоставляет типизированные методы загрузки конфигурации главного экрана.
 */
import tzBlogActsData from '../data/tzBlogActs.json';
import tzBlogCharactersData from '../data/tzBlogCharacters.json';
import tzBlogData from '../data/tzBlog.json';
import tzBlogHeaderData from '../data/tzBlogHeader.json';
import tzBlogInterfaceData from '../data/tzBlogInterface.json';
import tzBlogOverviewData from '../data/tzBlogOverview.json';
import tzBlogPaletteData from '../data/tzBlogPalette.json';
import tzBlogReadinessData from '../data/tzBlogReadiness.json';
import tzHeroData from '../data/tzHero.json';
import tzOwnerData from '../data/tzOwner.json';
import type {
  TzBlogActsDataset,
  TzBlogCharactersDataset,
  TzBlogDataset,
  TzBlogHeaderDataset,
  TzBlogInterfaceDataset,
  TzBlogOverviewDataset,
  TzBlogPaletteDataset,
  TzBlogReadinessDataset,
  TzHeroDataset,
  TzOwnerDataset,
} from '../types/project';

/**
 * Возвращает типизированный объект конфигурации первого экрана.
 * @returns Набор данных из tzHero.json.
 */
export function getTzHeroDataset(): TzHeroDataset {
  return tzHeroData as unknown as TzHeroDataset;
}

/**
 * Возвращает типизированные данные секции «О владельце» (предпочтения, круг общения, плейлисты).
 * @returns Набор данных из tzOwner.json.
 */
export function getTzOwnerDataset(): TzOwnerDataset {
  return tzOwnerData as unknown as TzOwnerDataset;
}

/**
 * Возвращает конфигурацию отдельной страницы «О блоге» (маршрут возврата и пункты подменю).
 * @returns Набор данных из tzBlog.json.
 */
export function getTzBlogDataset(): TzBlogDataset {
  return tzBlogData as unknown as TzBlogDataset;
}

/**
 * Возвращает данные вкладки «Общая информация» раздела «О блоге»
 * (целевая дата дня рождения, внутренние вкладки, аннотация и памятка по работе).
 * @returns Набор данных из tzBlogOverview.json.
 */
export function getTzBlogOverviewDataset(): TzBlogOverviewDataset {
  return tzBlogOverviewData as unknown as TzBlogOverviewDataset;
}

/**
 * Возвращает данные отдельной страницы «Таблица готовности» раздела «О блоге»
 * (заголовок, пояснение и список разделов готовности со сроками и работами).
 * @returns Набор данных из tzBlogReadiness.json.
 */
export function getTzBlogReadinessDataset(): TzBlogReadinessDataset {
  return tzBlogReadinessData as unknown as TzBlogReadinessDataset;
}

/**
 * Возвращает конфигурацию вкладки «Акты» раздела «О блоге»
 * (заголовок и список всех четырёх актов для внутреннего меню).
 * @returns Набор данных из tzBlogActs.json.
 */
export function getTzBlogActsDataset(): TzBlogActsDataset {
  return tzBlogActsData as unknown as TzBlogActsDataset;
}

/**
 * Возвращает конфигурацию вкладки «Шапка» раздела «О блоге»
 * (текстовое описание со ссылками на персонажей и данные композиционного скетча).
 * @returns Набор данных из tzBlogHeader.json.
 */
export function getTzBlogHeaderDataset(): TzBlogHeaderDataset {
  return tzBlogHeaderData as unknown as TzBlogHeaderDataset;
}

/**
 * Возвращает конфигурацию вкладки «Персонажи» раздела «О блоге»
 * (список из четырёх персонажей и заготовки их внутренних вкладок «Спрайты» / «Дизайн и референсы»).
 * @returns Набор данных из tzBlogCharacters.json.
 */
export function getTzBlogCharactersDataset(): TzBlogCharactersDataset {
  return tzBlogCharactersData as unknown as TzBlogCharactersDataset;
}

/**
 * Возвращает конфигурацию вкладки «Палитра» раздела «О блоге»
 * (примечание с подписью и список палеток с HEX-кодами оттенков).
 * @returns Набор данных из tzBlogPalette.json.
 */
export function getTzBlogPaletteDataset(): TzBlogPaletteDataset {
  return tzBlogPaletteData as unknown as TzBlogPaletteDataset;
}

/**
 * Возвращает конфигурацию вкладки «Интерфейс» раздела «О блоге»
 * (ТЗ на часы, заготовка оформления новеллы и сводные требования для кодера).
 * @returns Набор данных из tzBlogInterface.json.
 */
export function getTzBlogInterfaceDataset(): TzBlogInterfaceDataset {
  return tzBlogInterfaceData as unknown as TzBlogInterfaceDataset;
}


