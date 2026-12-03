/**
 * Атомарный табличный компонент для структурированных спецификаций
 * внутри раздела «ТЗ блога → Интерфейс и код» (/tz/blog/interface).
 * Отрисовывает таблицу слоёв (z-index / Слой / Назначение и поведение) в строгом
 * darkroom-оформлении на десктопе и автоматически перестраивает строки в компактные
 * карточки без горизонтального скролла на мобильных экранах.
 */
import type { BlogInterfaceSpecTable } from '../../types/project';

/** Входные свойства таблицы спецификации интерфейса */
interface BlogInterfaceTableProps {
  /** Данные таблицы: подпись, заголовки столбцов и строки */
  table: BlogInterfaceSpecTable;
}

/**
 * Отрисовывает адаптивную таблицу параметров интерфейса (например, карту слоёв z-index).
 * @param props Объект таблицы спецификации из tzBlogInterface.json.
 * @returns JSX-разметка таблицы слоёв интерфейса.
 */
export function BlogInterfaceTable({ table }: BlogInterfaceTableProps) {
  return (
    <div className="blog-interface-table-wrap">
      <table className="blog-interface-table" aria-label={table.caption}>
        <thead>
          <tr>
            {table.headers.map((header, index) => (
              <th
                key={`${header}-${index}`}
                scope="col"
                className={`blog-interface-table__th ${
                  index === 0 ? 'blog-interface-table__th--code' : ''
                }`}
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, rowIndex) => (
            <tr key={`row-${rowIndex}-${row[0] ?? ''}`} className="blog-interface-table__row">
              {row.map((cell, cellIndex) => (
                <td
                  key={`cell-${rowIndex}-${cellIndex}`}
                  data-label={table.headers[cellIndex] ?? ''}
                  className={
                    cellIndex === 0
                      ? 'blog-interface-table__td blog-interface-table__td--z'
                      : cellIndex === 1
                        ? 'blog-interface-table__td blog-interface-table__td--layer'
                        : 'blog-interface-table__td blog-interface-table__td--desc'
                  }
                >
                  {cellIndex === 0 ? (
                    <span className="blog-interface-table__z-badge">{cell}</span>
                  ) : (
                    cell
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
