import { useQuery } from '@tanstack/react-query';
import { getUsers } from '../api/users.api';
import { getErrorMessage } from '../lib/errors';

/**
 * Page d'administration (protégée + réservée aux ADMIN via RoleRoute).
 * Liste tous les utilisateurs via `GET /users` — démonstration du RBAC.
 */
export function AdminPage() {
  const usersQuery = useQuery({
    queryKey: ['users'],
    queryFn: getUsers,
  });

  const users = usersQuery.data ?? [];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Administration</h1>
        <p className="text-sm text-slate-500">
          Liste des utilisateurs (accès réservé aux administrateurs).
        </p>
      </header>

      {usersQuery.isLoading && (
        <p className="text-sm text-slate-500">Chargement des utilisateurs…</p>
      )}

      {usersQuery.isError && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {getErrorMessage(usersQuery.error)}
        </p>
      )}

      {usersQuery.isSuccess && users.length === 0 && (
        <p className="text-sm text-slate-500">Aucun utilisateur.</p>
      )}

      {usersQuery.isSuccess && users.length > 0 && (
        <div className="overflow-hidden rounded-xl ring-1 ring-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Rôles</th>
                <th className="px-4 py-3 font-medium">Créé le</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {users.map((user) => (
                <tr key={user.id}>
                  <td className="px-4 py-3 text-slate-900">{user.email}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {user.roles.map((role) => (
                        <span
                          key={role}
                          className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600"
                        >
                          {role}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {new Date(user.createdAt).toLocaleDateString('fr-FR')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
