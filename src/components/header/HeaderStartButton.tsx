/**
 * Центральная глитч-кнопка «НАЧАТЬ» для сборной анимированной шапки блога crownvetch.
 * Воспроизводит фирменный стиль заголовков ТЗ (антиквенный вытянутый шрифт Playfair Display,
 * тёплый кремовый цвет, анимированные VHS/RGB-прострелы позади и хроматическое расслоение
 * при наведении) и ведёт напрямую в начало первого акта (/act-1).
 */
import { Link } from 'react-router-dom';

/** Свойства центральной глитч-кнопки «НАЧАТЬ» */
export interface HeaderStartButtonProps {
  /** Целевой маршрут перехода (по умолчанию '/act-1') */
  to?: string;
  /** Текст кнопки (по умолчанию 'НАЧАТЬ') */
  label?: string;
}

/**
 * Рендерит интерактивную глитч-кнопку «НАЧАТЬ» по центру шапки поверх часов и между спрайтами.
 * @param props Маршрут перехода и опциональная подпись кнопки.
 * @returns JSX-разметка ссылки-кнопки в стиле darkroom VHS-глитча.
 */
export function HeaderStartButton({
  to = '/act-1',
  label = 'НАЧАТЬ',
}: HeaderStartButtonProps) {
  return (
    <div className="blog-header-cta-anchor">
      <Link
        to={to}
        className="blog-header-start-btn"
        aria-label={`${label} — перейти к первому акту`}
      >
        {/* Фирменная лента световых VHS/RGB-прострелов (бирюзовый, белый, красный, янтарный) */}
        <span className="blog-header-start-btn__ribbon" aria-hidden="true">
          <span className="blog-header-start-btn__streak blog-header-start-btn__streak--1" />
          <span className="blog-header-start-btn__streak blog-header-start-btn__streak--2" />
          <span className="blog-header-start-btn__streak blog-header-start-btn__streak--3" />
        </span>

        {/* Основная вытянутая антиквенная надпись с хроматическими RGB-двойниками глитча */}
        <span className="blog-header-start-btn__word-wrap">
          <span
            className="blog-header-start-btn__ghost blog-header-start-btn__ghost--cyan"
            aria-hidden="true"
          >
            {label}
          </span>
          <span
            className="blog-header-start-btn__ghost blog-header-start-btn__ghost--red"
            aria-hidden="true"
          >
            {label}
          </span>
          <span className="blog-header-start-btn__word">{label}</span>
        </span>
      </Link>

      {/* Второстепенные ссылки шапки: прямой переход к поздравлениям и титрам */}
      <nav className="blog-header-sublinks" aria-label="Дополнительные разделы">
        <Link to="/wishes" className="blog-header-sub-btn">
          Поздравления
        </Link>
        <Link to="/credits" className="blog-header-sub-btn">
          Кредиты
        </Link>
      </nav>
    </div>
  );
}
