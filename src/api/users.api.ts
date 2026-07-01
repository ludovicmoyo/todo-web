import { apiClient } from './client';
import type { AdminUser } from '../types/auth';

/**
 * `GET /users` — liste de tous les utilisateurs.
 * Route réservée aux administrateurs côté API (RolesGuard) : un appel par un
 * utilisateur non-admin renvoie 403.
 */
export async function getUsers(): Promise<AdminUser[]> {
  const { data } = await apiClient.get<AdminUser[]>('/users');
  return data;
}
