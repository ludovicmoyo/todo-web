import type { AuthTokens } from '../types/auth';

/**
 * Stockage des jetons d'authentification.
 *
 * Stratégie (voir README) :
 * - **Access token** : conservé EN MÉMOIRE (variable de module). Il n'est jamais
 *   écrit dans `localStorage` afin de limiter l'exposition au vol par XSS.
 * - **Refresh token** : conservé dans `localStorage` pour survivre à un
 *   rechargement de page. Compromis pragmatique côté SPA ; l'alternative plus
 *   sûre est un cookie `httpOnly` géré par l'API.
 */

const REFRESH_TOKEN_KEY = 'todo.refreshToken';

// Access token uniquement en mémoire : perdu au rechargement (restauré au
// démarrage via un /auth/refresh).
let accessToken: string | null = null;

// Callback invoqué lorsque la session ne peut plus être rafraîchie
// (refresh token invalide/expiré). Renseigné par l'AuthContext.
let onSessionExpired: (() => void) | null = null;

export function getAccessToken(): string | null {
  return accessToken;
}

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setRefreshToken(token: string | null): void {
  if (token) {
    localStorage.setItem(REFRESH_TOKEN_KEY, token);
  } else {
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  }
}

/** Enregistre la paire de jetons (mémoire + localStorage). */
export function setTokens(tokens: AuthTokens): void {
  setAccessToken(tokens.accessToken);
  setRefreshToken(tokens.refreshToken);
}

/** Purge complète des jetons (déconnexion / échec de refresh). */
export function clearTokens(): void {
  setAccessToken(null);
  setRefreshToken(null);
}

/** Enregistre le gestionnaire d'expiration de session (côté AuthContext). */
export function setOnSessionExpired(handler: (() => void) | null): void {
  onSessionExpired = handler;
}

/** Notifie l'application que la session a expiré (déclenche la redirection). */
export function notifySessionExpired(): void {
  onSessionExpired?.();
}
