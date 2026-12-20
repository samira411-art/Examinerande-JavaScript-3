import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { recipesApi } from '../api/recipes';
import Comments from '../components/Comments';
import { ErrorMessage, Loading } from '../components/Status';
import { useAuth } from '../context/AuthContext';
import { DIFFICULTY_LABELS, formatDate, formatTime, toLines } from '../utils/format';
import { useAsync } from '../utils/useAsync';
import NotFoundPage from './NotFoundPage';

export default function RecipePage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: recipe, loading, error, reload } = useAsync(() => recipesApi.get(id), [id]);
  const [deleteError, setDeleteError] = useState(null);
  const [deleting, setDeleting] = useState(false);

  if (loading) return <Loading text="Hämtar receptet..." />;
  if (error?.status === 404) return <NotFoundPage message="Receptet finns inte, eller har tagits bort." />;
  if (error) return <div className="container"><ErrorMessage error={error} onRetry={reload} /></div>;

  const isOwner = user && recipe.author?.id === user.id;

  const handleDelete = async () => {
    if (!window.confirm(`Vill du ta bort "${recipe.title}"? Det går inte att ångra.`)) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await recipesApi.remove(recipe.documentId);
      navigate('/profil', { state: { message: `"${recipe.title}" togs bort.` } });
    } catch (err) {
      setDeleteError(err);
      setDeleting(false);
    }
  };

  return (
    <article className="container recipe">
      <Link to="/" className="back">← Alla recept</Link>
      <header className="recipe__header">
        {recipe.category && (
          <Link to={`/?category=${recipe.category.slug}`} className="card__category">{recipe.category.name}</Link>
        )}
        <h1>{recipe.title}</h1>
        <p className="recipe__lead">{recipe.description}</p>
        <p className="muted">
          Av <strong>{recipe.author?.username || 'okänd'}</strong> · {formatDate(recipe.createdAt)}
        </p>
        <dl className="facts">
          <div><dt>Tid</dt><dd>{formatTime(recipe.cookingTime)}</dd></div>
          <div><dt>Portioner</dt><dd>{recipe.servings}</dd></div>
          <div><dt>Svårighet</dt><dd>{DIFFICULTY_LABELS[recipe.difficulty]}</dd></div>
        </dl>
        {recipe.tags.length > 0 && (
          <ul className="tags">
            {recipe.tags.map((t) => (
              <li key={t.documentId}><Link className="tag" to={`/?tag=${encodeURIComponent(t.name)}`}>{t.name}</Link></li>
            ))}
          </ul>
        )}
        {isOwner && (
          <div className="actions owner-actions">
            <Link to={`/recept/${recipe.documentId}/redigera`} className="btn btn--small">Redigera</Link>
            <button type="button" className="btn btn--danger btn--small" onClick={handleDelete} disabled={deleting}>
              {deleting ? 'Tar bort...' : 'Ta bort'}
            </button>
          </div>
        )}
        <ErrorMessage error={deleteError} />
      </header>

      <div className="recipe__body">
        <section className="panel">
          <h2>Ingredienser</h2>
          <ul className="ingredients">
            {toLines(recipe.ingredients).map((line, i) =>
              line.endsWith(':') ? <li key={i} className="subhead">{line}</li> : <li key={i}>{line}</li>,
            )}
          </ul>
        </section>
        <section>
          <h2>Gör så här</h2>
          <ol className="steps">
            {toLines(recipe.instructions).map((line, i) => <li key={i}>{line}</li>)}
          </ol>
        </section>
      </div>

      <Comments recipeId={recipe.documentId} initialComments={recipe.comments} />
    </article>
  );
}
