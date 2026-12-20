import { Link } from 'react-router-dom';
import { DIFFICULTY_LABELS, formatTime } from '../utils/format';

export default function RecipeCard({ recipe }) {
  return (
    <article className="card">
      <Link to={`/recept/${recipe.documentId}`} className="card__link">
        {recipe.category && <span className="card__category">{recipe.category.name}</span>}
        <h3 className="card__title">{recipe.title}</h3>
        <p className="card__desc">{recipe.description}</p>
        <div className="card__meta">
          <span title="Tid">⏱ {formatTime(recipe.cookingTime)}</span>
          <span title="Svårighetsgrad">📊 {DIFFICULTY_LABELS[recipe.difficulty]}</span>
          <span title="Kommentarer">💬 {recipe.commentCount}</span>
        </div>
        {recipe.tags?.length > 0 && (
          <ul className="tags">
            {recipe.tags.map((t) => (
              <li key={t.documentId} className="tag">{t.name}</li>
            ))}
          </ul>
        )}
        <span className="card__author">av {recipe.author?.username || 'okänd'}</span>
      </Link>
    </article>
  );
}
