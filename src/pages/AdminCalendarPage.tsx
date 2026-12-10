import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { useQueries } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import { getErrorMessage } from '../api/httpClient';
import { getAvailability, getSchedules } from '../api/scheduleApi';
import {
  AdminPageHeader,
  adminSelectSx,
} from '../components/admin/AdminPageHeader';
import type { CellRef } from '../components/admin/MasterGrid';
import { MasterGrid } from '../components/admin/MasterGrid';
import type { MasterColumn } from '../components/admin/masterCells';
import {
  buildCells,
  occupancyOf,
  slotsFromSchedule,
} from '../components/admin/masterCells';
import {
  MasterLegendCard,
  OccupancyCard,
  SlotDetailsCard,
} from '../components/admin/MasterSidebar';
import type { Notification } from '../components/NotificationSnackbar';
import { NotificationSnackbar } from '../components/NotificationSnackbar';
import { RejectBookingDialog } from '../components/RejectBookingDialog';
import { useBookings, useReviewBooking } from '../hooks/useBookings';
import { useFacilities } from '../hooks/useFacilities';
import { scheduleKeys } from '../hooks/useSchedules';
import { COLORS } from '../theme';
import type { Booking } from '../types/booking';
import type { Facility } from '../types/facility';
import {
  addDays,
  formatMediumDate,
  formatWeekRange,
  isIsoDate,
  SHORT_WEEKDAYS,
  startOfWeek,
  toIsoDate,
  weekdayIndex,
} from '../utils/date';

type View = 'day' | 'week';

const REFRESH_MS = 60_000;
const CELL_PATTERN = /^(.+)@(\d{2}:\d{2})$/;

const navButtonSx = {
  width: 40,
  height: 40,
  border: `1px solid ${COLORS.inputBorder}`,
  borderRadius: '10px',
  bgcolor: 'background.paper',
  color: 'text.primary',
  fontSize: 18,
} as const;

const segmentSx = {
  height: 34,
  px: '12px',
  border: 'none',
  borderRadius: '8px !important',
  textTransform: 'none',
  fontSize: 13,
  fontWeight: 600,
  color: 'text.secondary',
  '&.Mui-selected, &.Mui-selected:hover': {
    bgcolor: 'background.paper',
    color: 'text.primary',
    boxShadow: '0 1px 1px rgba(15, 23, 42, 0.12)',
  },
} as const;

const byId = (a: Facility, b: Facility) => a.id - b.id;

const bookingsOf = (
  bookings: Booking[],
  facilityId: number,
  date: string,
): Booking[] =>
  bookings.filter(
    (booking) =>
      booking.facilityId === facilityId && booking.bookingDate === date,
  );

/**
 * "Calendar Master": every facility's slots for one day side by side (or
 * one facility for a week), coloured by booking state, with occupancy per
 * facility and the details of the selected slot. The day, view, facility
 * and selected cell live in the URL.
 *
 * @return The rendered page.
 */
export function AdminCalendarPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const today = toIsoDate();
  const dateParam = searchParams.get('date');
  const date = dateParam && isIsoDate(dateParam) ? dateParam : today;
  const view: View = searchParams.get('view') === 'week' ? 'week' : 'day';
  const monday = startOfWeek(date);
  const cellMatch = CELL_PATTERN.exec(searchParams.get('cell') ?? '');
  const selected: CellRef | null = cellMatch
    ? { columnKey: cellMatch[1], start: cellMatch[2] }
    : null;

  const facilitiesQuery = useFacilities();
  const facilities = useMemo(
    () => [...(facilitiesQuery.data ?? [])].sort(byId),
    [facilitiesQuery.data],
  );
  const facilityParam = Number(searchParams.get('facility'));
  const weekFacility =
    facilities.find((facility) => facility.id === facilityParam) ??
    facilities.find((facility) => facility.isActive) ??
    facilities[0];

  // Day view: one column per facility. Week view: one per day.
  const targets: { facility: Facility; date: string }[] =
    view === 'day'
      ? facilities.map((facility) => ({ facility, date }))
      : weekFacility
        ? Array.from({ length: 7 }, (_, index) => ({
            facility: weekFacility,
            date: addDays(monday, index),
          }))
        : [];

  const availabilityQueries = useQueries({
    queries: targets.map((target) => ({
      queryKey: scheduleKeys.availability(target.facility.id, target.date),
      queryFn: () => getAvailability(target.facility.id, target.date),
      enabled: target.facility.isActive,
    })),
  });
  const inactive = [
    ...new Map(
      targets
        .filter((target) => !target.facility.isActive)
        .map((target) => [target.facility.id, target.facility]),
    ).values(),
  ];
  const scheduleQueries = useQueries({
    queries: inactive.map((facility) => ({
      queryKey: scheduleKeys.schedules(facility.id),
      queryFn: () => getSchedules(facility.id),
    })),
  });
  const schedulesById = new Map(
    inactive.map((facility, index) => [
      facility.id,
      scheduleQueries[index].data,
    ]),
  );

  const bookingsQuery = useBookings(
    view === 'day'
      ? { from: date, to: date }
      : { facilityId: weekFacility?.id, from: monday, to: addDays(monday, 6) },
    REFRESH_MS,
  );
  const reviewMutation = useReviewBooking();
  const [bookingToReject, setBookingToReject] = useState<Booking | null>(null);
  const [rejectKey, setRejectKey] = useState(0);
  const [notification, setNotification] = useState<Notification | null>(null);

  const columns: MasterColumn[] = targets.map((target, index) => {
    const { facility } = target;
    const key = view === 'day' ? String(facility.id) : target.date;
    const title =
      view === 'day'
        ? facility.name
        : `${SHORT_WEEKDAYS[weekdayIndex(target.date)]} ${Number(
            target.date.slice(8, 10),
          )}`;
    let slots;
    if (facility.isActive) {
      slots = availabilityQueries[index]?.data?.slots;
    } else {
      const schedules = schedulesById.get(facility.id);
      slots = schedules && slotsFromSchedule(facility, schedules, target.date);
    }
    const cells =
      slots && bookingsQuery.data
        ? buildCells(
            slots,
            bookingsOf(bookingsQuery.data, facility.id, target.date),
            target.date,
            !facility.isActive,
          )
        : undefined;
    return { key, title, facility, date: target.date, cells };
  });

  const selectedColumn =
    columns.find((column) => column.key === selected?.columnKey) ?? null;
  const selectedCell =
    selectedColumn?.cells?.find((cell) => cell.start === selected?.start) ??
    null;

  const failed =
    facilitiesQuery.error ??
    bookingsQuery.error ??
    availabilityQueries.find((query) => query.isError)?.error ??
    scheduleQueries.find((query) => query.isError)?.error;

  const updateParams = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) => {
      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }
    });
    setSearchParams(next, { replace: true });
  };

  const step = view === 'day' ? 1 : 7;
  const goTo = (target: string) =>
    updateParams({ date: target === today ? null : target, cell: null });

  const notify = (severity: Notification['severity'], message: string) =>
    setNotification({ id: Date.now(), severity, message });

  const accept = (booking: Booking) =>
    reviewMutation.mutate(
      { id: booking.id, input: { status: 'ACCEPTED' } },
      {
        onSuccess: () =>
          notify(
            'success',
            `Cererea lui ${booking.studentName} a fost acceptată.`,
          ),
        onError: (error) => notify('error', getErrorMessage(error)),
      },
    );

  const retry = () => {
    void facilitiesQuery.refetch();
    void bookingsQuery.refetch();
    availabilityQueries.forEach((query) => {
      if (query.isError) {
        void query.refetch();
      }
    });
    scheduleQueries.forEach((query) => {
      if (query.isError) {
        void query.refetch();
      }
    });
  };

  const toolbar = (
    <>
      {view === 'week' && (
        <TextField
          select
          value={weekFacility ? String(weekFacility.id) : ''}
          onChange={(event) =>
            updateParams({ facility: event.target.value, cell: null })
          }
          slotProps={{ htmlInput: { 'aria-label': 'Facilitate' } }}
          sx={{
            ...adminSelectSx,
            '& .MuiOutlinedInput-root.MuiInputBase-root': { height: 40 },
          }}
        >
          {facilities.map((facility) => (
            <MenuItem key={facility.id} value={String(facility.id)}>
              {facility.name}
            </MenuItem>
          ))}
        </TextField>
      )}
      <Stack direction="row" spacing="14px" sx={{ alignItems: 'center' }}>
        <IconButton
          aria-label={
            view === 'day' ? 'Ziua anterioară' : 'Săptămâna anterioară'
          }
          onClick={() => goTo(addDays(view === 'day' ? date : monday, -step))}
          sx={navButtonSx}
        >
          ‹
        </IconButton>
        <Typography
          aria-live="polite"
          sx={{
            fontSize: 14,
            fontWeight: 600,
            minWidth: 150,
            textAlign: 'center',
            whiteSpace: 'nowrap',
          }}
        >
          {view === 'day' ? formatMediumDate(date) : formatWeekRange(monday)}
        </Typography>
        <IconButton
          aria-label={view === 'day' ? 'Ziua următoare' : 'Săptămâna următoare'}
          onClick={() => goTo(addDays(view === 'day' ? date : monday, step))}
          sx={navButtonSx}
        >
          ›
        </IconButton>
      </Stack>
      <ToggleButtonGroup
        exclusive
        value={view}
        onChange={(_event, value: View | null) => {
          if (value) {
            updateParams({ view: value === 'day' ? null : value, cell: null });
          }
        }}
        aria-label="Vizualizare"
        sx={{
          ml: { lg: '6px' },
          height: 40,
          p: '3px',
          borderRadius: '10px',
          bgcolor: COLORS.border,
        }}
      >
        <ToggleButton value="day" sx={segmentSx}>
          Zi
        </ToggleButton>
        <ToggleButton value="week" sx={segmentSx}>
          Săptămână
        </ToggleButton>
      </ToggleButtonGroup>
      {date !== today && (
        <Button onClick={() => goTo(today)} sx={{ height: 40, fontSize: 13 }}>
          Azi
        </Button>
      )}
    </>
  );

  const renderGrid = () => {
    if (failed) {
      return (
        <Alert
          severity="error"
          action={
            <Button color="inherit" onClick={retry}>
              Reîncearcă
            </Button>
          }
        >
          {getErrorMessage(failed)}
        </Alert>
      );
    }
    if (facilitiesQuery.isPending) {
      return (
        <Skeleton
          variant="rounded"
          height={480}
          sx={{ borderRadius: '16px' }}
          aria-label="Se încarcă calendarul"
        />
      );
    }
    if (facilities.length === 0) {
      return (
        <Card variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="text.secondary">Nu există facilități.</Typography>
        </Card>
      );
    }
    const allClosed =
      columns.length > 0 &&
      columns.every((column) => column.cells && column.cells.length === 0);
    if (allClosed) {
      return (
        <Card variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="text.secondary">
            {view === 'day'
              ? 'Nicio facilitate nu este deschisă în această zi.'
              : 'Facilitatea nu are program în această săptămână.'}
          </Typography>
        </Card>
      );
    }
    return (
      <MasterGrid
        columns={columns}
        selected={selected}
        onSelect={(cell) =>
          updateParams({
            cell: cell ? `${cell.columnKey}@${cell.start}` : null,
          })
        }
      />
    );
  };

  return (
    <Box>
      <AdminPageHeader title="Calendar Master" actions={toolbar} />

      {view === 'day' && (
        <Box
          sx={{
            mt: '18px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
            gap: '14px',
          }}
        >
          {columns.map((column) => (
            <OccupancyCard
              key={column.key}
              name={column.facility.name}
              blocked={!column.facility.isActive}
              percent={column.cells && occupancyOf(column.cells)}
            />
          ))}
        </Box>
      )}

      <Box
        sx={{
          mt: '18px',
          display: 'grid',
          gridTemplateColumns: {
            xs: 'minmax(0, 1fr)',
            lg: 'minmax(0, 1fr) 240px',
          },
          gap: '18px',
          alignItems: 'start',
        }}
      >
        {renderGrid()}
        <Stack spacing="14px" sx={{ position: { lg: 'sticky' }, top: 32 }}>
          <SlotDetailsCard
            column={selectedColumn}
            cell={selectedCell}
            showDate={view === 'week'}
            isReviewing={reviewMutation.isPending}
            onAccept={
              selectedCell?.booking
                ? () => selectedCell.booking && accept(selectedCell.booking)
                : undefined
            }
            onReject={
              selectedCell?.booking
                ? () => {
                    setBookingToReject(selectedCell.booking ?? null);
                    setRejectKey((key) => key + 1);
                  }
                : undefined
            }
          />
          <MasterLegendCard />
        </Stack>
      </Box>

      <RejectBookingDialog
        key={`reject-${rejectKey}`}
        open={bookingToReject !== null}
        isSubmitting={reviewMutation.isPending}
        onCancel={() => setBookingToReject(null)}
        onConfirm={(reason) => {
          if (!bookingToReject) {
            return;
          }
          reviewMutation.mutate(
            {
              id: bookingToReject.id,
              input: { status: 'REJECTED', rejectionReason: reason },
            },
            {
              onSuccess: () =>
                notify(
                  'success',
                  `Cererea lui ${bookingToReject.studentName} a fost respinsă.`,
                ),
              onError: (error) => notify('error', getErrorMessage(error)),
              onSettled: () => setBookingToReject(null),
            },
          );
        }}
      />
      <NotificationSnackbar
        notification={notification}
        onClose={() => setNotification(null)}
      />
    </Box>
  );
}
