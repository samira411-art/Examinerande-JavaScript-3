import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isLoggedIn, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link to="/" className="brand">
          <span className="brand__icon" aria-hidden="true">🍲</span> Receptbanken
        </Link>

        <nav className="navbar__links" aria-label="Huvudmeny">
          <NavLink to="/" end>Recept</NavLink>
          <NavLink to="/statistik">Statistik</NavLink>
          {isLoggedIn ? (
            <>
              <NavLink to="/recept/nytt" className="btn btn--small">+ Nytt recept</NavLink>
              <NavLink to="/profil">Mina sidor</NavLink>
              <span className="navbar__user">Hej {user.username}!</span>
              <button type="button" className="btn btn--ghost btn--small" onClick={handleLogout}>
                Logga ut
              </button>
            </>
          ) : (
            <>
              <NavLink to="/logga-in">Logga in</NavLink>
              <NavLink to="/registrera" className="btn btn--small">Skapa konto</NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
