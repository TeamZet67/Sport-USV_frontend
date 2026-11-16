import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { useMutation } from '@tanstack/react-query';
import type { FormEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import { Navigate } from 'react-router-dom';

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

/** Fields in the order they appear in the form. */
const FIELD_ORDER: readonly (keyof FormValues)[] = [
  'firstName',
  'lastName',
  'email',
  'phone',
  'password',
  'confirmPassword',
];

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
  const errorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (registerMutation.isError) {
      errorRef.current?.focus();
    }
  }, [registerMutation.isError]);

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
    const firstInvalid = FIELD_ORDER.find((field) => validationErrors[field]);
    if (firstInvalid) {
      // The form scrolls inside the card, so bring the first error into view.
      document.getElementById(`register-${firstInvalid}`)?.focus();
    } else {
      registerMutation.mutate(toRequest(values));
    }
  };

  const fieldProps = (field: keyof FormValues) => ({
    id: `register-${field}`,
    value: values[field],
    onChange: (event: { target: { value: string } }) =>
      setField(field, event.target.value),
    error: Boolean(errors[field]),
    helperText: errors[field],
    fullWidth: true,
    sx: formInputSx,
  });

  return (
    <AuthLayout
      title="Creează-ți contul"
      subtitle="Durează mai puțin de un minut."
    >
      <Box component="form" noValidate onSubmit={handleSubmit}>
        <Stack spacing={2.5}>
          {registerMutation.isError && (
            <Alert severity="error" ref={errorRef} tabIndex={-1}>
              {getErrorMessage(registerMutation.error)}
            </Alert>
          )}
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <FormField htmlFor="register-firstName" label="Prenume">
              <TextField
                autoComplete="given-name"
                autoFocus
                required
                slotProps={{ htmlInput: { maxLength: NAME_MAX_LENGTH } }}
                {...fieldProps('firstName')}
              />
            </FormField>
            <FormField htmlFor="register-lastName" label="Nume">
              <TextField
                autoComplete="family-name"
                required
                slotProps={{ htmlInput: { maxLength: NAME_MAX_LENGTH } }}
                {...fieldProps('lastName')}
              />
            </FormField>
          </Stack>
          <FormField htmlFor="register-email" label="Email instituțional">
            <TextField
              type="email"
              autoComplete="email"
              placeholder="prenume.nume@student.usv.ro"
              required
              {...fieldProps('email')}
            />
          </FormField>
          <FormField htmlFor="register-phone" label="Telefon (opțional)">
            <TextField
              type="tel"
              autoComplete="tel"
              placeholder="07xx xxx xxx"
              slotProps={{ htmlInput: { maxLength: PHONE_MAX_LENGTH } }}
              {...fieldProps('phone')}
            />
          </FormField>
          <FormField htmlFor="register-password" label="Parolă">
            <PasswordField
              autoComplete="new-password"
              placeholder={`Minim ${PASSWORD_MIN_LENGTH} caractere`}
              required
              {...fieldProps('password')}
            />
          </FormField>
          <FormField
            htmlFor="register-confirmPassword"
            label="Confirmare parolă"
          >
            <PasswordField
              autoComplete="new-password"
              placeholder="Repetă parola"
              required
              {...fieldProps('confirmPassword')}
            />
          </FormField>
          <UsvEmailNote />
          <Button
            type="submit"
            variant="contained"
            fullWidth
            loading={registerMutation.isPending}
            sx={{ height: 52, borderRadius: '12px', fontSize: 16 }}
          >
            Creează contul
          </Button>
        </Stack>
      </Box>
    </AuthLayout>
  );
}
