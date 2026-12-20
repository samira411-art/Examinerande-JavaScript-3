import { Link, useLocation } from 'react-router-dom';
import { recipesApi } from '../api/recipes';
import RecipeCard from '../components/RecipeCard';
import { Empty, ErrorMessage, Loading } from '../components/Status';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/format';
import { useAsync } from '../utils/useAsync';

export default function ProfilePage() {
  const { user } = useAuth();
  const location = useLocation();
  const mine = useAsync(() => recipesApi.mine(), [user.id]);
  const message = location.state?.message;

  const totalComments = mine.data?.reduce((sum, r) => sum + r.commentCount, 0) ?? 0;

  return (
    <div className="container">
      {message && <div className="alert alert--success" role="status">{message}</div>}

      <section className="panel profile">
        <div className="avatar" aria-hidden="true">{user.username.charAt(0).toUpperCase()}</div>
        <div>
          <h1>{user.username}</h1>
          <p className="muted">{user.email} · medlem sedan {formatDate(user.createdAt)}</p>
        </div>
        <dl className="facts">
          <div><dt>Recept</dt><dd>{mine.data?.length ?? '–'}</dd></div>
          <div><dt>Kommentarer på dina recept</dt><dd>{mine.data ? totalComments : '–'}</dd></div>
        </dl>
      </section>

      <div className="section-head">
        <h2>Mina recept</h2>
        <Link to="/recept/nytt" className="btn btn--small">+ Nytt recept</Link>
      </div>

      {mine.loading && <Loading />}
      <ErrorMessage error={mine.error} onRetry={mine.reload} />
      {mine.data?.length === 0 && (
        <Empty>
          Du har inte lagt upp några recept än. <Link to="/recept/nytt">Skapa ditt första!</Link>
        </Empty>
      )}
      <div className="grid">
        {mine.data?.map((r) => (
          <RecipeCard key={r.documentId} recipe={r} />
        ))}
      </div>
    </div>
  );
}
