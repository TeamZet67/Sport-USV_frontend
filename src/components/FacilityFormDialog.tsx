import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControlLabel from '@mui/material/FormControlLabel';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import type { FormEvent } from 'react';
import { useState } from 'react';

import type { Facility, FacilityInput, FacilityType } from '../types/facility';
import { FACILITY_TYPE_LABELS, FACILITY_TYPES } from '../types/facility';

const NAME_MAX_LENGTH = 150;
const LOCATION_MAX_LENGTH = 255;
const IMAGE_URL_MAX_LENGTH = 500;
const MIN_CAPACITY = 1;
const MIN_SLOT_DURATION = 15;
const DEFAULT_SLOT_DURATION = 60;

/** Props of {@link FacilityFormDialog}. */
export interface FacilityFormDialogProps {
  open: boolean;
  /** Facility to edit; when missing the dialog creates a new facility. */
  facility?: Facility | null;
  isSubmitting: boolean;
  submitError?: string | null;
  onClose: () => void;
  onSubmit: (input: FacilityInput) => void;
}

interface FormValues {
  name: string;
  type: FacilityType;
  description: string;
  location: string;
  capacity: string;
  slotDurationMinutes: string;
  isActive: boolean;
  imageUrl: string;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

const toFormValues = (facility?: Facility | null): FormValues => ({
  name: facility?.name ?? '',
  type: facility?.type ?? 'SPORTS_FIELD',
  description: facility?.description ?? '',
  location: facility?.location ?? '',
  capacity: facility ? String(facility.capacity) : '',
  slotDurationMinutes: String(
    facility?.slotDurationMinutes ?? DEFAULT_SLOT_DURATION,
  ),
  isActive: facility?.isActive ?? true,
  imageUrl: facility?.imageUrl ?? '',
});

const isWholeNumber = (value: string): boolean => /^\d+$/.test(value.trim());

const validate = (values: FormValues): FormErrors => {
  const errors: FormErrors = {};
  const name = values.name.trim();
  if (!name) {
    errors.name = 'Numele este obligatoriu.';
  } else if (name.length > NAME_MAX_LENGTH) {
    errors.name = `Numele poate avea cel mult ${NAME_MAX_LENGTH} caractere.`;
  }
  if (values.location.trim().length > LOCATION_MAX_LENGTH) {
    errors.location = `Locația poate avea cel mult ${LOCATION_MAX_LENGTH} caractere.`;
  }
  if (
    !isWholeNumber(values.capacity) ||
    Number(values.capacity) < MIN_CAPACITY
  ) {
    errors.capacity = `Capacitatea trebuie să fie un număr întreg ≥ ${MIN_CAPACITY}.`;
  }
  if (
    !isWholeNumber(values.slotDurationMinutes) ||
    Number(values.slotDurationMinutes) < MIN_SLOT_DURATION
  ) {
    errors.slotDurationMinutes = `Durata trebuie să fie un număr întreg ≥ ${MIN_SLOT_DURATION} minute.`;
  }
  if (values.imageUrl.trim().length > IMAGE_URL_MAX_LENGTH) {
    errors.imageUrl = `URL-ul poate avea cel mult ${IMAGE_URL_MAX_LENGTH} caractere.`;
  }
  return errors;
};

const emptyToNull = (value: string): string | null => value.trim() || null;

const toInput = (values: FormValues): FacilityInput => ({
  name: values.name.trim(),
  type: values.type,
  description: emptyToNull(values.description),
  location: emptyToNull(values.location),
  capacity: Number(values.capacity),
  slotDurationMinutes: Number(values.slotDurationMinutes),
  isActive: values.isActive,
  imageUrl: emptyToNull(values.imageUrl),
});

/**
 * Dialog with the form used both to add and to edit a facility.
 *
 * Remount it (for example by changing its `key`) to reset the form.
 *
 * @param props Dialog state, the facility to edit and the callbacks.
 * @return The rendered dialog.
 */
export function FacilityFormDialog({
  open,
  facility,
  isSubmitting,
  submitError,
  onClose,
  onSubmit,
}: FacilityFormDialogProps) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const [values, setValues] = useState<FormValues>(() =>
    toFormValues(facility),
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const isEdit = Boolean(facility);

  const setField = <K extends keyof FormValues>(
    field: K,
    value: FormValues[K],
  ) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validate(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length === 0) {
      onSubmit(toInput(values));
    }
  };

  return (
    <Dialog
      open={open}
      onClose={isSubmitting ? undefined : onClose}
      fullScreen={fullScreen}
      fullWidth
      maxWidth="sm"
    >
      <Box
        component="form"
        noValidate
        onSubmit={handleSubmit}
        sx={{ display: 'contents' }}
      >
        <DialogTitle>
          {isEdit ? 'Editează facilitatea' : 'Adaugă facilitate'}
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            {submitError && <Alert severity="error">{submitError}</Alert>}
            <TextField
              label="Nume"
              required
              autoFocus
              value={values.name}
              onChange={(event) => setField('name', event.target.value)}
              error={Boolean(errors.name)}
              helperText={errors.name}
              slotProps={{ htmlInput: { maxLength: NAME_MAX_LENGTH } }}
            />
            <TextField
              select
              label="Tip"
              required
              value={values.type}
              onChange={(event) =>
                setField('type', event.target.value as FacilityType)
              }
            >
              {FACILITY_TYPES.map((type) => (
                <MenuItem key={type} value={type}>
                  {FACILITY_TYPE_LABELS[type]}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Descriere"
              multiline
              minRows={2}
              value={values.description}
              onChange={(event) => setField('description', event.target.value)}
            />
            <TextField
              label="Locație"
              value={values.location}
              onChange={(event) => setField('location', event.target.value)}
              error={Boolean(errors.location)}
              helperText={errors.location}
              slotProps={{ htmlInput: { maxLength: LOCATION_MAX_LENGTH } }}
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label="Capacitate (persoane)"
                required
                type="number"
                fullWidth
                value={values.capacity}
                onChange={(event) => setField('capacity', event.target.value)}
                error={Boolean(errors.capacity)}
                helperText={errors.capacity}
                slotProps={{ htmlInput: { min: MIN_CAPACITY, step: 1 } }}
              />
              <TextField
                label="Durată slot (minute)"
                required
                type="number"
                fullWidth
                value={values.slotDurationMinutes}
                onChange={(event) =>
                  setField('slotDurationMinutes', event.target.value)
                }
                error={Boolean(errors.slotDurationMinutes)}
                helperText={errors.slotDurationMinutes}
                slotProps={{ htmlInput: { min: MIN_SLOT_DURATION, step: 15 } }}
              />
            </Stack>
            <TextField
              label="URL imagine"
              type="url"
              value={values.imageUrl}
              onChange={(event) => setField('imageUrl', event.target.value)}
              error={Boolean(errors.imageUrl)}
              helperText={errors.imageUrl ?? 'Opțional'}
              slotProps={{ htmlInput: { maxLength: IMAGE_URL_MAX_LENGTH } }}
            />
            <FormControlLabel
              control={
                <Switch
                  checked={values.isActive}
                  onChange={(event) =>
                    setField('isActive', event.target.checked)
                  }
                />
              }
              label="Facilitate activă"
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={isSubmitting}>
            Anulează
          </Button>
          <Button type="submit" variant="contained" loading={isSubmitting}>
            {isEdit ? 'Salvează' : 'Adaugă'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
