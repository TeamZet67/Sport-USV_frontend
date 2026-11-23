import { Navigate, useLocation } from 'react-router-dom';

import type { AuthRedirectState } from '../auth/authContext';
import { homePathFor } from '../auth/authContext';
import { AuthLayout } from '../components/auth/AuthLayout';
import { LoginForm } from '../components/auth/LoginForm';
import { RegisterForm } from '../components/auth/RegisterForm';
import { useAuth } from '../hooks/useAuth';

/**
 * Login and registration on one page (`/login` and `/register`): a toggle
 * slides between the two forms. Once logged in, the user goes back to the
 * page they wanted or to their home page.
 *
 * @return The rendered page.
 */
export function AuthPage() {
  const { user } = useAuth();
  const location = useLocation();

  if (user) {
    const from = (location.state as AuthRedirectState | null)?.from;
    const target = from ? `${from.pathname}${from.search}` : null;
    return <Navigate to={target ?? homePathFor(user.role)} replace />;
  }

  return (
    <AuthLayout
      mode={location.pathname === '/register' ? 'register' : 'login'}
      loginForm={<LoginForm />}
      registerForm={<RegisterForm />}
    />
  );
}
