import { useState } from 'react';
import { Link } from 'react-router-dom';
import { commentsApi } from '../api/recipes';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/format';

const validate = (text) => {
  if (text.trim().length < 2) return 'Kommentaren måste vara minst 2 tecken.';
  if (text.length > 1000) return 'Kommentaren får vara högst 1000 tecken.';
  return null;
};

function CommentItem({ comment, isOwner, onUpdated, onDeleted }) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(comment.content);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    const msg = validate(text);
    if (msg) return setError(msg);
    setBusy(true);
    try {
      onUpdated(await commentsApi.update(comment.documentId, text));
      setEditing(false);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!window.confirm('Ta bort kommentaren?')) return;
    setBusy(true);
    try {
      await commentsApi.remove(comment.documentId);
      onDeleted(comment.documentId);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <li className="comment">
      <div className="comment__head">
        <strong>{comment.author?.username || 'okänd'}</strong>
        <time dateTime={comment.createdAt}>{formatDate(comment.createdAt)}</time>
      </div>
      {editing ? (
        <form onSubmit={save} className="comment__form">
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} aria-label="Redigera kommentar" />
          <div className="actions">
            <button className="btn btn--small" disabled={busy}>Spara</button>
            <button type="button" className="btn btn--ghost btn--small" onClick={() => { setEditing(false); setText(comment.content); setError(null); }}>
              Avbryt
            </button>
          </div>
        </form>
      ) : (
        <p>{comment.content}</p>
      )}
      {error && <p className="field__error">{error}</p>}
      {isOwner && !editing && (
        <div className="actions">
          <button type="button" className="link-btn" onClick={() => setEditing(true)}>Redigera</button>
          <button type="button" className="link-btn link-btn--danger" onClick={remove} disabled={busy}>Ta bort</button>
        </div>
      )}
    </li>
  );
}

export default function Comments({ recipeId, initialComments }) {
  const { user, isLoggedIn } = useAuth();
  const [comments, setComments] = useState(initialComments);
  const [text, setText] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const msg = validate(text);
    if (msg) return setError(msg);
    setBusy(true);
    setError(null);
    try {
      const created = await commentsApi.create(recipeId, text);
      setComments((list) => [...list, created]);
      setText('');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="comments" aria-labelledby="comments-title">
      <h2 id="comments-title">Kommentarer ({comments.length})</h2>
      {comments.length === 0 && <p className="muted">Inga kommentarer än.</p>}
      <ul className="comment-list">
        {comments.map((c) => (
          <CommentItem
            key={c.documentId}
            comment={c}
            isOwner={user && c.author?.id === user.id}
            onUpdated={(updated) => setComments((list) => list.map((x) => (x.documentId === updated.documentId ? updated : x)))}
            onDeleted={(id) => setComments((list) => list.filter((x) => x.documentId !== id))}
          />
        ))}
      </ul>

      {isLoggedIn ? (
        <form onSubmit={submit} className="comment__form" noValidate>
          <label htmlFor="new-comment">Skriv en kommentar</label>
          <textarea
            id="new-comment"
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Vad tyckte du om receptet?"
            aria-invalid={Boolean(error)}
          />
          {error && <p className="field__error" role="alert">{error}</p>}
          <button className="btn" disabled={busy}>{busy ? 'Skickar...' : 'Skicka kommentar'}</button>
        </form>
      ) : (
        <p className="login-hint">
          <Link to="/logga-in">Logga in</Link> eller <Link to="/registrera">skapa ett konto</Link> för att kommentera.
        </p>
      )}
    </section>
  );
}
