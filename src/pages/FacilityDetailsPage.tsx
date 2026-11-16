import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { getErrorMessage } from '../api/httpClient';
import { BookingSummaryDialog } from '../components/BookingSummaryDialog';
import type { Notification } from '../components/NotificationSnackbar';
import { NotificationSnackbar } from '../components/NotificationSnackbar';
import { ScheduleFormDialog } from '../components/ScheduleFormDialog';
import { SlotPicker } from '../components/SlotPicker';
import { useAuth } from '../hooks/useAuth';
import { useCreateBooking } from '../hooks/useBookings';
import { useFacility } from '../hooks/useFacilities';
import { useReplaceSchedules, useSchedules } from '../hooks/useSchedules';
import { FACILITY_TYPE_LABELS } from '../types/facility';
import type { ScheduleInput, TimeSlot } from '../types/schedule';
import { DAY_LABELS } from '../types/schedule';
import { toIsoDate } from '../utils/date';

/**
 * Facility details: description, weekly schedule and the availability
 * calendar for choosing a slot.
 *
 * @return The rendered page.
 */
export function FacilityDetailsPage() {
  const facilityId = Number(useParams().facilityId);
  const navigate = useNavigate();
  const facilityQuery = useFacility(facilityId);
  const schedulesQuery = useSchedules(facilityId);
  const [date, setDate] = useState(toIsoDate());
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [summaryKey, setSummaryKey] = useState(0);
  const createMutation = useCreateBooking();
  const [notification, setNotification] = useState<Notification | null>(null);
  const { isAdmin } = useAuth();
  const scheduleMutation = useReplaceSchedules(facilityId);
  const [scheduleDialog, setScheduleDialog] = useState({
    open: false,
    key: 0,
  });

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

  const handleDateChange = (value: string) => {
    setDate(value);
    setSelectedSlot(null);
  };

  const handleSelect = (slot: TimeSlot) => {
    createMutation.reset();
    setSelectedSlot(slot);
    setSummaryKey((key) => key + 1);
  };

  const handleConfirm = (notes: string) => {
    if (!selectedSlot) {
      return;
    }
    createMutation.mutate(
      {
        facilityId,
        bookingDate: date,
        startTime: selectedSlot.startTime,
        endTime: selectedSlot.endTime,
        notes: notes || null,
      },
      {
        onSuccess: () => {
          setNotification({
            id: Date.now(),
            severity: 'success',
            message: 'Cererea a fost trimisă. O găsiți în „Rezervările mele”.',
          });
        },
        onError: (error) => {
          setNotification({
            id: Date.now(),
            severity: 'error',
            message: getErrorMessage(error),
          });
        },
        onSettled: () => setSelectedSlot(null),
      },
    );
  };

  if (facilityQuery.isPending) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <CircularProgress aria-label="Se încarcă facilitatea" />
      </Box>
    );
  }
  if (facilityQuery.isError) {
    return (
      <Alert severity="error">{getErrorMessage(facilityQuery.error)}</Alert>
    );
  }

  const facility = facilityQuery.data;

  return (
    <Stack spacing={3}>
      <Box>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)}>
          Înapoi
        </Button>
      </Box>
      <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
        <Stack
          direction="row"
          spacing={1}
          sx={{ justifyContent: 'space-between', alignItems: 'start' }}
        >
          <Typography variant="h5" component="h1">
            {facility.name}
          </Typography>
          {!facility.isActive && <Chip label="Inactiv" variant="outlined" />}
        </Stack>
        <Typography color="text.secondary">
          {FACILITY_TYPE_LABELS[facility.type]}
          {facility.location && ` · ${facility.location}`}
        </Typography>
        {facility.description && (
          <Typography sx={{ mt: 1 }}>{facility.description}</Typography>
        )}
        <Typography variant="body2" sx={{ mt: 1 }}>
          Capacitate: {facility.capacity} · Durată slot:{' '}
          {facility.slotDurationMinutes} min
        </Typography>
      </Paper>

      <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
        <Stack
          direction="row"
          sx={{
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 1,
          }}
        >
          <Typography variant="h6" component="h2">
            Program
          </Typography>
          {isAdmin && schedulesQuery.isSuccess && (
            <Button
              startIcon={<EditOutlinedIcon />}
              onClick={() => {
                scheduleMutation.reset();
                setScheduleDialog((current) => ({
                  open: true,
                  key: current.key + 1,
                }));
              }}
            >
              Editează programul
            </Button>
          )}
        </Stack>
        {schedulesQuery.isSuccess && schedulesQuery.data.length === 0 && (
          <Typography color="text.secondary">
            Programul nu a fost stabilit.
          </Typography>
        )}
        <Stack spacing={0.5}>
          {schedulesQuery.data?.map((schedule) => (
            <Typography key={schedule.id} variant="body2">
              <Box component="span" sx={{ display: 'inline-block', width: 90 }}>
                {DAY_LABELS[schedule.dayOfWeek]}
              </Box>
              {schedule.openTime}–{schedule.closeTime}
            </Typography>
          ))}
        </Stack>
      </Paper>

      {facility.isActive && (
        <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
          <Typography variant="h6" component="h2" sx={{ mb: 2 }}>
            Disponibilitate
          </Typography>
          <SlotPicker
            facilityId={facility.id}
            date={date}
            onDateChange={handleDateChange}
            selectedStart={selectedSlot?.startTime}
            onSelect={handleSelect}
          />
        </Paper>
      )}
      <BookingSummaryDialog
        key={`summary-${summaryKey}`}
        open={selectedSlot !== null}
        facilityName={facility.name}
        date={date}
        slot={selectedSlot}
        isSubmitting={createMutation.isPending}
        onCancel={() => setSelectedSlot(null)}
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
    </Stack>
  );
}
