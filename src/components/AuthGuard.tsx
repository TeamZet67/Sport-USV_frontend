import type { ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { homePathFor } from '../auth/authContext';
import { useAuth } from '../hooks/useAuth';
import type { UserRole } from '../types/auth';

/** Props of {@link AuthGuard}. */
export interface AuthGuardProps {
  /** Role required for the routes; any logged-in user when missing. */
  role?: UserRole;
  /** Content to protect; nested routes are rendered when missing. */
  children?: ReactNode;
}

/**
 * Protects routes: anonymous users are sent to the login page (and come
 * back after logging in), users without the required role to their home
 * page.
 *
 * @param props The required role and the protected content.
 * @return The protected content or a redirect.
 */
export function AuthGuard({ role, children }: AuthGuardProps) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  if (role && user.role !== role) {
    return <Navigate to={homePathFor(user.role)} replace />;
  }
  return children ?? <Outlet />;
}
