import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { isAxiosError } from 'axios';
import { useEffect, useRef, useState } from 'react';
import {
  Navigate,
  Link as RouterLink,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';

import { getErrorMessage } from '../api/httpClient';
import { catalogPathFor } from '../auth/authContext';
import pendingClock from '../assets/icons/pending-clock.svg';
import { FormField } from '../components/auth/FormField';
import { BookingStepper } from '../components/booking/BookingStepper';
import { BookingSummaryCard } from '../components/booking/BookingSummaryCard';
import { useAuth } from '../hooks/useAuth';
import { useCreateBooking } from '../hooks/useBookings';
import { useFacility } from '../hooks/useFacilities';
import { useAvailability } from '../hooks/useSchedules';
import { COLORS } from '../theme';
import { formatSlotParam, parseSlotParam, startOfWeek } from '../utils/date';
import type { FacilityDetailsState } from './FacilityDetailsPage';

/** Router state of `/bookings` after a request was sent. */
export interface BookingsPageState {
  /** Message shown once in a snackbar. */
  notice?: string;
}

const NOTES_MAX_LENGTH = 500;
const NOTES_COUNTER_FROM = 400;

const notesKey = (facilityId: number, slot: string) =>
  `sportUsv.notes.${facilityId}.${slot}`;

const readNotes = (key: string): string => {
  try {
    return sessionStorage.getItem(key) ?? '';
  } catch {
    return '';
  }
};

const writeNotes = (key: string, value: string) => {
  try {
    if (value) {
      sessionStorage.setItem(key, value);
    } else {
      sessionStorage.removeItem(key);
    }
  } catch {
    // Storage may be unavailable (private mode); the notes just aren't kept.
  }
};

const columnSx = { maxWidth: 896, mx: 'auto' } as const;

const twoColumnsSx = {
  display: 'grid',
  gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) 395px' },
  gap: 3,
  alignItems: 'start',
} as const;

const PendingNotice = () => (
  <Stack
    direction="row"
    spacing={1.25}
    sx={{
      p: '15px 14px',
      borderRadius: '12px',
      bgcolor: COLORS.warningBackground,
      color: COLORS.warningTextStrong,
      fontSize: 13,
      lineHeight: '19.5px',
      alignItems: 'flex-start',
    }}
  >
    <Box
      component="img"
      src={pendingClock}
      alt=""
      sx={{ width: 18, height: 18, display: 'block', flexShrink: 0 }}
    />
    <Box>
      Cererea va avea statusul{' '}
      <Box component="strong" sx={{ fontWeight: 700 }}>
        „În așteptare”
      </Box>{' '}
      până când administratorul o acceptă. Primești răspunsul pe email.
    </Box>
  </Stack>
);

const PageSkeleton = () => (
  <Box aria-busy>
    <Box sx={twoColumnsSx}>
      <Skeleton variant="rounded" height={215} sx={{ borderRadius: '16px' }} />
      <Skeleton variant="rounded" height={190} sx={{ borderRadius: '12px' }} />
    </Box>
  </Box>
);

/**
 * "Verifică și trimite cererea": the last step of a booking, with the
 * summary of the chosen slot (`?slot=`), optional notes and the submit.
 *
 * @return The rendered page.
 */
export function BookingConfirmPage() {
  const facilityId = Number(useParams().facilityId);
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const slotParam = parseSlotParam(searchParams.get('slot'));
  const slotValue = slotParam ? formatSlotParam(slotParam) : '';
  const storageKey = notesKey(facilityId, slotValue);

  const facilityQuery = useFacility(facilityId);
  const availabilityQuery = useAvailability(facilityId, slotParam?.date ?? '');
  const createMutation = useCreateBooking();
  const [notes, setNotes] = useState(() => readNotes(storageKey));
  const errorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (createMutation.isError) {
      errorRef.current?.focus();
    }
  }, [createMutation.isError]);

  const state = location.state as FacilityDetailsState | null;
  const catalogPath =
    state?.from ?? (user ? catalogPathFor(user.role) : '/facilities');
  const calendarPath = slotParam
    ? `/facilities/${facilityId}?week=${startOfWeek(
        slotParam.date,
      )}&slot=${slotValue}`
    : `/facilities/${facilityId}`;
  const otherSlotPath = slotParam
    ? `/facilities/${facilityId}?week=${startOfWeek(slotParam.date)}`
    : `/facilities/${facilityId}`;

  if (!slotParam) {
    return <Navigate to={`/facilities/${facilityId}`} replace state={state} />;
  }

  const steps = [
    { label: 'Facilitate', to: catalogPath },
    { label: 'Interval', to: calendarPath, state },
    { label: 'Confirmare' },
  ];

  const handleNotesChange = (value: string) => {
    setNotes(value);
    writeNotes(storageKey, value);
  };

  const renderBody = () => {
    if (facilityQuery.isPending || availabilityQuery.isPending) {
      return <PageSkeleton />;
    }
    if (facilityQuery.isError || availabilityQuery.isError) {
      const error = facilityQuery.error ?? availabilityQuery.error;
      return (
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              onClick={() => {
                void facilityQuery.refetch();
                void availabilityQuery.refetch();
              }}
            >
              Reîncearcă
            </Button>
          }
        >
          {getErrorMessage(error)}
        </Alert>
      );
    }

    const facility = facilityQuery.data;
    const slot = availabilityQuery.data.slots.find(
      (item) => item.startTime.slice(0, 5) === slotParam.startTime,
    );
    // Taken meanwhile, already past, outside the schedule or closed.
    if (!facility.isActive || !slot?.available) {
      return (
        <Card variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="text.secondary">
            Intervalul ales nu mai este disponibil.
          </Typography>
          <Button
            component={RouterLink}
            to={otherSlotPath}
            state={state}
            variant="contained"
            sx={{ mt: 2, height: 44 }}
          >
            Alege alt interval
          </Button>
        </Card>
      );
    }

    const handleSubmit = () => {
      createMutation.mutate(
        {
          facilityId,
          bookingDate: slotParam.date,
          startTime: slot.startTime,
          endTime: slot.endTime,
          notes: notes.trim() || null,
        },
        {
          onSuccess: () => {
            writeNotes(storageKey, '');
            const nextState: BookingsPageState = {
              notice:
                'Cererea a fost trimisă. O găsiți mai jos, cu statusul „În așteptare”.',
            };
            navigate('/bookings', { replace: true, state: nextState });
          },
        },
      );
    };

    const isConflict =
      isAxiosError(createMutation.error) &&
      createMutation.error.response?.status === 409;

    return (
      <>
        <Box sx={twoColumnsSx}>
          <BookingSummaryCard
            facility={facility}
            date={slotParam.date}
            slot={slot}
          />
          <Stack spacing={2}>
            <Box>
              <FormField
                htmlFor="booking-notes"
                label={
                  <>
                    Observații{' '}
                    <Box
                      component="span"
                      sx={{ fontWeight: 400, color: 'text.secondary' }}
                    >
                      (opțional)
                    </Box>
                  </>
                }
              >
                <TextField
                  id="booking-notes"
                  value={notes}
                  onChange={(event) => handleNotesChange(event.target.value)}
                  placeholder="Ex. număr de persoane, sportul practicat…"
                  multiline
                  rows={4}
                  fullWidth
                  disabled={createMutation.isPending}
                  helperText={
                    notes.length >= NOTES_COUNTER_FROM
                      ? `${notes.length}/${NOTES_MAX_LENGTH}`
                      : undefined
                  }
                  slotProps={{
                    htmlInput: { maxLength: NOTES_MAX_LENGTH },
                    formHelperText: { sx: { textAlign: 'right', mx: 0 } },
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      minHeight: 110,
                      alignItems: 'flex-start',
                      p: '12px 14px',
                      borderRadius: '12px',
                      bgcolor: 'background.paper',
                      fontSize: 14,
                      lineHeight: '20px',
                    },
                    '& .MuiOutlinedInput-notchedOutline': {
                      borderColor: COLORS.inputBorder,
                    },
                    '& textarea::placeholder': {
                      color: COLORS.placeholder,
                      opacity: 1,
                    },
                  }}
                />
              </FormField>
            </Box>
            <PendingNotice />
          </Stack>
        </Box>

        {createMutation.isError && (
          <Alert
            ref={errorRef}
            tabIndex={-1}
            severity="error"
            sx={{ mt: 3 }}
            action={
              isConflict ? (
                <Button
                  color="inherit"
                  component={RouterLink}
                  to={otherSlotPath}
                  state={state}
                >
                  Alege alt interval
                </Button>
              ) : undefined
            }
          >
            {getErrorMessage(createMutation.error)}
          </Alert>
        )}

        <Stack
          direction={{ xs: 'column-reverse', sm: 'row' }}
          spacing={1.5}
          sx={{
            mt: 3,
            pt: '22px',
            borderTop: `1px solid ${COLORS.border}`,
            justifyContent: 'flex-end',
          }}
        >
          <Button
            component={RouterLink}
            to={calendarPath}
            state={state}
            variant="outlined"
            disabled={createMutation.isPending}
            sx={{
              height: 54,
              px: '22px',
              borderRadius: '12px',
              borderColor: COLORS.inputBorder,
              color: 'text.primary',
              fontSize: 15,
              bgcolor: 'background.paper',
            }}
          >
            Modifică intervalul
          </Button>
          <Button
            variant="contained"
            onClick={handleSubmit}
            loading={createMutation.isPending}
            sx={{
              height: 52,
              alignSelf: { sm: 'center' },
              px: '28px',
              borderRadius: '12px',
              fontSize: 15,
            }}
          >
            Trimite cererea
          </Button>
        </Stack>
      </>
    );
  };

  return (
    <Box sx={columnSx}>
      <BookingStepper steps={steps} current={2} />
      <Typography variant="h1" sx={{ mt: 3 }}>
        Verifică și trimite cererea
      </Typography>
      <Typography
        sx={{
          mt: '6px',
          mb: 3,
          fontSize: 15,
          lineHeight: '19px',
          color: 'text.secondary',
        }}
      >
        Mai ai un singur pas. Verifică detaliile înainte să trimiți.
      </Typography>
      {renderBody()}
    </Box>
  );
}
