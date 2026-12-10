import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import { useEffect, useMemo, useState } from 'react';
import {
  Link as RouterLink,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';

import { getErrorMessage } from '../api/httpClient';
import plusIcon from '../assets/icons/plus.svg';
import { BookingCard } from '../components/bookings/BookingCard';
import { ConfirmDialog } from '../components/ConfirmDialog';
import type { Notification } from '../components/NotificationSnackbar';
import { NotificationSnackbar } from '../components/NotificationSnackbar';
import { useBookings, useCancelBooking } from '../hooks/useBookings';
import { useNotifications } from '../hooks/useNotifications';
import { COLORS } from '../theme';
import type { Booking, BookingStatus } from '../types/booking';
import { BOOKING_STATUSES } from '../types/booking';
import { formatSpacedInterval, formatWeekdayDate } from '../utils/date';
import type { BookingsPageState } from './BookingConfirmPage';

const ALL = 'ALL';

type TabValue = BookingStatus | typeof ALL;

const TAB_LABELS: Readonly<Record<TabValue, string>> = {
  ALL: 'Toate',
  PENDING: 'În așteptare',
  ACCEPTED: 'Acceptate',
  REJECTED: 'Respinse',
  CANCELLED: 'Anulate',
};

const EMPTY_MESSAGES: Readonly<Record<TabValue, string>> = {
  ALL: 'Nu ai nicio rezervare încă.',
  PENDING: 'Nu ai cereri în așteptare.',
  ACCEPTED: 'Nu ai rezervări acceptate.',
  REJECTED: 'Nu ai cereri respinse.',
  CANCELLED: 'Nu ai rezervări anulate.',
};

const TABS: readonly TabValue[] = [ALL, ...BOOKING_STATUSES];

const parseTab = (value: string | null): TabValue =>
  BOOKING_STATUSES.find((status) => status === value) ?? ALL;

const startOf = (booking: Booking) =>
  new Date(`${booking.bookingDate}T${booking.startTime}`);

const endOf = (booking: Booking) =>
  new Date(`${booking.bookingDate}T${booking.endTime}`);

const isActive = (booking: Booking) =>
  booking.status === 'PENDING' || booking.status === 'ACCEPTED';

const canCancel = (booking: Booking): boolean =>
  isActive(booking) && startOf(booking) > new Date();

/**
 * Upcoming active bookings first (soonest first), then everything else
 * (most recent first).
 */
const sortBookings = (bookings: Booking[]): Booking[] => {
  const now = new Date();
  const isUpcoming = (booking: Booking) =>
    isActive(booking) && endOf(booking) > now;
  const upcoming = bookings
    .filter(isUpcoming)
    .sort((a, b) => startOf(a).getTime() - startOf(b).getTime());
  const rest = bookings
    .filter((booking) => !isUpcoming(booking))
    .sort((a, b) => startOf(b).getTime() - startOf(a).getTime());
  return [...upcoming, ...rest];
};

const tabSx = {
  minHeight: 44,
  minWidth: 0,
  px: '15px',
  py: 0,
  mr: '4px',
  fontSize: 14,
  fontWeight: 500,
  textTransform: 'none',
  color: 'text.secondary',
  '&.Mui-selected': { color: 'primary.main', fontWeight: 700 },
} as const;

const ListSkeleton = () => (
  <Stack spacing="12px" aria-busy>
    {[0, 1, 2].map((index) => (
      <Skeleton
        key={index}
        variant="rounded"
        height={102}
        sx={{ borderRadius: '16px' }}
      />
    ))}
  </Stack>
);

/**
 * "Rezervările mele": the student's bookings grouped by status in tabs
 * (`?status=`), with the option to cancel upcoming ones.
 *
 * @return The rendered page.
 */
export function MyBookingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = parseTab(searchParams.get('status'));
  const bookingsQuery = useBookings();
  const notificationsQuery = useNotifications();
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

  const bookings = useMemo(
    () => sortBookings(bookingsQuery.data ?? []),
    [bookingsQuery.data],
  );

  // Latest "moved by an administrator" notification of each booking.
  const modifiedAt = useMemo(() => {
    const moves = new Map<number, string>();
    (notificationsQuery.data ?? []).forEach((item) => {
      if (item.type !== 'BOOKING_MODIFIED' || item.bookingId === null) {
        return;
      }
      const previous = moves.get(item.bookingId);
      if (!previous || item.sentAt > previous) {
        moves.set(item.bookingId, item.sentAt);
      }
    });
    return moves;
  }, [notificationsQuery.data]);

  const counts = useMemo(() => {
    const result: Record<TabValue, number> = {
      ALL: bookings.length,
      PENDING: 0,
      ACCEPTED: 0,
      REJECTED: 0,
      CANCELLED: 0,
    };
    bookings.forEach((booking) => {
      result[booking.status] += 1;
    });
    return result;
  }, [bookings]);

  const visible =
    tab === ALL ? bookings : bookings.filter((item) => item.status === tab);

  const selectTab = (value: TabValue) => {
    setSearchParams(value === ALL ? {} : { status: value }, { replace: true });
  };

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

  const newBookingButton = (
    <Button
      component={RouterLink}
      to="/facilities"
      variant="contained"
      startIcon={
        <Box
          component="img"
          src={plusIcon}
          alt=""
          sx={{ width: 16, height: 16, display: 'block' }}
        />
      }
      sx={{
        height: 48,
        px: '20px',
        borderRadius: '12px',
        fontSize: 15,
        flexShrink: 0,
        '& .MuiButton-startIcon': { ml: 0, mr: 1 },
      }}
    >
      Rezervare nouă
    </Button>
  );

  const renderList = () => {
    if (bookingsQuery.isPending) {
      return <ListSkeleton />;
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
          <Typography color="text.secondary">{EMPTY_MESSAGES[tab]}</Typography>
          {tab === ALL && <Box sx={{ mt: 2 }}>{newBookingButton}</Box>}
        </Card>
      );
    }
    return (
      <Stack spacing="12px">
        {visible.map((booking) => (
          <BookingCard
            key={booking.id}
            booking={booking}
            modifiedAt={
              isActive(booking) ? (modifiedAt.get(booking.id) ?? null) : null
            }
            onCancel={
              canCancel(booking) ? () => setBookingToCancel(booking) : undefined
            }
          />
        ))}
      </Stack>
    );
  };

  return (
    <Box sx={{ maxWidth: 1136, mx: 'auto' }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{
          justifyContent: 'space-between',
          alignItems: { xs: 'stretch', sm: 'center' },
        }}
      >
        <Box>
          <Typography variant="h1">Rezervările mele</Typography>
          <Typography
            sx={{
              mt: '6px',
              fontSize: 15,
              lineHeight: '19px',
              color: 'text.secondary',
            }}
          >
            Urmărește statusul cererilor și anulează-le dacă nu mai poți veni.
          </Typography>
        </Box>
        {newBookingButton}
      </Stack>

      <Tabs
        value={tab}
        onChange={(_event, value: TabValue) => selectTab(value)}
        variant="scrollable"
        scrollButtons={false}
        aria-label="Filtrează după status"
        sx={{
          mt: 2.5,
          minHeight: 44,
          borderBottom: `1px solid ${COLORS.border}`,
          '& .MuiTabs-indicator': { height: 2 },
        }}
      >
        {TABS.map((value) => (
          <Tab
            key={value}
            value={value}
            label={
              bookingsQuery.isSuccess
                ? `${TAB_LABELS[value]} (${counts[value]})`
                : TAB_LABELS[value]
            }
            sx={tabSx}
          />
        ))}
      </Tabs>

      <Box sx={{ mt: 2.5 }} role="tabpanel" aria-label={TAB_LABELS[tab]}>
        {renderList()}
      </Box>

      <ConfirmDialog
        open={bookingToCancel !== null}
        title="Anulare rezervare"
        confirmLabel="Anulează rezervarea"
        isPending={cancelMutation.isPending}
        onCancel={() => setBookingToCancel(null)}
        onConfirm={handleCancelConfirm}
      >
        Anulezi rezervarea pentru{' '}
        <strong>{bookingToCancel?.facilityName}</strong>,{' '}
        {bookingToCancel && formatWeekdayDate(bookingToCancel.bookingDate)},{' '}
        {bookingToCancel &&
          formatSpacedInterval(
            bookingToCancel.startTime,
            bookingToCancel.endTime,
          )}
        ?
      </ConfirmDialog>
      <NotificationSnackbar
        notification={notification}
        onClose={() => setNotification(null)}
      />
    </Box>
  );
}
