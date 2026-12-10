import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import Card from '@mui/material/Card';
import MenuItem from '@mui/material/MenuItem';
import Skeleton from '@mui/material/Skeleton';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import { getErrorMessage } from '../api/httpClient';
import {
  AdminPageHeader,
  adminSelectSx,
} from '../components/admin/AdminPageHeader';
import { BookingRequestsTable } from '../components/admin/BookingRequestsTable';
import { EditBookingDialog } from '../components/EditBookingDialog';
import type { Notification } from '../components/NotificationSnackbar';
import { NotificationSnackbar } from '../components/NotificationSnackbar';
import { RejectBookingDialog } from '../components/RejectBookingDialog';
import {
  useBookings,
  useReviewBooking,
  useUpdateBooking,
} from '../hooks/useBookings';
import { useFacilities } from '../hooks/useFacilities';
import { BOOKING_STATUS_COLORS, COLORS, HEADING_FONT } from '../theme';
import type {
  Booking,
  BookingStatus,
  BookingStatusUpdate,
  BookingUpdate,
} from '../types/booking';
import {
  addDays,
  formatShortWeekdayDate,
  isIsoDate,
  startOfWeek,
  toIsoDate,
} from '../utils/date';

type Period = 'week' | 'nextWeek' | 'month' | 'upcoming' | 'all' | 'day';

const PERIOD_LABELS: Readonly<Record<Exclude<Period, 'day'>, string>> = {
  week: 'Săptămâna aceasta',
  nextWeek: 'Săptămâna viitoare',
  month: 'Luna aceasta',
  upcoming: 'Toate viitoare',
  all: 'Toate',
};

const PERIODS = Object.keys(PERIOD_LABELS) as Exclude<Period, 'day'>[];

/** The statuses that have a stat card (cancelled ones are not shown). */
const STAT_STATUSES: readonly BookingStatus[] = [
  'PENDING',
  'ACCEPTED',
  'REJECTED',
];

const STAT_LABELS: Readonly<Record<string, string>> = {
  PENDING: 'În așteptare',
  ACCEPTED: 'Acceptate',
  REJECTED: 'Respinse',
};

const ALL_FACILITIES = 'ALL';

const rangeOf = (
  period: Period,
  day: string | null,
): { from?: string; to?: string } => {
  const today = toIsoDate();
  const monday = startOfWeek(today);
  switch (period) {
    case 'day':
      return { from: day ?? today, to: day ?? today };
    case 'week':
      return { from: monday, to: addDays(monday, 6) };
    case 'nextWeek':
      return { from: addDays(monday, 7), to: addDays(monday, 13) };
    case 'month': {
      const first = `${today.slice(0, 8)}01`;
      const nextMonth = new Date(
        Number(today.slice(0, 4)),
        Number(today.slice(5, 7)),
        1,
      );
      return { from: first, to: addDays(toIsoDate(nextMonth), -1) };
    }
    case 'upcoming':
      return { from: today };
    case 'all':
      return {};
  }
};

const byPriority = (a: Booking, b: Booking): number =>
  Number(b.status === 'PENDING') - Number(a.status === 'PENDING') ||
  `${a.bookingDate} ${a.startTime}`.localeCompare(
    `${b.bookingDate} ${b.startTime}`,
  );

const StatSkeleton = () => (
  <Skeleton variant="rounded" height={89} sx={{ borderRadius: '14px' }} />
);

/**
 * "Cereri de rezervare": booking requests for administrators, filtered by
 * facility, period and status (all in the URL), with counts per status and
 * the accept, reject and move actions.
 *
 * @return The rendered page.
 */
export function AdminBookingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const dayParam = searchParams.get('date');
  const day = dayParam && isIsoDate(dayParam) ? dayParam : null;
  const periodParam = searchParams.get('period');
  const period: Period = day
    ? 'day'
    : (PERIODS.find((item) => item === periodParam) ?? 'week');
  const facilityParam = Number(searchParams.get('facility'));
  const facilityId =
    Number.isInteger(facilityParam) && facilityParam > 0
      ? facilityParam
      : undefined;
  const statusFilter = STAT_STATUSES.find(
    (status) => status === searchParams.get('status'),
  );
  const highlightId = Number(searchParams.get('highlight')) || undefined;

  const facilitiesQuery = useFacilities();
  const bookingsQuery = useBookings({ facilityId, ...rangeOf(period, day) });
  const reviewMutation = useReviewBooking();
  const updateMutation = useUpdateBooking();
  const [bookingToReject, setBookingToReject] = useState<Booking | null>(null);
  const [rejectKey, setRejectKey] = useState(0);
  const [bookingToEdit, setBookingToEdit] = useState<Booking | null>(null);
  const [editKey, setEditKey] = useState(0);
  const [notification, setNotification] = useState<Notification | null>(null);

  const shown = useMemo(
    () =>
      (bookingsQuery.data ?? [])
        .filter((booking) => booking.status !== 'CANCELLED')
        .sort(byPriority),
    [bookingsQuery.data],
  );
  const counts = useMemo(() => {
    const result: Record<string, number> = {
      PENDING: 0,
      ACCEPTED: 0,
      REJECTED: 0,
    };
    shown.forEach((booking) => {
      result[booking.status] += 1;
    });
    return result;
  }, [shown]);
  const visible = statusFilter
    ? shown.filter((booking) => booking.status === statusFilter)
    : shown;

  const updateParams = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) => {
      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }
    });
    next.delete('highlight');
    setSearchParams(next, { replace: true });
  };

  const notify = (severity: Notification['severity'], message: string) => {
    setNotification({ id: Date.now(), severity, message });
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

  const filters = (
    <>
      <TextField
        select
        value={facilityId ? String(facilityId) : ALL_FACILITIES}
        onChange={(event) =>
          updateParams({
            facility:
              event.target.value === ALL_FACILITIES ? null : event.target.value,
          })
        }
        slotProps={{ htmlInput: { 'aria-label': 'Facilitate' } }}
        sx={adminSelectSx}
      >
        <MenuItem value={ALL_FACILITIES}>Toate facilitățile</MenuItem>
        {(facilitiesQuery.data ?? []).map((facility) => (
          <MenuItem key={facility.id} value={String(facility.id)}>
            {facility.name}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        select
        value={period}
        onChange={(event) =>
          updateParams({
            period: event.target.value === 'week' ? null : event.target.value,
            date: null,
          })
        }
        slotProps={{ htmlInput: { 'aria-label': 'Perioadă' } }}
        sx={{ ...adminSelectSx, minWidth: 164 }}
      >
        {day && <MenuItem value="day">{formatShortWeekdayDate(day)}</MenuItem>}
        {PERIODS.map((item) => (
          <MenuItem key={item} value={item}>
            {PERIOD_LABELS[item]}
          </MenuItem>
        ))}
      </TextField>
    </>
  );

  const renderStats = () => (
    <Box
      sx={{
        mt: 2.5,
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, minmax(0, 1fr))' },
        gap: '14px',
      }}
    >
      {STAT_STATUSES.map((status) =>
        bookingsQuery.isPending ? (
          <StatSkeleton key={status} />
        ) : (
          <ButtonBase
            key={status}
            aria-pressed={statusFilter === status}
            onClick={() =>
              updateParams({ status: statusFilter === status ? null : status })
            }
            sx={{
              display: 'block',
              textAlign: 'left',
              height: 89,
              p: '18px',
              borderRadius: '14px',
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor:
                statusFilter === status ? 'primary.main' : COLORS.border,
              boxShadow:
                statusFilter === status ? `0 0 0 1px ${COLORS.border}` : 'none',
              fontFamily: 'inherit',
              '&.Mui-focusVisible': {
                outline: '2px solid',
                outlineColor: 'primary.main',
                outlineOffset: '2px',
              },
            }}
          >
            <Typography
              component="span"
              sx={{
                display: 'block',
                fontSize: 13,
                lineHeight: '16px',
                color: 'text.secondary',
              }}
            >
              {STAT_LABELS[status]}
            </Typography>
            <Typography
              component="span"
              sx={{
                display: 'block',
                mt: '6px',
                fontFamily: HEADING_FONT,
                fontWeight: 700,
                fontSize: 28,
                lineHeight: '35px',
                color: BOOKING_STATUS_COLORS[status].text,
              }}
            >
              {counts[status]}
            </Typography>
          </ButtonBase>
        ),
      )}
    </Box>
  );

  const renderTable = () => {
    if (bookingsQuery.isPending) {
      return (
        <Card variant="outlined" sx={{ p: 2.5 }} aria-busy>
          {[0, 1, 2, 3, 4].map((index) => (
            <Skeleton key={index} height={56} />
          ))}
        </Card>
      );
    }
    if (bookingsQuery.isError) {
      return (
        <Alert
          severity="error"
          action={
            <Button color="inherit" onClick={() => bookingsQuery.refetch()}>
              Reîncearcă
            </Button>
          }
        >
          {getErrorMessage(bookingsQuery.error)}
        </Alert>
      );
    }
    if (visible.length === 0) {
      return (
        <Card variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="text.secondary">
            Nicio cerere pentru filtrele alese.
          </Typography>
          <Button
            onClick={() => setSearchParams({}, { replace: true })}
            sx={{ mt: 1.5 }}
          >
            Resetează filtrele
          </Button>
        </Card>
      );
    }
    return (
      <BookingRequestsTable
        bookings={visible}
        highlightId={highlightId}
        acceptingId={
          reviewMutation.isPending &&
          reviewMutation.variables.input.status === 'ACCEPTED'
            ? reviewMutation.variables.id
            : undefined
        }
        isReviewing={reviewMutation.isPending}
        onAccept={(booking) =>
          review(
            booking,
            { status: 'ACCEPTED' },
            `Cererea lui ${booking.studentName} a fost acceptată.`,
          )
        }
        onReject={(booking) => {
          setBookingToReject(booking);
          setRejectKey((key) => key + 1);
        }}
        onEdit={(booking) => {
          updateMutation.reset();
          setBookingToEdit(booking);
          setEditKey((key) => key + 1);
        }}
      />
    );
  };

  return (
    <Box>
      <AdminPageHeader
        title="Cereri de rezervare"
        subtitle="Acceptă, respinge sau modifică cererile trimise de studenți."
        actions={filters}
      />
      {renderStats()}
      <Box sx={{ mt: 2.5 }}>{renderTable()}</Box>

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
    </Box>
  );
}
