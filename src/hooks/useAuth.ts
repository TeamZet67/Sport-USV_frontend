import { useContext } from 'react';

import type { AuthContextValue } from '../auth/authContext';
import { AuthContext } from '../auth/authContext';

/**
 * Returns the authentication state and actions.
 *
 * @return The value provided by `AuthProvider`.
 */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }
  return context;
}
