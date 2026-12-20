import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import FormField from '../components/FormField';
import { ErrorMessage } from '../components/Status';
import { useAuth } from '../context/AuthContext';
import { validateRegister } from '../utils/validation';

export default function RegisterPage() {
  const { register, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ username: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  if (isLoggedIn && !busy) return <Navigate to="/" replace />;

  const handleChange = (e) => {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors((err) => ({ ...err, [e.target.name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const v = validateRegister(values);
    setErrors(v);
    if (Object.keys(v).length) return;

    setBusy(true);
    setError(null);
    try {
      await register(values.username.trim(), values.email.trim(), values.password);
      navigate('/profil', { replace: true, state: { message: 'Välkommen! Ditt konto är skapat.' } });
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  };

  return (
    <div className="container auth">
      <form className="panel form" onSubmit={handleSubmit} noValidate>
        <h1>Skapa konto</h1>
        <FormField id="username" label="Användarnamn" autoComplete="username" value={values.username} onChange={handleChange} error={errors.username} />
        <FormField id="email" label="E-post" type="email" autoComplete="email" value={values.email} onChange={handleChange} error={errors.email} />
        <FormField id="password" label="Lösenord" type="password" autoComplete="new-password" value={values.password} onChange={handleChange} error={errors.password} hint="Minst 8 tecken, med både bokstäver och siffror." />
        <FormField id="confirm" label="Bekräfta lösenord" type="password" autoComplete="new-password" value={values.confirm} onChange={handleChange} error={errors.confirm} />
        <ErrorMessage error={error} />
        <button className="btn btn--block" disabled={busy}>{busy ? 'Skapar konto...' : 'Skapa konto'}</button>
        <p className="muted center">Har du redan ett konto? <Link to="/logga-in">Logga in</Link></p>
      </form>
    </div>
  );
}
