import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Typography from '@mui/material/Typography';
import { useState } from 'react';

import type { Booking, BookingUpdate } from '../types/booking';
import type { TimeSlot } from '../types/schedule';
import { formatDate, formatInterval } from '../utils/date';
import { SlotPicker } from './SlotPicker';

/** Props of {@link EditBookingDialog}. */
export interface EditBookingDialogProps {
  booking: Booking | null;
  isSubmitting: boolean;
  onCancel: () => void;
  onSubmit: (input: BookingUpdate) => void;
}

/**
 * Lets the administrator move a booking to another free slot.
 *
 * @param props The booking to move and the callbacks.
 * @return The rendered dialog.
 */
export function EditBookingDialog({
  booking,
  isSubmitting,
  onCancel,
  onSubmit,
}: EditBookingDialogProps) {
  const [date, setDate] = useState(booking?.bookingDate ?? '');
  const [slot, setSlot] = useState<TimeSlot | null>(null);

  return (
    <Dialog
      open={booking !== null}
      onClose={isSubmitting ? undefined : onCancel}
      aria-labelledby="edit-booking-title"
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle id="edit-booking-title">Modificare rezervare</DialogTitle>
      <DialogContent>
        {booking && (
          <>
            <Typography variant="body2" sx={{ mb: 2 }}>
              {booking.studentName} · {booking.facilityName} · acum:{' '}
              {formatDate(booking.bookingDate)},{' '}
              {formatInterval(booking.startTime, booking.endTime)}
            </Typography>
            <SlotPicker
              facilityId={booking.facilityId}
              date={date}
              onDateChange={(value) => {
                setDate(value);
                setSlot(null);
              }}
              selectedStart={slot?.startTime}
              onSelect={setSlot}
            />
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel} disabled={isSubmitting}>
          Renunță
        </Button>
        <Button
          variant="contained"
          disabled={!slot}
          loading={isSubmitting}
          onClick={() =>
            slot &&
            onSubmit({
              bookingDate: date,
              startTime: slot.startTime,
              endTime: slot.endTime,
              notes: booking?.notes ?? null,
            })
          }
        >
          Salvează
        </Button>
      </DialogActions>
    </Dialog>
  );
}
