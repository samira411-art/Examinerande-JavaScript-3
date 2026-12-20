import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import FormField from '../components/FormField';
import { ErrorMessage } from '../components/Status';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';

  const [values, setValues] = useState({ identifier: '', password: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  if (isLoggedIn && !busy) return <Navigate to={redirectTo} replace />;

  const handleChange = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const v = {};
    if (!values.identifier.trim()) v.identifier = 'Fyll i e-post eller användarnamn.';
    if (!values.password) v.password = 'Fyll i lösenord.';
    setErrors(v);
    if (Object.keys(v).length) return;

    setBusy(true);
    setError(null);
    try {
      await login(values.identifier.trim(), values.password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  };

  return (
    <div className="container auth">
      <form className="panel form" onSubmit={handleSubmit} noValidate>
        <h1>Logga in</h1>
        <FormField id="identifier" label="E-post eller användarnamn" autoComplete="username" value={values.identifier} onChange={handleChange} error={errors.identifier} />
        <FormField id="password" label="Lösenord" type="password" autoComplete="current-password" value={values.password} onChange={handleChange} error={errors.password} />
        <ErrorMessage error={error} />
        <button className="btn btn--block" disabled={busy}>{busy ? 'Loggar in...' : 'Logga in'}</button>
        <p className="muted center">Inget konto? <Link to="/registrera" state={location.state}>Skapa ett här</Link></p>
      </form>
    </div>
  );
}
