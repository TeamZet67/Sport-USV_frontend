import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import { getErrorMessage } from '../api/httpClient';
import { BookingStatusChip } from '../components/BookingStatusChip';
import { EditBookingDialog } from '../components/EditBookingDialog';
import type { Notification } from '../components/NotificationSnackbar';
import { NotificationSnackbar } from '../components/NotificationSnackbar';
import { RejectBookingDialog } from '../components/RejectBookingDialog';
import {
  useBookings,
  useReviewBooking,
  useUpdateBooking,
} from '../hooks/useBookings';
import type {
  Booking,
  BookingStatus,
  BookingStatusUpdate,
  BookingUpdate,
} from '../types/booking';
import { BOOKING_STATUS_LABELS, BOOKING_STATUSES } from '../types/booking';
import { formatDate, formatInterval } from '../utils/date';

const ALL_STATUSES = 'ALL';
const DEFAULT_STATUS: BookingStatus = 'PENDING';

const parseStatus = (value: string | null): BookingStatus | undefined => {
  if (value === ALL_STATUSES) {
    return undefined;
  }
  return BOOKING_STATUSES.find((status) => status === value) ?? DEFAULT_STATUS;
};

/**
 * Administrator dashboard for booking requests: filter by status, accept
 * or reject pending requests and move active bookings.
 *
 * @return The rendered page.
 */
export function AdminBookingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const statusFilter = parseStatus(searchParams.get('status'));
  const bookingsQuery = useBookings({ status: statusFilter });
  const reviewMutation = useReviewBooking();
  const [bookingToReject, setBookingToReject] = useState<Booking | null>(null);
  const [rejectKey, setRejectKey] = useState(0);
  const updateMutation = useUpdateBooking();
  const [bookingToEdit, setBookingToEdit] = useState<Booking | null>(null);
  const [editKey, setEditKey] = useState(0);
  const [notification, setNotification] = useState<Notification | null>(null);

  const notify = (severity: Notification['severity'], message: string) => {
    setNotification((current) => ({
      id: (current?.id ?? 0) + 1,
      severity,
      message,
    }));
  };

  const review = (
    booking: Booking,
    input: BookingStatusUpdate,
    successMessage: string,
  ) => {
    reviewMutation.mutate(
      { id: booking.id, input },
      {
        onSuccess: () => notify('success', successMessage),
        onError: (error) => notify('error', getErrorMessage(error)),
        onSettled: () => setBookingToReject(null),
      },
    );
  };

  const openRejectDialog = (booking: Booking) => {
    setBookingToReject(booking);
    setRejectKey((key) => key + 1);
  };

  const handleEditSubmit = (input: BookingUpdate) => {
    if (!bookingToEdit) {
      return;
    }
    updateMutation.mutate(
      { id: bookingToEdit.id, input },
      {
        onSuccess: () =>
          notify(
            'success',
            'Rezervarea a fost modificată, iar studentul a fost notificat.',
          ),
        onError: (error) => notify('error', getErrorMessage(error)),
        onSettled: () => setBookingToEdit(null),
      },
    );
  };

  const renderActions = (booking: Booking) => {
    const isActive =
      booking.status === 'PENDING' || booking.status === 'ACCEPTED';
    if (!isActive) {
      return null;
    }
    return (
      <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end' }}>
        <Button
          size="small"
          onClick={() => {
            setBookingToEdit(booking);
            setEditKey((key) => key + 1);
          }}
        >
          Modifică
        </Button>
        {booking.status === 'PENDING' && (
          <>
            <Button
              size="small"
              variant="contained"
              color="success"
              disabled={reviewMutation.isPending}
              onClick={() =>
                review(
                  booking,
                  { status: 'ACCEPTED' },
                  `Cererea lui ${booking.studentName} a fost acceptată.`,
                )
              }
            >
              Acceptă
            </Button>
            <Button
              size="small"
              variant="outlined"
              color="error"
              disabled={reviewMutation.isPending}
              onClick={() => openRejectDialog(booking)}
            >
              Respinge
            </Button>
          </>
        )}
      </Stack>
    );
  };

  const renderContent = () => {
    if (bookingsQuery.isPending) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress aria-label="Se încarcă cererile" />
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
            {statusFilter === 'PENDING'
              ? 'Nu există cereri în așteptare.'
              : 'Nu există rezervări.'}
          </Typography>
        </Paper>
      );
    }
    return (
      <TableContainer component={Paper} variant="outlined">
        <Table aria-label="Cereri de rezervare" sx={{ minWidth: 720 }}>
          <TableHead>
            <TableRow>
              <TableCell>Student</TableCell>
              <TableCell>Facilitate</TableCell>
              <TableCell>Data</TableCell>
              <TableCell>Interval</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Acțiuni</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {bookingsQuery.data.map((booking) => (
              <TableRow key={booking.id} hover>
                <TableCell>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {booking.studentName}
                  </Typography>
                  {booking.notes && (
                    <Typography variant="caption" color="text.secondary">
                      {booking.notes}
                    </Typography>
                  )}
                </TableCell>
                <TableCell>{booking.facilityName}</TableCell>
                <TableCell>{formatDate(booking.bookingDate)}</TableCell>
                <TableCell>
                  {formatInterval(booking.startTime, booking.endTime)}
                </TableCell>
                <TableCell>
                  <BookingStatusChip status={booking.status} />
                </TableCell>
                <TableCell align="right">{renderActions(booking)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    );
  };

  return (
    <Stack spacing={3}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{
          justifyContent: 'space-between',
          alignItems: { xs: 'stretch', sm: 'center' },
        }}
      >
        <Typography variant="h5" component="h1">
          Cereri de rezervare
        </Typography>
        <TextField
          select
          size="small"
          label="Status"
          value={statusFilter ?? ALL_STATUSES}
          onChange={(event) => setSearchParams({ status: event.target.value })}
          sx={{ minWidth: { sm: 220 } }}
        >
          <MenuItem value={ALL_STATUSES}>Toate</MenuItem>
          {BOOKING_STATUSES.map((status) => (
            <MenuItem key={status} value={status}>
              {BOOKING_STATUS_LABELS[status]}
            </MenuItem>
          ))}
        </TextField>
      </Stack>
      {renderContent()}
      <RejectBookingDialog
        key={`reject-${rejectKey}`}
        open={bookingToReject !== null}
        isSubmitting={reviewMutation.isPending}
        onCancel={() => setBookingToReject(null)}
        onConfirm={(reason) => {
          if (bookingToReject) {
            review(
              bookingToReject,
              { status: 'REJECTED', rejectionReason: reason },
              `Cererea lui ${bookingToReject.studentName} a fost respinsă.`,
            );
          }
        }}
      />
      <EditBookingDialog
        key={`edit-${editKey}`}
        booking={bookingToEdit}
        isSubmitting={updateMutation.isPending}
        onCancel={() => setBookingToEdit(null)}
        onSubmit={handleEditSubmit}
      />
      <NotificationSnackbar
        notification={notification}
        onClose={() => setNotification(null)}
      />
    </Stack>
  );
}
