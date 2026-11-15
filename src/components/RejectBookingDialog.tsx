import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import TextField from '@mui/material/TextField';
import type { FormEvent } from 'react';
import { useState } from 'react';

/** Props of {@link RejectBookingDialog}. */
export interface RejectBookingDialogProps {
  open: boolean;
  isSubmitting: boolean;
  onCancel: () => void;
  onConfirm: (reason: string) => void;
}

/**
 * Asks the administrator for the reason a booking is rejected.
 *
 * @param props Dialog state and callbacks.
 * @return The rendered dialog.
 */
export function RejectBookingDialog({
  open,
  isSubmitting,
  onCancel,
  onConfirm,
}: RejectBookingDialogProps) {
  const [reason, setReason] = useState('');
  const [showError, setShowError] = useState(false);
  const trimmed = reason.trim();

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!trimmed) {
      setShowError(true);
      return;
    }
    onConfirm(trimmed);
  };

  return (
    <Dialog
      open={open}
      onClose={isSubmitting ? undefined : onCancel}
      aria-labelledby="reject-booking-title"
      maxWidth="xs"
      fullWidth
      slotProps={{ paper: { component: 'form', onSubmit: handleSubmit } }}
    >
      <DialogTitle id="reject-booking-title">Respingere cerere</DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          label="Motivul respingerii"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          error={showError && !trimmed}
          helperText={showError && !trimmed ? 'Motivul este obligatoriu.' : ' '}
          multiline
          minRows={2}
          fullWidth
          sx={{ mt: 1 }}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel} disabled={isSubmitting}>
          Renunță
        </Button>
        <Button
          type="submit"
          color="error"
          variant="contained"
          loading={isSubmitting}
        >
          Respinge
        </Button>
      </DialogActions>
    </Dialog>
  );
}
