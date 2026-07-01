/**
 * Types liés à l'authentification et au RBAC côté front.
 *
 * NOTE : comme pour `TaskStatus`, le tsconfig active `erasableSyntaxOnly` qui
 * interdit les `enum` TypeScript. On reproduit un enum via un objet `const`
 * figé + un type dérivé du même nom.
 */
export const Role = {
  USER: 'user',
  ADMIN: 'admin',
} as const;

export type Role = (typeof Role)[keyof typeof Role];

/** Utilisateur authentifié, dérivé du payload de l'access token ou de /auth/me. */
export interface AuthUser {
  id: string;
  email: string;
  roles: Role[];
}

/** Paire de jetons renvoyée par register / login / refresh. */
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

/**
 * Payload décodé de l'access token JWT.
 * Typé explicitement pour éviter tout `any` lors de l'appel à `jwtDecode`.
 * - `sub` : identifiant de l'utilisateur
 * - `exp` / `iat` : timestamps standard (secondes epoch)
 */
export interface AccessTokenPayload {
  sub: string;
  email: string;
  roles: Role[];
  exp: number;
  iat?: number;
}

/** Corps de la requête de connexion (`POST /auth/login`). */
export interface LoginDto {
  email: string;
  password: string;
}

/** Corps de la requête d'inscription (`POST /auth/register`). */
export interface RegisterDto {
  email: string;
  password: string;
}

/** Utilisateur tel que renvoyé par `GET /users` (vue administrateur). */
export interface AdminUser {
  id: string;
  email: string;
  roles: Role[];
  createdAt: string;
  updatedAt: string;
}
