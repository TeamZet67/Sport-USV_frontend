import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import CircularProgress from '@mui/material/CircularProgress';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { getErrorMessage } from '../api/httpClient';
import { BookingStatusChip } from '../components/BookingStatusChip';
import { ConfirmDialog } from '../components/ConfirmDialog';
import type { Notification } from '../components/NotificationSnackbar';
import { NotificationSnackbar } from '../components/NotificationSnackbar';
import { useBookings, useCancelBooking } from '../hooks/useBookings';
import type { Booking } from '../types/booking';
import { formatDate, formatInterval } from '../utils/date';
import type { BookingsPageState } from './BookingConfirmPage';

const canCancel = (booking: Booking): boolean =>
  (booking.status === 'PENDING' || booking.status === 'ACCEPTED') &&
  new Date(`${booking.bookingDate}T${booking.startTime}`) > new Date();

/**
 * "Rezervările mele": the student's bookings with their status and the
 * option to cancel upcoming ones.
 *
 * @return The rendered page.
 */
export function MyBookingsPage() {
  const bookingsQuery = useBookings();
  const cancelMutation = useCancelBooking();
  const [bookingToCancel, setBookingToCancel] = useState<Booking | null>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const notice = (location.state as BookingsPageState | null)?.notice;
  const [notification, setNotification] = useState<Notification | null>(() =>
    notice ? { id: Date.now(), severity: 'success', message: notice } : null,
  );

  // Show the notice once: drop it from the history entry so a reload or
  // going back does not show it again.
  useEffect(() => {
    if (notice) {
      navigate(location.pathname + location.search, {
        replace: true,
        state: null,
      });
    }
  }, [notice, navigate, location.pathname, location.search]);

  const handleCancelConfirm = () => {
    if (!bookingToCancel) {
      return;
    }
    cancelMutation.mutate(bookingToCancel.id, {
      onSuccess: () => {
        setNotification({
          id: Date.now(),
          severity: 'success',
          message: 'Rezervarea a fost anulată.',
        });
      },
      onError: (error) => {
        setNotification({
          id: Date.now(),
          severity: 'error',
          message: getErrorMessage(error),
        });
      },
      onSettled: () => setBookingToCancel(null),
    });
  };

  const renderContent = () => {
    if (bookingsQuery.isPending) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress aria-label="Se încarcă rezervările" />
        </Box>
      );
    }
    if (bookingsQuery.isError) {
      return (
        <Alert severity="error">{getErrorMessage(bookingsQuery.error)}</Alert>
      );
    }
    if (bookingsQuery.data.length === 0) {
      return (
        <Paper variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="text.secondary">
            Nu aveți rezervări. Alegeți o facilitate pentru a face o cerere.
          </Typography>
        </Paper>
      );
    }
    return (
      <Stack spacing={2}>
        {bookingsQuery.data.map((booking) => (
          <Card key={booking.id} variant="outlined">
            <CardContent>
              <Stack
                direction="row"
                spacing={1}
                sx={{ justifyContent: 'space-between', alignItems: 'start' }}
              >
                <Typography variant="subtitle1" component="h2">
                  {booking.facilityName}
                </Typography>
                <BookingStatusChip status={booking.status} />
              </Stack>
              <Typography variant="body2" color="text.secondary">
                {formatDate(booking.bookingDate)} ·{' '}
                {formatInterval(booking.startTime, booking.endTime)}
              </Typography>
              {booking.notes && (
                <Typography variant="body2" sx={{ mt: 1 }}>
                  {booking.notes}
                </Typography>
              )}
              {booking.status === 'REJECTED' && booking.rejectionReason && (
                <Alert severity="error" sx={{ mt: 1 }}>
                  Motivul respingerii: {booking.rejectionReason}
                </Alert>
              )}
            </CardContent>
            {canCancel(booking) && (
              <CardActions sx={{ justifyContent: 'flex-end' }}>
                <Button
                  color="error"
                  onClick={() => setBookingToCancel(booking)}
                >
                  Anulează
                </Button>
              </CardActions>
            )}
          </Card>
        ))}
      </Stack>
    );
  };

  return (
    <Stack spacing={3}>
      <Typography variant="h5" component="h1">
        Rezervările mele
      </Typography>
      {renderContent()}
      <ConfirmDialog
        open={bookingToCancel !== null}
        title="Anulare rezervare"
        confirmLabel="Anulează rezervarea"
        isPending={cancelMutation.isPending}
        onCancel={() => setBookingToCancel(null)}
        onConfirm={handleCancelConfirm}
      >
        Sigur doriți să anulați rezervarea pentru{' '}
        <strong>{bookingToCancel?.facilityName}</strong> din{' '}
        {bookingToCancel && formatDate(bookingToCancel.bookingDate)},{' '}
        {bookingToCancel &&
          formatInterval(bookingToCancel.startTime, bookingToCancel.endTime)}
        ?
      </ConfirmDialog>
      <NotificationSnackbar
        notification={notification}
        onClose={() => setNotification(null)}
      />
    </Stack>
  );
}
