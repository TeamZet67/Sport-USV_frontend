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
import { Navigate, Link as RouterLink } from 'react-router-dom';

import { getErrorMessage } from '../api/httpClient';
import { homePathFor } from '../auth/authContext';
import { AuthCard } from '../components/AuthCard';
import { PasswordField } from '../components/PasswordField';
import { useAuth } from '../hooks/useAuth';
import type { RegisterRequest } from '../types/auth';
import { PASSWORD_MIN_LENGTH, USV_EMAIL_PATTERN } from '../types/auth';

const NAME_MAX_LENGTH = 100;
const PHONE_MAX_LENGTH = 20;
/** bcrypt only uses the first 72 bytes, so the backend rejects longer. */
const PASSWORD_MAX_BYTES = 72;

interface FormValues {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

const EMPTY_FORM: FormValues = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
};

const byteLength = (value: string): number =>
  new TextEncoder().encode(value).length;

const validate = (values: FormValues): FormErrors => {
  const errors: FormErrors = {};
  if (!values.firstName.trim()) {
    errors.firstName = 'Prenumele este obligatoriu.';
  }
  if (!values.lastName.trim()) {
    errors.lastName = 'Numele este obligatoriu.';
  }
  const email = values.email.trim();
  if (!email) {
    errors.email = 'Adresa de email este obligatorie.';
  } else if (!USV_EMAIL_PATTERN.test(email)) {
    errors.email = 'Folosiți o adresă @usv.ro sau @student.usv.ro.';
  }
  if (values.password.length < PASSWORD_MIN_LENGTH) {
    errors.password = `Parola trebuie să aibă cel puțin ${PASSWORD_MIN_LENGTH} caractere.`;
  } else if (byteLength(values.password) > PASSWORD_MAX_BYTES) {
    errors.password = 'Parola este prea lungă.';
  }
  if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Parolele nu coincid.';
  }
  return errors;
};

const toRequest = (values: FormValues): RegisterRequest => ({
  firstName: values.firstName.trim(),
  lastName: values.lastName.trim(),
  email: values.email.trim(),
  phone: values.phone.trim() || null,
  password: values.password,
});

/**
 * Registration page: creates a student account with a USV email and logs
 * the new user in.
 *
 * @return The rendered page.
 */
export function RegisterPage() {
  const { user, register } = useAuth();
  const [values, setValues] = useState<FormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const registerMutation = useMutation({ mutationFn: register });

  if (user) {
    return <Navigate to={homePathFor(user.role)} replace />;
  }

  const setField = (field: keyof FormValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validate(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length === 0) {
      registerMutation.mutate(toRequest(values));
    }
  };

  const fieldProps = (field: keyof FormValues) => ({
    value: values[field],
    onChange: (event: { target: { value: string } }) =>
      setField(field, event.target.value),
    error: Boolean(errors[field]),
    helperText: errors[field],
  });

  return (
    <AuthCard
      title="Creare cont"
      subtitle="Contul se poate crea doar cu adresa de email instituțională USV."
    >
      <Box component="form" noValidate onSubmit={handleSubmit}>
        <Stack spacing={2}>
          {registerMutation.isError && (
            <Alert severity="error">
              {getErrorMessage(registerMutation.error)}
            </Alert>
          )}
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              label="Prenume"
              autoComplete="given-name"
              autoFocus
              required
              fullWidth
              slotProps={{ htmlInput: { maxLength: NAME_MAX_LENGTH } }}
              {...fieldProps('firstName')}
            />
            <TextField
              label="Nume"
              autoComplete="family-name"
              required
              fullWidth
              slotProps={{ htmlInput: { maxLength: NAME_MAX_LENGTH } }}
              {...fieldProps('lastName')}
            />
          </Stack>
          <TextField
            label="Email instituțional"
            type="email"
            autoComplete="email"
            placeholder="prenume.nume@student.usv.ro"
            required
            {...fieldProps('email')}
          />
          <TextField
            label="Telefon"
            type="tel"
            autoComplete="tel"
            slotProps={{ htmlInput: { maxLength: PHONE_MAX_LENGTH } }}
            {...fieldProps('phone')}
            helperText={errors.phone ?? 'Opțional'}
          />
          <PasswordField
            label="Parolă"
            autoComplete="new-password"
            required
            {...fieldProps('password')}
            helperText={
              errors.password ?? `Minimum ${PASSWORD_MIN_LENGTH} caractere`
            }
          />
          <PasswordField
            label="Confirmare parolă"
            autoComplete="new-password"
            required
            {...fieldProps('confirmPassword')}
          />
          <Button
            type="submit"
            variant="contained"
            size="large"
            loading={registerMutation.isPending}
          >
            Creează contul
          </Button>
          <Typography variant="body2" sx={{ textAlign: 'center' }}>
            Aveți deja cont?{' '}
            <Link component={RouterLink} to="/login">
              Autentificați-vă
            </Link>
          </Typography>
        </Stack>
      </Box>
    </AuthCard>
  );
}
