import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import NotFoundPage from './pages/NotFoundPage';
import ProfilePage from './pages/ProfilePage';
import RecipeFormPage from './pages/RecipeFormPage';
import RecipePage from './pages/RecipePage';
import RegisterPage from './pages/RegisterPage';
import StatsPage from './pages/StatsPage';

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/statistik" element={<StatsPage />} />
          <Route path="/logga-in" element={<LoginPage />} />
          <Route path="/registrera" element={<RegisterPage />} />
          <Route path="/recept/nytt" element={<ProtectedRoute><RecipeFormPage key="new" /></ProtectedRoute>} />
          <Route path="/recept/:id" element={<RecipePage />} />
          <Route path="/recept/:id/redigera" element={<ProtectedRoute><RecipeFormPage key="edit" /></ProtectedRoute>} />
          <Route path="/profil" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <footer className="footer">
        <div className="container">Receptbanken – skolprojekt med React och Strapi</div>
      </footer>
    </>
  );
}
