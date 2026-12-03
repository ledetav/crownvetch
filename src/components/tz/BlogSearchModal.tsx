/**
 * Модальное окно быстрого сквозного поиска по всему ТЗ блога (Ctrl+K / кнопка поиска).
 * Позволяет мгновенно находить разделы, памятки, персонажей, спрайты, сцены актов,
 * требования к часам и задачи конкретных исполнителей с клавиатурной навигацией.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, Search, X } from 'lucide-react';
import {
  buildBlogSearchIndex,
  searchBlogIndex,
  type BlogSearchItem,
} from '../../utils/blogSearchIndex';

/** Входные свойства модального окна поиска по ТЗ */
interface BlogSearchModalProps {
  /** Флаг видимости модального окна */
  isOpen: boolean;
  /** Колбэк закрытия модального окна */
  onClose: () => void;
}

/**
 * Отрисовывает модальный палитровый поиск по всем данным ТЗ блога.
 * Поддерживает навигацию стрелками ↑/↓, переход по Enter и закрытие по Escape.
 * @param props Состояние открытия и колбэк закрытия.
 * @returns JSX-разметка модального окна поиска или null при закрытии.
 */
export function BlogSearchModal({ isOpen, onClose }: BlogSearchModalProps) {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  // Строим поисковый индекс один раз на время жизни компонента
  const allItems = useMemo(() => buildBlogSearchIndex(), []);
  const results = useMemo(() => searchBlogIndex(allItems, query), [allItems, query]);

  // При открытии сбрасываем запрос и переводим фокус в поле ввода
  useEffect(() => {
    if (!isOpen) {
      return;
    }
    setQuery('');
    setActiveIndex(0);
    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [isOpen]);

  // Следим, чтобы индекс выбранной строки не выходил за пределы результатов
  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  /** Выполняет переход по выбранному результату и закрывает окно */
  const handleSelectItem = (item: BlogSearchItem) => {
    onClose();
    navigate(item.to);
    if (!item.to.includes('#act-') && window.scrollY > 0) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  /** Обрабатывает клавиатурную навигацию внутри поля поиска */
  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) =>
        results.length > 0 ? (prev - 1 + results.length) % results.length : 0,
      );
      return;
    }
    if (event.key === 'Enter' && results[activeIndex]) {
      event.preventDefault();
      handleSelectItem(results[activeIndex]);
    }
  };

  if (!isOpen) {
    return null;
  }

  const trimmedQuery = query.trim();

  return (
    <div
      className="blog-search-backdrop"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="blog-search-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Быстрый поиск по ТЗ блога"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="blog-search-modal__head">
          <Search size={16} className="blog-search-modal__icon" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleKeyDown}
            className="blog-search-modal__input"
            placeholder="Поиск по ТЗ: сцена, герой, часы, палитра, Кифри…"
            aria-label="Введите запрос для поиска по ТЗ"
          />
          <button
            type="button"
            className="blog-search-modal__close"
            onClick={onClose}
            aria-label="Закрыть поиск"
          >
            <X size={16} />
          </button>
        </div>

        <div className="blog-search-modal__body">
          <div className="blog-search-modal__section-label">
            {trimmedQuery ? `Найдено: ${results.length}` : 'Быстрый переход по разделам'}
          </div>

          {results.length === 0 ? (
            <div className="blog-search-modal__empty">
              <p>По запросу «{trimmedQuery}» ничего не найдено.</p>
              <span>Попробуйте: «часы», «сурок», «Лу Гуан», «Сцена 5», «Кифри» или «палитра».</span>
            </div>
          ) : (
            <ul className="blog-search-modal__list" role="listbox" aria-label="Результаты поиска">
              {results.map((item, index) => {
                const isActive = index === activeIndex;
                return (
                  <li key={item.id} role="option" aria-selected={isActive}>
                    <button
                      type="button"
                      className={`blog-search-modal__item ${
                        isActive ? 'blog-search-modal__item--active' : ''
                      }`}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => handleSelectItem(item)}
                    >
                      <div className="blog-search-modal__item-main">
                        <span className="blog-search-modal__item-cat">{item.category}</span>
                        <span className="blog-search-modal__item-title">{item.title}</span>
                        <span className="blog-search-modal__item-sub">{item.subtitle}</span>
                      </div>
                      <ArrowUpRight
                        size={14}
                        className="blog-search-modal__item-arrow"
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="blog-search-modal__footer">
          <span>↑↓ навигация · Enter открыть · Esc закрыть</span>
        </div>
      </div>
    </div>
  );
}
