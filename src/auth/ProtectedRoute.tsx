import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { FullScreenLoader } from '../components/FullScreenLoader';
import { useAuth } from './useAuth';

/**
 * Route protégée : rendue uniquement si l'utilisateur est authentifié.
 * Sinon, redirection vers /login en mémorisant la page demandée (`state.from`)
 * pour y revenir après connexion.
 *
 * Les pages protégées partagent le layout commun (Navbar + zone de contenu).
 */
export function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  // Filet de sécurité : si la restauration de session est encore en cours.
  if (isLoading) {
    return <FullScreenLoader />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <Outlet />
    </div>
  );
}
