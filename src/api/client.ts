import axios, {
  type AxiosError,
  type InternalAxiosRequestConfig,
} from 'axios';
import type { AuthTokens } from '../types/auth';
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  notifySessionExpired,
  setTokens,
} from './tokenStore';

/** URL de base de l'API, lue depuis `VITE_API_URL` (repli sur l'API locale). */
const baseURL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

/**
 * Instance Axios partagée par toute l'application.
 */
export const apiClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/** Routes d'authentification qui ne doivent JAMAIS déclencher un refresh sur 401. */
const AUTH_ROUTES = ['/auth/login', '/auth/register', '/auth/refresh'];

/**
 * Rafraîchit la paire de jetons via `POST /auth/refresh`.
 *
 * Utilise une instance Axios « nue » (sans intercepteurs) pour éviter toute
 * récursion : un 401 sur le refresh ne doit pas relancer un refresh.
 * En cas de succès, met à jour le store (mémoire + localStorage).
 *
 * @returns la nouvelle paire de jetons, ou `null` si le refresh est impossible.
 */
export async function refreshTokens(): Promise<AuthTokens | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    return null;
  }

  try {
    const { data } = await axios.post<AuthTokens>(
      `${baseURL}/auth/refresh`,
      { refreshToken },
      { headers: { 'Content-Type': 'application/json' } },
    );
    setTokens(data);
    return data;
  } catch {
    return null;
  }
}

// --- Intercepteur de requête : attache l'access token présent en mémoire ---
apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// --- File d'attente pour dédupliquer les refresh concurrents ---
// Si plusieurs requêtes échouent en 401 pendant qu'un refresh est en cours,
// elles s'abonnent ici et sont rejouées (ou rejetées) une fois le refresh résolu.
let isRefreshing = false;
let pendingRequests: Array<(token: string | null) => void> = [];

function subscribeTokenRefresh(callback: (token: string | null) => void): void {
  pendingRequests.push(callback);
}

function flushPendingRequests(token: string | null): void {
  pendingRequests.forEach((callback) => callback(token));
  pendingRequests = [];
}

/** Config de requête enrichie d'un drapeau `_retry` anti-boucle infinie. */
interface RetriableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

// --- Intercepteur de réponse : refresh automatique sur 401 ---
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetriableRequestConfig | undefined;
    const status = error.response?.status;

    // Ne pas intervenir si : pas une 401, config absente, requête déjà rejouée,
    // ou requête sur une route d'auth (login/register/refresh).
    const isAuthRoute = AUTH_ROUTES.some((route) =>
      originalRequest?.url?.includes(route),
    );
    if (
      status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      isAuthRoute
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    // Un refresh est déjà en cours : on attend sa résolution puis on rejoue.
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        subscribeTokenRefresh((token) => {
          if (!token) {
            reject(error);
            return;
          }
          originalRequest.headers.Authorization = `Bearer ${token}`;
          resolve(apiClient(originalRequest));
        });
      });
    }

    // Premier 401 : on déclenche l'unique refresh.
    isRefreshing = true;
    const tokens = await refreshTokens();
    isRefreshing = false;
    flushPendingRequests(tokens?.accessToken ?? null);

    if (!tokens) {
      // Refresh impossible : purge + notification (redirection vers /login).
      clearTokens();
      notifySessionExpired();
      return Promise.reject(error);
    }

    // Refresh réussi : on rejoue la requête initiale avec le nouveau token.
    originalRequest.headers.Authorization = `Bearer ${tokens.accessToken}`;
    return apiClient(originalRequest);
  },
);
