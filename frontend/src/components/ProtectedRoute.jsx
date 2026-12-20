import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loading } from './Status';

// Skickar besökare till inloggningen och tillbaka hit efteråt.
export default function ProtectedRoute({ children }) {
  const { isLoggedIn, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Loading text="Kontrollerar inloggning..." />;
  if (!isLoggedIn) return <Navigate to="/logga-in" replace state={{ from: location.pathname }} />;
  return children;
}
