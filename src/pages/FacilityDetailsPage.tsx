import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Link from '@mui/material/Link';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { isAxiosError } from 'axios';
import { useState } from 'react';
import {
  Link as RouterLink,
  useLocation,
  useParams,
  useSearchParams,
} from 'react-router-dom';

import { getErrorMessage } from '../api/httpClient';
import { homePathFor } from '../auth/authContext';
import { BookingSummaryDialog } from '../components/BookingSummaryDialog';
import { FacilitySummaryCard } from '../components/calendar/FacilitySummaryCard';
import type { ChosenSlot } from '../components/calendar/SelectedSlotCard';
import {
  SelectedSlotBar,
  SelectedSlotCard,
} from '../components/calendar/SelectedSlotCard';
import type {
  CalendarDay,
  SlotSelection,
} from '../components/calendar/WeekCalendar';
import {
  CalendarLegend,
  WeekCalendar,
  WeekNavigation,
} from '../components/calendar/WeekCalendar';
import type { Notification } from '../components/NotificationSnackbar';
import { NotificationSnackbar } from '../components/NotificationSnackbar';
import { ScheduleFormDialog } from '../components/ScheduleFormDialog';
import { useAuth } from '../hooks/useAuth';
import { useCreateBooking } from '../hooks/useBookings';
import { useFacility } from '../hooks/useFacilities';
import {
  useReplaceSchedules,
  useSchedules,
  useWeekAvailability,
} from '../hooks/useSchedules';
import { COLORS } from '../theme';
import type { Schedule, ScheduleInput } from '../types/schedule';
import {
  addDays,
  formatSpacedInterval,
  isIsoDate,
  startOfWeek,
  toIsoDate,
  weekdayIndex,
} from '../utils/date';

/** Router state passed by the links that open this page. */
export interface FacilityDetailsState {
  /** Path and query of the catalog the user came from. */
  from?: string;
}

const SLOT_PATTERN = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})$/;

const parseWeek = (value: string | null, currentMonday: string): string => {
  if (!value || !isIsoDate(value)) {
    return currentMonday;
  }
  const monday = startOfWeek(value);
  return monday < currentMonday ? currentMonday : monday;
};

const parseSlot = (value: string | null): SlotSelection | null => {
  const match = value ? SLOT_PATTERN.exec(value) : null;
  return match && isIsoDate(match[1])
    ? { date: match[1], startTime: match[2] }
    : null;
};

const hoursOn = (
  schedules: Schedule[] | undefined,
  date: string,
): string | null | undefined => {
  if (!schedules) {
    return undefined;
  }
  const schedule = schedules.find(
    (item) => item.dayOfWeek === weekdayIndex(date) + 1,
  );
  return schedule
    ? formatSpacedInterval(schedule.openTime, schedule.closeTime)
    : null;
};

const mainCardSx = { p: { xs: 2, sm: '22px' } } as const;

const twoColumnsSx = {
  display: 'grid',
  gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) 280px' },
  gap: 3,
  alignItems: 'start',
} as const;

const PageSkeleton = () => (
  <Box aria-busy>
    <Skeleton width={180} sx={{ mb: '18px' }} />
    <Box sx={twoColumnsSx}>
      <Skeleton variant="rounded" height={560} sx={{ borderRadius: '16px' }} />
      <Stack spacing={2}>
        <Skeleton
          variant="rounded"
          height={210}
          sx={{ borderRadius: '16px' }}
        />
        <Skeleton
          variant="rounded"
          height={160}
          sx={{ borderRadius: '16px' }}
        />
      </Stack>
    </Box>
  </Box>
);

/**
 * "Alege intervalul": a week calendar of a facility's slots with the
 * facility card and the selected interval beside it. The week and the
 * selected slot live in the URL (`?week=` and `?slot=`).
 *
 * @return The rendered page.
 */
export function FacilityDetailsPage() {
  const facilityId = Number(useParams().facilityId);
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const theme = useTheme();
  const isNarrow = useMediaQuery(theme.breakpoints.down('md'));
  const { user, isAdmin } = useAuth();

  const today = toIsoDate();
  const currentMonday = startOfWeek(today);
  const monday = parseWeek(searchParams.get('week'), currentMonday);
  const requestedSlot = parseSlot(searchParams.get('slot'));
  const [previousMonday, setPreviousMonday] = useState<string | null>(null);

  const facilityQuery = useFacility(facilityId);
  const schedulesQuery = useSchedules(facilityId);
  const isActive = facilityQuery.data?.isActive ?? false;
  const week = useWeekAvailability(
    facilityId,
    monday,
    previousMonday,
    isActive,
  );

  const createMutation = useCreateBooking();
  const scheduleMutation = useReplaceSchedules(facilityId);
  const [summary, setSummary] = useState({ open: false, key: 0 });
  const [scheduleDialog, setScheduleDialog] = useState({
    open: false,
    key: 0,
  });
  const [notification, setNotification] = useState<Notification | null>(null);

  const days: CalendarDay[] = week.dates.map((date, index) => {
    const availability = week.days[index];
    return {
      date: availability?.date ?? date,
      slots: availability?.slots,
    };
  });

  // A slot from the URL counts only when it is free in the loaded week.
  const chosen: ChosenSlot | null = (() => {
    if (!requestedSlot || week.isPending || week.isPlaceholderData) {
      return null;
    }
    const day = days.find((item) => item.date === requestedSlot.date);
    const slot = day?.slots?.find(
      (item) =>
        item.startTime.slice(0, 5) === requestedSlot.startTime &&
        item.available,
    );
    return slot ? { date: requestedSlot.date, slot } : null;
  })();
  const selection: SlotSelection | null = chosen
    ? { date: chosen.date, startTime: requestedSlot?.startTime ?? '' }
    : null;

  const updateParams = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) => {
      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }
    });
    setSearchParams(next, { replace: true, state: location.state });
  };

  const goToWeek = (target: string) => {
    setPreviousMonday(monday);
    updateParams({
      week: target === currentMonday ? null : target,
      slot: null,
    });
  };

  const handleSelect = (next: SlotSelection | null) => {
    updateParams({ slot: next ? `${next.date}T${next.startTime}` : null });
  };

  const openSummary = () => {
    createMutation.reset();
    setSummary((current) => ({ open: true, key: current.key + 1 }));
  };

  const closeSummary = () =>
    setSummary((current) => ({ ...current, open: false }));

  const handleConfirm = (notes: string) => {
    if (!chosen) {
      return;
    }
    createMutation.mutate(
      {
        facilityId,
        bookingDate: chosen.date,
        startTime: chosen.slot.startTime,
        endTime: chosen.slot.endTime,
        notes: notes || null,
      },
      {
        onSuccess: () => {
          updateParams({ slot: null });
          setNotification({
            id: Date.now(),
            severity: 'success',
            message: 'Cererea a fost trimisă. O găsiți în „Rezervările mele”.',
          });
        },
        onError: (error) => {
          if (isAxiosError(error) && error.response?.status === 409) {
            updateParams({ slot: null });
          }
          setNotification({
            id: Date.now(),
            severity: 'error',
            message: getErrorMessage(error),
          });
        },
        onSettled: closeSummary,
      },
    );
  };

  const closeScheduleDialog = () => {
    setScheduleDialog((current) => ({ ...current, open: false }));
  };

  const handleScheduleSubmit = (items: ScheduleInput[]) => {
    scheduleMutation.mutate(items, {
      onSuccess: () => {
        closeScheduleDialog();
        setNotification({
          id: Date.now(),
          severity: 'success',
          message: 'Programul a fost actualizat.',
        });
      },
      onError: (error) => {
        setNotification({
          id: Date.now(),
          severity: 'error',
          message: getErrorMessage(error),
        });
      },
    });
  };

  const openScheduleDialog = () => {
    scheduleMutation.reset();
    setScheduleDialog((current) => ({ open: true, key: current.key + 1 }));
  };

  if (facilityQuery.isPending) {
    return <PageSkeleton />;
  }
  if (facilityQuery.isError) {
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" onClick={() => facilityQuery.refetch()}>
            Reîncearcă
          </Button>
        }
      >
        {getErrorMessage(facilityQuery.error)}
      </Alert>
    );
  }

  const facility = facilityQuery.data;
  const state = location.state as FacilityDetailsState | null;
  const catalogPath =
    state?.from ?? (user ? homePathFor(user.role) : '/facilities');
  const isWeekFull =
    !week.isPending &&
    !week.isPlaceholderData &&
    !week.isError &&
    days.every((day) => !day.slots?.some((slot) => slot.available));

  const facilityCard = (
    <FacilitySummaryCard
      facility={facility}
      hours={hoursOn(schedulesQuery.data, chosen?.date ?? today)}
      compact={isNarrow}
      onEditSchedule={
        isAdmin && schedulesQuery.isSuccess ? openScheduleDialog : undefined
      }
    />
  );

  const renderCalendarBody = () => {
    if (!facility.isActive) {
      return (
        <Box sx={{ py: 6, textAlign: 'center' }}>
          <Typography color="text.secondary">
            Facilitatea este închisă momentan (mentenanță).
          </Typography>
          <Button component={RouterLink} to={catalogPath} sx={{ mt: 1.5 }}>
            Înapoi la facilități
          </Button>
        </Box>
      );
    }
    if (week.isError) {
      return (
        <Alert
          severity="error"
          sx={{ mt: 2 }}
          action={
            <Button color="inherit" onClick={week.refetch}>
              Reîncearcă
            </Button>
          }
        >
          {getErrorMessage(week.error)}
        </Alert>
      );
    }
    return (
      <>
        <Box sx={{ mt: 2 }}>
          <CalendarLegend />
        </Box>
        {isWeekFull && (
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1}
            sx={{
              mt: 2,
              px: 2,
              py: 1.25,
              borderRadius: '10px',
              bgcolor: COLORS.navActive,
              alignItems: { sm: 'center' },
              justifyContent: 'space-between',
            }}
          >
            <Typography sx={{ fontSize: 13, color: COLORS.textMuted }}>
              Nu mai sunt intervale libere în această săptămână.
            </Typography>
            <Button
              size="small"
              onClick={() => goToWeek(addDays(monday, 7))}
              sx={{ alignSelf: { xs: 'start', sm: 'auto' } }}
            >
              Săptămâna următoare →
            </Button>
          </Stack>
        )}
        <Box sx={{ mt: 2 }}>
          <WeekCalendar
            key={monday}
            days={days}
            selected={selection}
            today={today}
            disabled={week.isPlaceholderData}
            onSelect={handleSelect}
          />
        </Box>
      </>
    );
  };

  return (
    <Box sx={{ pb: isNarrow && chosen ? 10 : 0 }}>
      <Breadcrumbs
        separator="›"
        aria-label="Navigare"
        sx={{
          mb: '18px',
          fontSize: 13,
          '& .MuiBreadcrumbs-separator': { mx: '7px', color: 'text.secondary' },
        }}
      >
        <Link
          component={RouterLink}
          to={catalogPath}
          underline="hover"
          sx={{ fontWeight: 500, fontSize: 13 }}
        >
          Facilități
        </Link>
        <Typography
          aria-current="page"
          sx={{ fontSize: 13, color: 'text.secondary' }}
        >
          {facility.name}
        </Typography>
      </Breadcrumbs>

      <Box sx={twoColumnsSx}>
        {isNarrow && facilityCard}
        <Card component="section" variant="outlined" sx={mainCardSx}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            sx={{
              justifyContent: 'space-between',
              alignItems: { xs: 'start', sm: 'center' },
            }}
          >
            <Typography
              variant="h1"
              sx={{ fontSize: 24, lineHeight: '30px', letterSpacing: 0 }}
            >
              Alege intervalul
            </Typography>
            {facility.isActive && (
              <WeekNavigation
                monday={monday}
                canGoBack={monday > currentMonday}
                onPrevious={() => goToWeek(addDays(monday, -7))}
                onNext={() => goToWeek(addDays(monday, 7))}
              />
            )}
          </Stack>
          {renderCalendarBody()}
        </Card>

        {!isNarrow && (
          <Stack
            component="aside"
            spacing={2}
            sx={{ position: 'sticky', top: 96 }}
          >
            {facilityCard}
            {facility.isActive && (
              <SelectedSlotCard chosen={chosen} onContinue={openSummary} />
            )}
          </Stack>
        )}
      </Box>

      {isNarrow && chosen && (
        <SelectedSlotBar chosen={chosen} onContinue={openSummary} />
      )}

      <BookingSummaryDialog
        key={`summary-${summary.key}`}
        open={summary.open && chosen !== null}
        facilityName={facility.name}
        date={chosen?.date ?? ''}
        slot={chosen?.slot ?? null}
        isSubmitting={createMutation.isPending}
        onCancel={closeSummary}
        onConfirm={handleConfirm}
      />
      <ScheduleFormDialog
        key={`schedule-${scheduleDialog.key}`}
        open={scheduleDialog.open}
        schedules={schedulesQuery.data ?? []}
        isSubmitting={scheduleMutation.isPending}
        onClose={closeScheduleDialog}
        onSubmit={handleScheduleSubmit}
      />
      <NotificationSnackbar
        notification={notification}
        onClose={() => setNotification(null)}
      />
    </Box>
  );
}
