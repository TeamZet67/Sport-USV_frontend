import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useMutation } from '@tanstack/react-query';
import type { FormEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import type { Location } from 'react-router-dom';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';

import { getErrorMessage } from '../api/httpClient';
import { homePathFor } from '../auth/authContext';
import { AuthLayout } from '../components/auth/AuthLayout';
import {
  FormField,
  formInputSx,
  UsvEmailNote,
} from '../components/auth/FormField';
import { PasswordField } from '../components/PasswordField';
import { useAuth } from '../hooks/useAuth';
import type { LoginRequest } from '../types/auth';

/** Contact shown while the API has no password reset. */
const SUPPORT_EMAIL = 'admin.sport@usv.ro';

/** Page an administrator lands on from the "panou de administrare" link. */
const ADMIN_HOME = '/admin/bookings';

interface LoginErrors {
  email?: string;
  password?: string;
}

/** Router state set by `AuthGuard` when it redirects to the login page. */
interface RedirectState {
  from?: Pick<Location, 'pathname' | 'search'>;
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

const inlineLinkSx = {
  fontSize: 13,
  fontWeight: 500,
  lineHeight: '16px',
  cursor: 'pointer',
  verticalAlign: 'baseline',
} as const;

/**
 * Login page: issues a JWT and returns the user to the page they wanted.
 *
 * @return The rendered page.
 */
export function LoginPage() {
  const { user, login, logoutReason } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [values, setValues] = useState<LoginRequest>({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState<LoginErrors>({});
  const [isResetDialogOpen, setResetDialogOpen] = useState(false);
  const loginMutation = useMutation({ mutationFn: login });
  const emailRef = useRef<HTMLInputElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const redirectState = location.state as RedirectState | null;
  const isAdminEntry = redirectState?.from?.pathname === ADMIN_HOME;

  useEffect(() => {
    if (loginMutation.isError) {
      errorRef.current?.focus();
    }
  }, [loginMutation.isError]);

  if (user) {
    const from = redirectState?.from;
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

  const enterAdminPanel = () => {
    navigate('/login', {
      replace: true,
      state: { from: { pathname: ADMIN_HOME, search: '' } },
    });
    emailRef.current?.focus();
  };

  return (
    <AuthLayout
      title="Bine ai revenit!"
      subtitle="Intră în cont ca să rezervi o facilitate."
    >
      <Box component="form" noValidate onSubmit={handleSubmit}>
        <Stack spacing={2.5}>
          {loginMutation.isError ? (
            <Alert severity="error" ref={errorRef} tabIndex={-1}>
              {getErrorMessage(loginMutation.error)}
            </Alert>
          ) : (
            logoutReason === 'expired' && (
              <Alert severity="info">
                Sesiunea a expirat. Autentificați-vă din nou.
              </Alert>
            )
          )}
          <FormField htmlFor="login-email" label="Email instituțional">
            <TextField
              id="login-email"
              inputRef={emailRef}
              type="email"
              autoComplete="username"
              autoFocus
              required
              fullWidth
              placeholder="prenume.nume@student.usv.ro"
              value={values.email}
              onChange={(event) => setField('email', event.target.value)}
              error={Boolean(errors.email)}
              helperText={errors.email}
              sx={formInputSx}
            />
          </FormField>
          <FormField
            htmlFor="login-password"
            label="Parolă"
            action={
              <Link
                component="button"
                type="button"
                onClick={() => setResetDialogOpen(true)}
                sx={inlineLinkSx}
              >
                Ai uitat parola?
              </Link>
            }
          >
            <PasswordField
              id="login-password"
              autoComplete="current-password"
              required
              fullWidth
              placeholder="Minim 8 caractere"
              value={values.password}
              onChange={(event) => setField('password', event.target.value)}
              error={Boolean(errors.password)}
              helperText={errors.password}
              sx={formInputSx}
            />
          </FormField>
          <Button
            type="submit"
            variant="contained"
            fullWidth
            loading={loginMutation.isPending}
            sx={{ height: 52, borderRadius: '12px', fontSize: 16 }}
          >
            Intră în cont
          </Button>
          <UsvEmailNote />
          <Typography
            sx={{
              fontSize: 13,
              color: 'text.secondary',
              textAlign: 'center',
            }}
          >
            {isAdminEntry ? (
              'Intră cu contul de administrator pentru panoul de administrare.'
            ) : (
              <>
                Ești administrator?{' '}
                <Link
                  component="button"
                  type="button"
                  onClick={enterAdminPanel}
                  sx={{ ...inlineLinkSx, fontWeight: 600 }}
                >
                  Intră în panoul de administrare
                </Link>
              </>
            )}
          </Typography>
        </Stack>
      </Box>
      <Dialog
        open={isResetDialogOpen}
        onClose={() => setResetDialogOpen(false)}
      >
        <DialogTitle>Ai uitat parola?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Pentru resetarea parolei, contactează administratorul la{' '}
            <Link href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</Link>.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResetDialogOpen(false)}>Am înțeles</Button>
        </DialogActions>
      </Dialog>
    </AuthLayout>
  );
}
