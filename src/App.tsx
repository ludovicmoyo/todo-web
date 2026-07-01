import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext';
import { useAuth } from './auth/useAuth';
import { ProtectedRoute } from './auth/ProtectedRoute';
import { PublicOnlyRoute } from './auth/PublicOnlyRoute';
import { RoleRoute } from './auth/RoleRoute';
import { FullScreenLoader } from './components/FullScreenLoader';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { TasksPage } from './pages/TasksPage';
import { AdminPage } from './pages/AdminPage';
import { Role } from './types/auth';

/**
 * Arborescence de routes.
 *
 * - `/login`, `/register` : publiques (PublicOnlyRoute renvoie vers `/` si déjà
 *   connecté).
 * - `/` : protégée (ProtectedRoute).
 * - `/admin` : protégée + réservée aux ADMIN (RoleRoute).
 * - toute autre URL → redirection vers `/`.
 *
 * Tant que la session est en cours de restauration, on affiche un écran de
 * chargement global (évite un flash de la page de login).
 */
function AppRoutes() {
  const { isLoading } = useAuth();

  if (isLoading) {
    return <FullScreenLoader label="Restauration de la session…" />;
  }

  return (
    <Routes>
      {/* Routes publiques (visiteurs non connectés) */}
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* Routes protégées (authentification requise) */}
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<TasksPage />} />

        {/* Sous-arbre réservé aux administrateurs */}
        <Route element={<RoleRoute role={Role.ADMIN} />}>
          <Route path="/admin" element={<AdminPage />} />
        </Route>
      </Route>

      {/* 404 → accueil */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
