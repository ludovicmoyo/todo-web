import { Navigate, Outlet } from 'react-router-dom';
import type { Role } from '../types/auth';
import { useAuth } from './useAuth';

interface RoleRouteProps {
  /** Rôle requis pour accéder aux routes enfants. */
  role: Role;
}

/**
 * Route protégée par rôle (RBAC côté UI).
 * Redirige vers l'accueil si l'utilisateur ne possède pas le rôle requis.
 *
 * RAPPEL : ce contrôle est purement cosmétique. La vraie sécurité est assurée
 * par l'API (RolesGuard) ; ne jamais s'y fier seule.
 */
export function RoleRoute({ role }: RoleRouteProps) {
  const { user } = useAuth();

  if (!user?.roles.includes(role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
