/**
 * Список карточек спрайтов персонажа во вкладке «Спрайты» раздела «О блоге → Персонажи».
 * Отрисовывает общее примечание (при наличии) и нумерованную сетку эмоций/поз
 * с текстовым описанием каждого спрайта.
 */
import type { BlogCharacterSpriteItem } from '../../types/project';

/** Входные свойства списка спрайтов персонажа */
interface BlogCharacterSpritesListProps {
  /** Заголовок списка спрайтов */
  heading: string;
  /** Необязательное общее примечание к набору спрайтов (например, «Описание будет позже.») */
  note?: string;
  /** Упорядоченный список спрайтов персонажа */
  sprites: BlogCharacterSpriteItem[];
}

/**
 * Отрисовывает сетку карточек спрайтов выбранного персонажа с текстовым описанием.
 * @param props Заголовок, примечание и массив спрайтов персонажа.
 * @returns JSX-разметка списка спрайтов персонажа.
 */
export function BlogCharacterSpritesList({
  heading,
  note,
  sprites,
}: BlogCharacterSpritesListProps) {
  return (
    <div className="blog-character-sprites" aria-label={heading}>
      {note && <p className="blog-character-sprites__note">{note}</p>}

      <ol className="blog-character-sprites__grid">
        {sprites.map((sprite, index) => {
          const formattedIndex = String(index + 1).padStart(2, '0');
          return (
            <li key={sprite.id} id={sprite.id} className="blog-sprite-card">
              <div className="blog-sprite-card__header">
                <span className="blog-sprite-card__index">{formattedIndex}</span>
                <h4 className="blog-sprite-card__title">{sprite.title}</h4>
              </div>

              <div className="blog-sprite-card__body">
                <span className="blog-sprite-card__label">Описание</span>
                {sprite.description ? (
                  <p className="blog-sprite-card__desc">{sprite.description}</p>
                ) : (
                  <p className="blog-sprite-card__desc blog-sprite-card__desc--pending">
                    Будет позже.
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
