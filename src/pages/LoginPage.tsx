import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useMutation } from '@tanstack/react-query';
import type { FormEvent } from 'react';
import { useState } from 'react';
import type { Location } from 'react-router-dom';
import { Navigate, Link as RouterLink, useLocation } from 'react-router-dom';

import { getErrorMessage } from '../api/httpClient';
import { homePathFor } from '../auth/authContext';
import { AuthCard } from '../components/AuthCard';
import { PasswordField } from '../components/PasswordField';
import { useAuth } from '../hooks/useAuth';
import type { LoginRequest } from '../types/auth';

interface LoginErrors {
  email?: string;
  password?: string;
}

/** Router state set by `AuthGuard` when it redirects to the login page. */
interface RedirectState {
  from?: Location;
}

const validate = ({ email, password }: LoginRequest): LoginErrors => {
  const errors: LoginErrors = {};
  if (!email.trim()) {
    errors.email = 'Introduceți adresa de email.';
  }
  if (!password) {
    errors.password = 'Introduceți parola.';
  }
  return errors;
};

/**
 * Login page: issues a JWT and returns the user to the page they wanted.
 *
 * @return The rendered page.
 */
export function LoginPage() {
  const { user, login, logoutReason } = useAuth();
  const location = useLocation();
  const [values, setValues] = useState<LoginRequest>({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState<LoginErrors>({});
  const loginMutation = useMutation({ mutationFn: login });

  if (user) {
    const from = (location.state as RedirectState | null)?.from;
    const target = from ? `${from.pathname}${from.search}` : null;
    return <Navigate to={target ?? homePathFor(user.role)} replace />;
  }

  const setField = (field: keyof LoginRequest, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validate(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length === 0) {
      loginMutation.mutate({
        email: values.email.trim(),
        password: values.password,
      });
    }
  };

  return (
    <AuthCard
      title="Autentificare"
      subtitle="Folosiți contul cu adresa de email instituțională USV."
    >
      <Box component="form" noValidate onSubmit={handleSubmit}>
        <Stack spacing={2}>
          {loginMutation.isError ? (
            <Alert severity="error">
              {getErrorMessage(loginMutation.error)}
            </Alert>
          ) : (
            logoutReason === 'expired' && (
              <Alert severity="info">
                Sesiunea a expirat. Autentificați-vă din nou.
              </Alert>
            )
          )}
          <TextField
            label="Email"
            type="email"
            autoComplete="username"
            autoFocus
            required
            value={values.email}
            onChange={(event) => setField('email', event.target.value)}
            error={Boolean(errors.email)}
            helperText={errors.email}
          />
          <PasswordField
            label="Parolă"
            autoComplete="current-password"
            required
            value={values.password}
            onChange={(event) => setField('password', event.target.value)}
            error={Boolean(errors.password)}
            helperText={errors.password}
          />
          <Button
            type="submit"
            variant="contained"
            size="large"
            loading={loginMutation.isPending}
          >
            Autentificare
          </Button>
          <Typography variant="body2" sx={{ textAlign: 'center' }}>
            Nu aveți cont?{' '}
            <Link component={RouterLink} to="/register">
              Creați un cont
            </Link>
          </Typography>
        </Stack>
      </Box>
    </AuthCard>
  );
}
