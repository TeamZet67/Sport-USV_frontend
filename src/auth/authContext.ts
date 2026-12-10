import { createContext } from 'react';
import type { Location } from 'react-router-dom';

import type {
  LoginRequest,
  RegisterRequest,
  User,
  UserRole,
} from '../types/auth';

/** Why the user was logged out, shown on the login page. */
export type LogoutReason = 'expired' | null;

/** State and actions exposed by the authentication provider. */
export interface AuthContextValue {
  /** The logged-in user, or `null` when logged out. */
  user: User | null;
  isAdmin: boolean;
  logoutReason: LogoutReason;
  login: (credentials: LoginRequest) => Promise<User>;
  /** Creates the account, then logs in with the same credentials. */
  register: (input: RegisterRequest) => Promise<User>;
  logout: (reason?: LogoutReason) => void;
}

/** React context holding the authentication state. */
export const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Returns the page a user lands on after logging in.
 *
 * @param role The user's role.
 * @return The home path for that role.
 */
export function homePathFor(role: UserRole): string {
  return role === 'ADMIN' ? '/admin/bookings' : '/facilities';
}

/**
 * Returns the facility catalog of a role: the student catalog or the
 * administrators' facility management page.
 *
 * @param role The user's role.
 * @return The catalog path for that role.
 */
export function catalogPathFor(role: UserRole): string {
  return role === 'ADMIN' ? '/admin/facilities' : '/facilities';
}

/**
 * Router state of the login and registration routes: `AuthGuard` sets
 * `from` when it redirects there, so the user comes back after logging in.
 */
export interface AuthRedirectState {
  from?: Pick<Location, 'pathname' | 'search'>;
}
