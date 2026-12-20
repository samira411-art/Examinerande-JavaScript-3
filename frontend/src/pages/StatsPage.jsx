import { Link } from 'react-router-dom';
import { recipesApi } from '../api/recipes';
import { ErrorMessage, Loading } from '../components/Status';
import { DIFFICULTY_LABELS, formatTime } from '../utils/format';
import { useAsync } from '../utils/useAsync';

// Visar data från den egna endpointen GET /api/recipes/stats.
export default function StatsPage() {
  const { data, loading, error, reload } = useAsync(() => recipesApi.stats(), []);

  if (loading) return <Loading />;
  if (error) return <div className="container"><ErrorMessage error={error} onRetry={reload} /></div>;

  const max = Math.max(1, ...data.categories.map((c) => c.recipeCount));

  return (
    <div className="container">
      <h1>Statistik</h1>
      <dl className="stat-tiles">
        <div className="panel"><dt>Recept</dt><dd>{data.totalRecipes}</dd></div>
        <div className="panel"><dt>Kommentarer</dt><dd>{data.totalComments}</dd></div>
        <div className="panel"><dt>Snittid</dt><dd>{formatTime(data.averageCookingTime)}</dd></div>
        {Object.entries(data.byDifficulty).map(([key, count]) => (
          <div className="panel" key={key}><dt>{DIFFICULTY_LABELS[key]}</dt><dd>{count}</dd></div>
        ))}
      </dl>

      <section className="panel">
        <h2>Per kategori</h2>
        <table className="table">
          <thead>
            <tr>
              <th scope="col">Kategori</th>
              <th scope="col">Antal recept</th>
              <th scope="col">Snittid</th>
              <th scope="col">Kommentarer</th>
            </tr>
          </thead>
          <tbody>
            {data.categories.map((c) => (
              <tr key={c.slug}>
                <th scope="row"><Link to={`/?category=${c.slug}`}>{c.name}</Link></th>
                <td>
                  <div className="bar">
                    <span className="bar__fill" style={{ width: `${(c.recipeCount / max) * 100}%` }} />
                    <span className="bar__value">{c.recipeCount}</span>
                  </div>
                </td>
                <td>{formatTime(c.averageCookingTime)}</td>
                <td>{c.commentCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
