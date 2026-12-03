/**
 * Интерактивная «Карта ТЗ» и «Быстрый старт по ролям» для стартовой страницы
 * «ТЗ блога → Обзор и карта ТЗ» (/tz/blog/overview).
 * Помогает любому участнику команды (художнику, сценаристу, кодеру) за пару секунд
 * понять, где именно в ТЗ лежат нужные референсы, сцены, задачи и технические правила.
 */
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BookOpen,
  CheckSquare,
  Code2,
  Feather,
  Film,
  Image,
  Palette,
  Paintbrush,
  Sliders,
  Users,
} from 'lucide-react';
import {
  getTzBlogActsDataset,
  getTzBlogCharactersDataset,
  getTzBlogInterfaceDataset,
  getTzBlogOverviewDataset,
  getTzBlogPaletteDataset,
  getTzBlogReadinessDataset,
} from '../../services/projectDataStore';
import { pluralizeRu } from '../../utils/pluralizeRu';

/** Подсчитывает количество сцен в сценарной схеме одного акта */
function countActScenes(actFlow: ReturnType<typeof getTzBlogActsDataset>['acts'][number]['flow']): number {
  if (!actFlow) {
    return 0;
  }
  return actFlow.reduce((acc, node) => {
    if (node.kind === 'scene') {
      return acc + 1;
    }
    if (node.kind === 'branch') {
      return acc + node.columns.filter((column) => Boolean(column.scene)).length;
    }
    return acc;
  }, 0);
}

/**
 * Отрисовывает два ориентирующих блока на стартовой странице ТЗ:
 * 1) Быстрый старт по ролям (Художнику / Сценаристу / Кодеру);
 * 2) Полную карту всех разделов ТЗ с живыми счётчиками из JSON-хранилища.
 * @returns JSX-разметка навигатора ТЗ.
 */
export function BlogTzMap() {
  const overviewData = getTzBlogOverviewDataset();
  const readinessData = getTzBlogReadinessDataset();
  const charactersData = getTzBlogCharactersDataset();
  const paletteData = getTzBlogPaletteDataset();
  const actsData = getTzBlogActsDataset();
  const interfaceData = getTzBlogInterfaceDataset();

  const totalWorks = readinessData.readinessSections.reduce(
    (sum, section) => sum + section.works.length,
    0,
  );
  const doneWorks = readinessData.readinessSections.reduce(
    (sum, section) => sum + section.works.filter((work) => work.status === 'done').length,
    0,
  );
  const readyActsCount = actsData.acts.filter((act) => !act.comingSoon).length;
  const totalScenesCount = actsData.acts.reduce((sum, act) => sum + countActScenes(act.flow), 0);
  const totalSpritesCount = charactersData.characters.reduce(
    (sum, character) => sum + (character.tabs.sprites.sprites?.length ?? 0),
    0,
  );
  const guideRefsCount = overviewData.workGuide.sections.reduce(
    (sum, section) => sum + (section.references?.length ?? 0),
    0,
  );

  const roleGuides = [
    {
      id: 'artist',
      index: '01',
      title: 'Художнику',
      subtitle: 'Форматы 16:9, стиль лайнов, спрайты героев, палитра и отдельные UI-ассеты.',
      icon: Paintbrush,
      links: [
        { label: 'Памятка: спрайты, фоны и катсцены', to: '/tz/blog/overview#guide' },
        { label: 'Персонажи: спрайты и референсы', to: '/tz/blog/characters' },
        { label: 'Палитра (HEX по клику)', to: '/tz/blog/palette' },
        { label: 'Шапка блога и композиционный скетч', to: '/tz/blog/header' },
        { label: 'ТЗ на UI-часы (2 PNG)', to: '/tz/blog/interface#watch' },
      ],
    },
    {
      id: 'writer',
      index: '02',
      title: 'Сценаристу',
      subtitle: 'Пошаговые схемы сцен, сюжетные пересказы, ветвления и отметки времени.',
      icon: Feather,
      links: [
        { label: 'Акт I: описание и схема сцен', to: '/tz/blog/acts#act-1' },
        { label: 'Акт II: описание и схема сцен', to: '/tz/blog/acts#act-2' },
        { label: 'Таблица готовности: тексты и реплики', to: '/tz/blog/readiness' },
      ],
    },
    {
      id: 'coder',
      index: '03',
      title: 'Кодеру',
      subtitle: 'Управление, PNG-оверлеи состояний, трёхслойные часы и процедурные экраны.',
      icon: Code2,
      links: [
        { label: 'Сводные требования для кодера', to: '/tz/blog/interface#code' },
        { label: 'Сборка и поведение UI-часов', to: '/tz/blog/interface#watch' },
        { label: 'Логика переходов в Актах I–II', to: '/tz/blog/acts#act-1' },
        { label: 'Таблица готовности: задачи по коду', to: '/tz/blog/readiness' },
      ],
    },
  ];

  const sectionCards = [
    {
      id: 'readiness',
      category: 'Планирование',
      meta: `${doneWorks}/${totalWorks} ${pluralizeRu(totalWorks, 'работа', 'работы', 'работ')}`,
      title: 'Таблица готовности',
      description:
        'Кто и что делает, дедлайны по разделам, фильтр по исполнителю и прямые ссылки на ТЗ каждой задачи.',
      to: '/tz/blog/readiness',
      icon: CheckSquare,
    },
    {
      id: 'guide',
      category: 'Стандарты арта',
      meta: `${overviewData.workGuide.sections.length} раздела · ${guideRefsCount} референсов`,
      title: 'Памятка художнику',
      description:
        'Единые требования к пропорциям спрайтов, формату фонов 16:9, PNG-оверлеям и референсы стиля.',
      to: '/tz/blog/overview#guide',
      icon: BookOpen,
    },
    {
      id: 'characters',
      category: 'Визуал',
      meta: `${charactersData.characters.length} героя · ${totalSpritesCount} ${pluralizeRu(totalSpritesCount, 'спрайт', 'спрайта', 'спрайтов')}`,
      title: 'Персонажи',
      description:
        'Вязель, Предок Вязеля, Лу Гуан и Чэн Сяоши: списки эмоций-спрайтов, скетчи образов и референсы одежды.',
      to: '/tz/blog/characters',
      icon: Users,
    },
    {
      id: 'palette',
      category: 'Визуал',
      meta: `${paletteData.groups.length} палеток · HEX`,
      title: 'Палитра',
      description:
        'Цвета образов Вязеля и Предка, палитра оформления ТЗ и референсные палетки с копированием HEX в 1 клик.',
      to: '/tz/blog/palette',
      icon: Palette,
    },
    {
      id: 'header',
      category: 'Визуал',
      meta: 'Сборная композиция + скетч',
      title: 'Шапка блога',
      description:
        'ТЗ на сборную анимированную шапку с Вязелем, Предком, фотокарточками и полноразмерным скетчем.',
      to: '/tz/blog/header',
      icon: Image,
    },
    {
      id: 'acts',
      category: 'Сценарий',
      meta: `${readyActsCount} из ${actsData.acts.length} актов · ${totalScenesCount} ${pluralizeRu(totalScenesCount, 'сцена', 'сцены', 'сцен')}`,
      title: 'Сценарий (Акты I–IV)',
      description:
        'Текстовые пересказы и интерактивные схемы сцен с действиями, ветвлениями, копированием и временем на часах.',
      to: '/tz/blog/acts',
      icon: Film,
    },
    {
      id: 'interface',
      category: 'Разработка',
      meta: `${interfaceData.tabs.length} подраздела`,
      title: 'Интерфейс и код',
      description:
        'ТЗ на 2 PNG-слоя UI-часов, будущие требования к окнам новеллы и сводные технические правила для кодера.',
      to: '/tz/blog/interface',
      icon: Sliders,
    },
  ];

  return (
    <div className="blog-tz-map">
      {/* Блок 1: Быстрый старт по ролям */}
      <section className="blog-tz-map__block" aria-labelledby="blog-role-guide-heading">
        <div className="blog-tz-map__head">
          <h2 id="blog-role-guide-heading" className="dossier-bio__heading">
            С чего начать по роли
          </h2>
          <p className="blog-panel-lead">
            Выберите свою роль, чтобы сразу открыть нужные страницы без поиска по всему ТЗ.
          </p>
        </div>

        <div className="blog-role-grid">
          {roleGuides.map((role) => {
            const RoleIcon = role.icon;
            return (
              <article key={role.id} className="blog-role-card">
                <div className="blog-role-card__head">
                  <span className="blog-role-card__index">{role.index}</span>
                  <h3 className="blog-role-card__title">
                    <RoleIcon size={15} aria-hidden="true" />
                    <span>{role.title}</span>
                  </h3>
                </div>
                <p className="blog-role-card__subtitle">{role.subtitle}</p>
                <ul className="blog-role-card__links">
                  {role.links.map((item) => (
                    <li key={`${role.id}-${item.to}-${item.label}`}>
                      <Link to={item.to} className="blog-role-card__link">
                        <span>{item.label}</span>
                        <ArrowUpRight size={13} aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </section>

      {/* Блок 2: Полная карта всех разделов ТЗ */}
      <section className="blog-tz-map__block" aria-labelledby="blog-full-map-heading">
        <div className="blog-tz-map__head">
          <h2 id="blog-full-map-heading" className="dossier-bio__heading">
            Где что находится в ТЗ
          </h2>
          <p className="blog-panel-lead">
            Все рабочие разделы блога с кратким описанием содержимого и актуальными счётчиками.
          </p>
        </div>

        <div className="blog-map-grid">
          {sectionCards.map((card) => {
            const CardIcon = card.icon;
            return (
              <Link key={card.id} to={card.to} className="blog-map-card">
                <div className="blog-map-card__meta-row">
                  <span className="blog-map-card__meta">
                    {card.category} · {card.meta}
                  </span>
                  <ArrowUpRight size={15} className="blog-map-card__arrow" aria-hidden="true" />
                </div>
                <h3 className="blog-map-card__title">
                  <CardIcon size={16} aria-hidden="true" />
                  <span>{card.title}</span>
                </h3>
                <p className="blog-map-card__desc">{card.description}</p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
