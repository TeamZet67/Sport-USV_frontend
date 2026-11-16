import { useQueryClient } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  getCurrentUser,
  login as apiLogin,
  logout as apiLogout,
  register as apiRegister,
} from '../api/authApi';
import { setUnauthorizedHandler } from '../api/httpClient';
import type { LoginRequest, RegisterRequest, User } from '../types/auth';
import type { AuthContextValue, LogoutReason } from './authContext';
import { AuthContext } from './authContext';
import type { Session } from './authSession';
import { clearSession, loadSession, saveSession } from './authSession';

/** Longest delay accepted by `setTimeout` (about 24.8 days). */
const MAX_TIMEOUT_MS = 2_147_483_647;
const MS_PER_SECOND = 1000;

/** Props of {@link AuthProvider}. */
export interface AuthProviderProps {
  children: ReactNode;
}

/**
 * Keeps the logged-in user, restores it after a reload and logs the user
 * out when the session cookie expires or is rejected by the API. The JWT
 * itself stays in an HttpOnly cookie that this code never touches.
 *
 * @param props The application tree.
 * @return The provider.
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null>(loadSession);
  const [logoutReason, setLogoutReason] = useState<LogoutReason>(null);
  const hasSession = session !== null;
  const expiresAt = session?.expiresAt;

  const logout = useCallback(
    (reason: LogoutReason = null) => {
      // Best effort: the cookie also expires on its own.
      apiLogout().catch(() => undefined);
      clearSession();
      setSession(null);
      setLogoutReason(reason);
      queryClient.clear();
    },
    [queryClient],
  );

  const startSession = useCallback((next: Session) => {
    saveSession(next);
    setSession(next);
    setLogoutReason(null);
  }, []);

  // The API rejected the cookie (expired, revoked or user deleted). Only
  // while logged in, so a 401 for anonymous visitors is not a "logout".
  useEffect(() => {
    if (!hasSession) {
      return undefined;
    }
    setUnauthorizedHandler(() => logout('expired'));
    return () => setUnauthorizedHandler(null);
  }, [hasSession, logout]);

  // Log out exactly when the token expires.
  useEffect(() => {
    if (expiresAt === undefined) {
      return undefined;
    }
    const delay = Math.min(expiresAt - Date.now(), MAX_TIMEOUT_MS);
    const timer = setTimeout(() => logout('expired'), Math.max(delay, 0));
    return () => clearTimeout(timer);
  }, [expiresAt, logout]);

  // Refresh the stored profile once, so a changed role is picked up.
  useEffect(() => {
    if (!hasSession) {
      return;
    }
    getCurrentUser()
      .then((user) =>
        setSession((current) => {
          if (!current) {
            return current;
          }
          const updated = { ...current, user };
          saveSession(updated);
          return updated;
        }),
      )
      .catch(() => {
        // A 401 is handled by the unauthorized handler; other errors keep
        // the stored profile.
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run on mount only
  }, []);

  const login = useCallback(
    async (credentials: LoginRequest): Promise<User> => {
      const response = await apiLogin(credentials);
      startSession({
        expiresAt: Date.now() + response.expiresIn * MS_PER_SECOND,
        user: response.user,
      });
      return response.user;
    },
    [startSession],
  );

  const register = useCallback(
    async (input: RegisterRequest): Promise<User> => {
      await apiRegister(input);
      return login({ email: input.email, password: input.password });
    },
    [login],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      isAdmin: session?.user.role === 'ADMIN',
      logoutReason,
      login,
      register,
      logout,
    }),
    [session, logoutReason, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
