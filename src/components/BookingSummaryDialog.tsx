import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';

import type { TimeSlot } from '../types/schedule';
import { formatDate, formatInterval } from '../utils/date';

const NOTES_MAX_LENGTH = 500;

/** Props of {@link BookingSummaryDialog}. */
export interface BookingSummaryDialogProps {
  open: boolean;
  facilityName: string;
  date: string;
  slot: TimeSlot | null;
  isSubmitting: boolean;
  onCancel: () => void;
  onConfirm: (notes: string) => void;
}

/**
 * Shows the facility, day and interval before a booking request is sent.
 *
 * @param props The booking details and the callbacks.
 * @return The rendered dialog.
 */
export function BookingSummaryDialog({
  open,
  facilityName,
  date,
  slot,
  isSubmitting,
  onCancel,
  onConfirm,
}: BookingSummaryDialogProps) {
  const [notes, setNotes] = useState('');

  return (
    <Dialog
      open={open}
      onClose={isSubmitting ? undefined : onCancel}
      aria-labelledby="booking-summary-title"
      maxWidth="xs"
      fullWidth
    >
      <DialogTitle id="booking-summary-title">Confirmare rezervare</DialogTitle>
      <DialogContent>
        <Stack spacing={1}>
          <Typography>
            <strong>Facilitate:</strong> {facilityName}
          </Typography>
          <Typography>
            <strong>Data:</strong> {date && formatDate(date)}
          </Typography>
          <Typography>
            <strong>Interval:</strong>{' '}
            {slot && formatInterval(slot.startTime, slot.endTime)}
          </Typography>
          <TextField
            label="Observații (opțional)"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            multiline
            minRows={2}
            slotProps={{ htmlInput: { maxLength: NOTES_MAX_LENGTH } }}
            sx={{ mt: 1 }}
          />
          <Typography variant="body2" color="text.secondary">
            Cererea va fi trimisă administratorului și va avea statusul „În
            așteptare” până la aprobare.
          </Typography>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel} disabled={isSubmitting}>
          Renunță
        </Button>
        <Button
          variant="contained"
          onClick={() => onConfirm(notes.trim())}
          loading={isSubmitting}
        >
          Trimite cererea
        </Button>
      </DialogActions>
    </Dialog>
  );
}
