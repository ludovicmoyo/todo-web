import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { jwtDecode } from 'jwt-decode';
import toast from 'react-hot-toast';
import * as authApi from '../api/auth.api';
import {
  clearTokens,
  getRefreshToken,
  setOnSessionExpired,
  setTokens,
} from '../api/tokenStore';
import type {
  AccessTokenPayload,
  AuthUser,
  LoginDto,
  RegisterDto,
} from '../types/auth';

/** Valeur exposée par le contexte d'authentification. */
export interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  /** `true` pendant la restauration de session au démarrage. */
  isLoading: boolean;
  login: (dto: LoginDto) => Promise<void>;
  register: (dto: RegisterDto) => Promise<void>;
  logout: () => Promise<void>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext<AuthContextValue | undefined>(
  undefined,
);

/** Reconstruit l'utilisateur à partir du payload de l'access token JWT. */
function decodeUser(accessToken: string): AuthUser {
  const payload = jwtDecode<AccessTokenPayload>(accessToken);
  return {
    id: payload.sub,
    email: payload.email,
    roles: payload.roles,
  };
}

/**
 * Fournit l'état d'authentification global et les actions login / register /
 * logout. Au montage, tente de restaurer la session à partir du refresh token
 * persisté (localStorage) : /auth/refresh puis /auth/me.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    // L'intercepteur Axios appelle ce handler quand le refresh devient
    // impossible (refresh token invalide/expiré) : on purge et on repasse
    // l'utilisateur à l'état déconnecté (les routes protégées redirigent alors).
    setOnSessionExpired(() => {
      clearTokens();
      setUser(null);
      toast.error('Votre session a expiré, veuillez vous reconnecter.');
    });

    async function restoreSession() {
      // Aucun refresh token : rien à restaurer.
      if (!getRefreshToken()) {
        if (active) setIsLoading(false);
        return;
      }

      // 1) Obtenir un nouvel access token à partir du refresh token stocké.
      const tokens = await authApi.refresh();
      if (!tokens) {
        clearTokens();
        if (active) setIsLoading(false);
        return;
      }

      // 2) Récupérer le profil courant pour valider la session côté serveur.
      try {
        const me = await authApi.getMe();
        if (active) setUser(me);
      } catch {
        clearTokens();
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void restoreSession();

    return () => {
      active = false;
      setOnSessionExpired(null);
    };
  }, []);

  const login = useCallback(async (dto: LoginDto) => {
    const tokens = await authApi.login(dto);
    setTokens(tokens);
    setUser(decodeUser(tokens.accessToken));
  }, []);

  const register = useCallback(async (dto: RegisterDto) => {
    const tokens = await authApi.register(dto);
    setTokens(tokens);
    setUser(decodeUser(tokens.accessToken));
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Même si l'appel échoue (token déjà expiré p. ex.), on purge localement.
    }
    clearTokens();
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      isLoading,
      login,
      register,
      logout,
    }),
    [user, isLoading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
