/**
 * Интерактивная «Карта ТЗ» и блок «С чего начать?» для стартовой страницы
 * «ТЗ блога → Обзор и карта ТЗ» (/tz/blog/overview).
 * Помогает любому участнику команды (Художник, Писатель, Кодер) сразу перейти
 * к нужным разделам и быстро сориентироваться, где что находится в ТЗ.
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

/**
 * Отрисовывает два ориентирующих блока на стартовой странице ТЗ:
 * 1) «С чего начать?» (Художник / Писатель / Кодер);
 * 2) «Где что находится в ТЗ?» (краткие карточки всех разделов).
 * @returns JSX-разметка навигатора ТЗ.
 */
export function BlogTzMap() {
  const roleGuides = [
    {
      id: 'artist',
      index: '01',
      title: 'Художник',
      icon: Paintbrush,
      links: [
        { label: 'Памятка по отрисовке', to: '/tz/blog/overview#guide' },
        { label: 'Спрайты и референсы персонажей', to: '/tz/blog/characters' },
        { label: 'Палитра', to: '/tz/blog/palette' },
        { label: 'ТЗ на шапку', to: '/tz/blog/header' },
        { label: 'ТЗ на элементы интерфейса', to: '/tz/blog/interface#watch' },
      ],
    },
    {
      id: 'writer',
      index: '02',
      title: 'Писатель',
      icon: Feather,
      links: [
        { label: 'Акт I', to: '/tz/blog/acts#act-1' },
        { label: 'Акт II', to: '/tz/blog/acts#act-2' },
        { label: 'Акт III', to: '/tz/blog/acts#act-3' },
        { label: 'Акт IV', to: '/tz/blog/acts#act-4' },
      ],
    },
    {
      id: 'coder',
      index: '03',
      title: 'Кодер',
      icon: Code2,
      links: [
        { label: 'Сводные требования', to: '/tz/blog/interface#code' },
        { label: 'ТЗ на элементы интерфейса', to: '/tz/blog/interface#watch' },
        { label: 'Логика переходов в актах', to: '/tz/blog/acts#act-1' },
      ],
    },
  ];

  const sectionCards = [
    {
      id: 'readiness',
      title: 'Таблица готовности',
      description: 'Кто и что делает, дедлайны.',
      to: '/tz/blog/readiness',
      icon: CheckSquare,
    },
    {
      id: 'guide',
      title: 'Памятка художнику',
      description: 'Требования к работам для блога.',
      to: '/tz/blog/overview#guide',
      icon: BookOpen,
    },
    {
      id: 'characters',
      title: 'Персонажи',
      description: 'Описания спрайтов, скетчи образов и референсы.',
      to: '/tz/blog/characters',
      icon: Users,
    },
    {
      id: 'palette',
      title: 'Палитра',
      description: '',
      to: '/tz/blog/palette',
      icon: Palette,
    },
    {
      id: 'header',
      title: 'Шапка блога',
      description: '',
      to: '/tz/blog/header',
      icon: Image,
    },
    {
      id: 'acts',
      title: 'Сценарий (Акты I–IV)',
      description: 'Текстовые описания сюжетов и сценарные схемы актов.',
      to: '/tz/blog/acts',
      icon: Film,
    },
    {
      id: 'interface',
      title: 'Интерфейс и код',
      description: 'Технические требования к блогу.',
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
            С чего начать?
          </h2>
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

      {/* Блок 2: Карта всех разделов ТЗ */}
      <section className="blog-tz-map__block" aria-labelledby="blog-full-map-heading">
        <div className="blog-tz-map__head">
          <h2 id="blog-full-map-heading" className="dossier-bio__heading">
            Где что находится в ТЗ?
          </h2>
        </div>

        <div className="blog-map-grid">
          {sectionCards.map((card) => {
            const CardIcon = card.icon;
            return (
              <Link key={card.id} to={card.to} className="blog-map-card">
                <div className="blog-map-card__head">
                  <h3 className="blog-map-card__title">
                    <CardIcon size={16} aria-hidden="true" />
                    <span>{card.title}</span>
                  </h3>
                  <ArrowUpRight size={15} className="blog-map-card__arrow" aria-hidden="true" />
                </div>
                {card.description && <p className="blog-map-card__desc">{card.description}</p>}
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
