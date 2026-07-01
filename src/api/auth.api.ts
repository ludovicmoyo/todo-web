import { apiClient, refreshTokens } from './client';
import type {
  AuthTokens,
  AuthUser,
  LoginDto,
  RegisterDto,
} from '../types/auth';

/**
 * Fonctions d'accès aux endpoints `/auth` de l'API NestJS.
 */

/** `POST /auth/register` — inscription, renvoie la paire de jetons. */
export async function register(dto: RegisterDto): Promise<AuthTokens> {
  const { data } = await apiClient.post<AuthTokens>('/auth/register', dto);
  return data;
}

/** `POST /auth/login` — connexion, renvoie la paire de jetons. */
export async function login(dto: LoginDto): Promise<AuthTokens> {
  const { data } = await apiClient.post<AuthTokens>('/auth/login', dto);
  return data;
}

/** `POST /auth/logout` — invalide le refresh token côté serveur. */
export async function logout(): Promise<void> {
  await apiClient.post('/auth/logout');
}

/** `GET /auth/me` — profil de l'utilisateur courant. */
export async function getMe(): Promise<AuthUser> {
  const { data } = await apiClient.get<AuthUser>('/auth/me');
  return data;
}

/**
 * `POST /auth/refresh` — nouvelle paire de jetons.
 * Réexporte l'implémentation « nue » du client (sans intercepteurs) afin
 * d'être réutilisée à la restauration de session sans risque de récursion.
 */
export const refresh = refreshTokens;
