import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { categoriesApi, recipesApi, tagsApi } from '../api/recipes';
import RecipeCard from '../components/RecipeCard';
import { Empty, ErrorMessage, Loading } from '../components/Status';
import { useAuth } from '../context/AuthContext';
import { useAsync } from '../utils/useAsync';

const FILTER_KEYS = ['q', 'category', 'tag', 'difficulty', 'maxTime', 'sort', 'page'];

export default function HomePage() {
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const filters = Object.fromEntries(FILTER_KEYS.map((k) => [k, params.get(k) || '']));
  const [search, setSearch] = useState(filters.q);
  const [randomError, setRandomError] = useState(null);

  const categories = useAsync(() => categoriesApi.list(), []);
  const tags = useAsync(() => tagsApi.list(), []);
  const popular = useAsync(() => recipesApi.mostCommented(5), []);
  const recipes = useAsync(() => recipesApi.list({ ...filters, pageSize: 9 }), [params.toString()]);

  useEffect(() => setSearch(filters.q), [filters.q]);

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setParams(next);
  };

  const onSearch = (e) => {
    e.preventDefault();
    updateFilter('q', search.trim());
  };

  const pickRandom = async () => {
    setRandomError(null);
    try {
      const recipe = await recipesApi.random({ category: filters.category, tag: filters.tag, maxTime: filters.maxTime });
      navigate(`/recept/${recipe.documentId}`);
    } catch (err) {
      setRandomError(err);
    }
  };

  const hasFilters = FILTER_KEYS.some((k) => k !== 'sort' && filters[k]);
  const pagination = recipes.data?.meta?.pagination;

  return (
    <>
      <section className="hero">
        <div className="container">
          <h1>Hitta något gott att laga</h1>
          <p>Bläddra bland recept från hela communityn, eller dela med dig av dina egna.</p>
          <form className="search" onSubmit={onSearch} role="search">
            <input
              type="search"
              placeholder="Sök på titel, beskrivning eller ingrediens..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Sök recept"
            />
            <button className="btn">Sök</button>
          </form>
          <div className="hero__actions">
            <button type="button" className="btn btn--ghost-light" onClick={pickRandom}>
              🎲 Slumpa ett recept
            </button>
            {!isLoggedIn && (
              <span className="hero__hint">
                <Link to="/registrera">Skapa ett konto</Link> för att lägga upp egna recept.
              </span>
            )}
          </div>
          {randomError && <ErrorMessage error={randomError} />}
        </div>
      </section>

      <div className="container layout">
        <aside className="sidebar">
          <div className="panel">
            <h2>Filtrera</h2>
            <label htmlFor="f-category">Kategori</label>
            <select id="f-category" value={filters.category} onChange={(e) => updateFilter('category', e.target.value)}>
              <option value="">Alla kategorier</option>
              {categories.data?.map((c) => (
                <option key={c.documentId} value={c.slug}>{c.name}</option>
              ))}
            </select>

            <label htmlFor="f-tag">Tagg</label>
            <select id="f-tag" value={filters.tag} onChange={(e) => updateFilter('tag', e.target.value)}>
              <option value="">Alla taggar</option>
              {tags.data?.map((t) => (
                <option key={t.documentId} value={t.name}>{t.name}</option>
              ))}
            </select>

            <label htmlFor="f-difficulty">Svårighetsgrad</label>
            <select id="f-difficulty" value={filters.difficulty} onChange={(e) => updateFilter('difficulty', e.target.value)}>
              <option value="">Alla</option>
              <option value="easy">Lätt</option>
              <option value="medium">Medel</option>
              <option value="hard">Svår</option>
            </select>

            <label htmlFor="f-time">Max tid</label>
            <select id="f-time" value={filters.maxTime} onChange={(e) => updateFilter('maxTime', e.target.value)}>
              <option value="">Ingen gräns</option>
              <option value="15">15 min</option>
              <option value="30">30 min</option>
              <option value="60">1 timme</option>
            </select>

            <label htmlFor="f-sort">Sortera</label>
            <select id="f-sort" value={filters.sort} onChange={(e) => updateFilter('sort', e.target.value)}>
              <option value="">Nyast först</option>
              <option value="oldest">Äldst först</option>
              <option value="quickest">Snabbast först</option>
              <option value="title">A–Ö</option>
            </select>

            {hasFilters && (
              <button type="button" className="btn btn--ghost btn--small btn--block" onClick={() => setParams({})}>
                Rensa filter
              </button>
            )}
            {(categories.error || tags.error) && <ErrorMessage error={categories.error || tags.error} />}
          </div>

          <div className="panel">
            <h2>Mest kommenterade</h2>
            {popular.loading && <Loading />}
            <ErrorMessage error={popular.error} onRetry={popular.reload} />
            {popular.data && popular.data.length === 0 && <p className="muted">Inga kommentarer än.</p>}
            <ol className="popular">
              {popular.data?.map((r) => (
                <li key={r.documentId}>
                  <Link to={`/recept/${r.documentId}`}>{r.title}</Link>
                  <span className="muted"> 💬 {r.commentCount}</span>
                </li>
              ))}
            </ol>
          </div>
        </aside>

        <section aria-live="polite">
          <div className="section-head">
            <h2>{filters.q ? `Sökresultat för "${filters.q}"` : 'Alla recept'}</h2>
            {pagination && <span className="muted">{pagination.total} recept</span>}
          </div>

          {recipes.loading && <Loading text="Hämtar recept..." />}
          <ErrorMessage error={recipes.error} onRetry={recipes.reload} />
          {recipes.data && recipes.data.data.length === 0 && (
            <Empty>Inga recept matchar din sökning. Prova att ändra filtren.</Empty>
          )}

          <div className="grid">
            {recipes.data?.data.map((r) => (
              <RecipeCard key={r.documentId} recipe={r} />
            ))}
          </div>

          {pagination && pagination.pageCount > 1 && (
            <nav className="pagination" aria-label="Sidor">
              <button
                className="btn btn--ghost btn--small"
                disabled={pagination.page <= 1}
                onClick={() => updateFilter('page', String(pagination.page - 1))}
              >
                ← Föregående
              </button>
              <span>Sida {pagination.page} av {pagination.pageCount}</span>
              <button
                className="btn btn--ghost btn--small"
                disabled={pagination.page >= pagination.pageCount}
                onClick={() => updateFilter('page', String(pagination.page + 1))}
              >
                Nästa →
              </button>
            </nav>
          )}
        </section>
      </div>
    </>
  );
}
