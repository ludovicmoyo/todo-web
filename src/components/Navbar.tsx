import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../auth/useAuth';
import { Role } from '../types/auth';

/**
 * Barre de navigation des pages protégées.
 * Affiche l'email de l'utilisateur, un lien « Admin » réservé aux ADMIN
 * (RBAC côté UI) et un bouton de déconnexion.
 */
export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  // L'utilisateur possède-t-il le rôle admin ? (contrôle purement cosmétique)
  const isAdmin = user?.roles.includes(Role.ADMIN) ?? false;

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
      toast.success('Vous êtes déconnecté.');
      navigate('/login', { replace: true });
    } finally {
      setLoggingOut(false);
    }
  }

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-blue-50 text-blue-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <header className="border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
        <div className="flex items-center gap-1">
          <NavLink to="/" end className={linkClass}>
            Mes tâches
          </NavLink>
          {isAdmin && (
            <NavLink to="/admin" className={linkClass}>
              Admin
            </NavLink>
          )}
        </div>

        <div className="flex items-center gap-3">
          {user && (
            <span className="hidden text-sm text-slate-500 sm:inline">
              {user.email}
            </span>
          )}
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loggingOut ? 'Déconnexion…' : 'Se déconnecter'}
          </button>
        </div>
      </nav>
    </header>
  );
}
