import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import InputAdornment from '@mui/material/InputAdornment';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { useQueries } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

import { getErrorMessage } from '../api/httpClient';
import { getAvailability } from '../api/scheduleApi';
import { SearchGlyph } from '../components/DesignIcons';
import { FacilityCard } from '../components/home/FacilityCard';
import {
  HowItWorksCard,
  NextBookingCard,
  PendingRequestsCard,
} from '../components/home/HomeSidebar';
import { useAuth } from '../hooks/useAuth';
import { useBookings } from '../hooks/useBookings';
import { useFacilities } from '../hooks/useFacilities';
import { scheduleKeys } from '../hooks/useSchedules';
import { COLORS } from '../theme';
import type { Booking } from '../types/booking';
import type { Facility, FacilityType } from '../types/facility';
import { FACILITY_TYPES } from '../types/facility';
import { toIsoDate } from '../utils/date';

const ALL_TYPES = 'ALL';

/** Short chip labels from the design (the full names are on the cards). */
const TYPE_CHIP_LABELS: Readonly<Record<FacilityType, string>> = {
  SPORTS_FIELD: 'Teren',
  POOL: 'Bazin',
  GYM: 'Sală de sport',
};

const parseType = (value: string | null): FacilityType | undefined =>
  FACILITY_TYPES.find((type) => type === value);

/** Lower-cases and strips diacritics so `sala` matches `Sală`. */
const normalize = (text: string): string =>
  text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLocaleLowerCase('ro-RO');

const sortActiveFirst = (facilities: Facility[]): Facility[] =>
  [...facilities].sort(
    (a, b) => Number(b.isActive) - Number(a.isActive) || a.id - b.id,
  );

const byStart = (a: Booking, b: Booking): number =>
  `${a.bookingDate} ${a.startTime}`.localeCompare(
    `${b.bookingDate} ${b.startTime}`,
  );

const currentTime = (): string => new Date().toTimeString().slice(0, 5);

const findNextBooking = (bookings: Booking[], today: string) =>
  [...bookings]
    .sort(byStart)
    .find(
      (booking) =>
        booking.bookingDate > today ||
        (booking.bookingDate === today &&
          booking.endTime.slice(0, 5) > currentTime()),
    ) ?? null;

const chipSx = {
  height: 40,
  px: 2,
  border: `1px solid ${COLORS.inputBorder}`,
  borderRadius: '20px !important',
  bgcolor: 'background.paper',
  color: COLORS.textMuted,
  fontSize: 14,
  fontWeight: 600,
  textTransform: 'none',
  whiteSpace: 'nowrap',
  '&.MuiToggleButtonGroup-middleButton, &.MuiToggleButtonGroup-lastButton': {
    ml: 0,
    borderLeft: `1px solid ${COLORS.inputBorder}`,
  },
  '&.Mui-selected, &.Mui-selected:hover': {
    bgcolor: 'primary.main',
    borderColor: 'primary.main',
    color: '#FFFFFF',
  },
} as const;

/**
 * Student home page: greeting, searchable facility catalog with today's
 * free slots, and a sidebar with the next booking and pending requests.
 *
 * @return The rendered page.
 */
export function HomePage() {
  const { user, isAdmin } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const typeFilter = parseType(searchParams.get('type'));
  const searchText = searchParams.get('q') ?? '';
  const today = toIsoDate();

  const facilitiesQuery = useFacilities({ type: typeFilter });
  const facilities = useMemo(
    () => sortActiveFirst(facilitiesQuery.data ?? []),
    [facilitiesQuery.data],
  );
  const visibleFacilities = useMemo(() => {
    const query = normalize(searchText.trim());
    return query
      ? facilities.filter((facility) =>
          normalize(facility.name).includes(query),
        )
      : facilities;
  }, [facilities, searchText]);

  const availabilityQueries = useQueries({
    queries: facilities.map((facility) => ({
      queryKey: scheduleKeys.availability(facility.id, today),
      queryFn: () => getAvailability(facility.id, today),
      enabled: facility.isActive,
    })),
  });
  const availabilityById = new Map(
    facilities.map((facility, index) => [
      facility.id,
      availabilityQueries[index],
    ]),
  );

  const acceptedQuery = useBookings({ status: 'ACCEPTED', from: today });
  const pendingQuery = useBookings({ status: 'PENDING', from: today });
  const nextBooking = findNextBooking(acceptedQuery.data ?? [], today);
  const pendingBookings = [...(pendingQuery.data ?? [])].sort(byStart);
  const facilityTypes = new Map(
    (facilitiesQuery.data ?? []).map((facility) => [
      facility.id,
      facility.type,
    ]),
  );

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

  const resetFilters = () => setSearchParams({}, { replace: true });

  const renderCatalog = () => {
    if (facilitiesQuery.isPending) {
      return (
        <Box sx={cardGridSx} aria-busy>
          {[0, 1, 2].map((index) => (
            <Skeleton
              key={index}
              variant="rounded"
              height={287}
              sx={{ borderRadius: '16px' }}
            />
          ))}
        </Box>
      );
    }
    if (facilitiesQuery.isError) {
      return (
        <Alert
          severity="error"
          action={
            <Button color="inherit" onClick={() => facilitiesQuery.refetch()}>
              Reîncearcă
            </Button>
          }
        >
          {getErrorMessage(facilitiesQuery.error)}
        </Alert>
      );
    }
    if (visibleFacilities.length === 0) {
      return (
        <Paper
          variant="outlined"
          sx={{ p: 4, textAlign: 'center', borderRadius: '16px' }}
        >
          <Typography color="text.secondary">
            {searchText
              ? `Nu am găsit facilități pentru „${searchText}”.`
              : 'Nu există facilități de acest tip.'}
          </Typography>
          <Button onClick={resetFilters} sx={{ mt: 1.5 }}>
            Resetează filtrele
          </Button>
        </Paper>
      );
    }
    return (
      <Box sx={cardGridSx}>
        {visibleFacilities.map((facility) => {
          const query = availabilityById.get(facility.id);
          return (
            <FacilityCard
              key={facility.id}
              facility={facility}
              availability={query?.data}
              isAvailabilityLoading={Boolean(query?.isPending)}
            />
          );
        })}
      </Box>
    );
  };

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'minmax(0, 1fr)',
          md: isAdmin ? 'minmax(0, 1fr)' : 'minmax(0, 1fr) 280px',
        },
        columnGap: '28px',
        rowGap: 3,
        alignItems: 'start',
      }}
    >
      <Box component="section" aria-labelledby="home-title">
        <Typography id="home-title" variant="h1">
          Bună, {user?.firstName}! Ce rezervi azi?
        </Typography>
        <Typography
          sx={{
            mt: '6px',
            fontSize: 15,
            lineHeight: '19px',
            color: 'text.secondary',
          }}
        >
          Alege o facilitate ca să vezi intervalele libere din această
          săptămână.
        </Typography>

        <Stack
          direction={{ xs: 'column', lg: 'row' }}
          spacing={1.5}
          sx={{ mt: 2.5, alignItems: { lg: 'center' } }}
        >
          <TextField
            value={searchText}
            onChange={(event) => updateParams({ q: event.target.value })}
            placeholder="Caută facilitate…"
            aria-label="Caută facilitate"
            fullWidth
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start" sx={{ mr: 1 }}>
                    <SearchGlyph />
                  </InputAdornment>
                ),
              },
            }}
            sx={{
              flex: 1,
              '& .MuiOutlinedInput-root': {
                height: 48,
                borderRadius: '12px',
                bgcolor: 'background.paper',
                fontSize: 15,
                pl: '14px',
              },
              '& .MuiOutlinedInput-notchedOutline': {
                borderColor: COLORS.inputBorder,
              },
              '& input::placeholder': { color: COLORS.placeholder, opacity: 1 },
            }}
          />
          <ToggleButtonGroup
            exclusive
            value={typeFilter ?? ALL_TYPES}
            onChange={(_event, value: string | null) => {
              if (value) {
                updateParams({ type: value === ALL_TYPES ? null : value });
              }
            }}
            aria-label="Tip facilitate"
            sx={{
              gap: 1,
              flexShrink: 0,
              overflowX: 'auto',
              pb: { xs: 0.5, lg: 0 },
            }}
          >
            <ToggleButton value={ALL_TYPES} sx={chipSx}>
              Toate
            </ToggleButton>
            {FACILITY_TYPES.map((type) => (
              <ToggleButton key={type} value={type} sx={chipSx}>
                {TYPE_CHIP_LABELS[type]}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Stack>

        <Box sx={{ mt: 2.5 }}>{renderCatalog()}</Box>
      </Box>

      {!isAdmin && (
        <Stack component="aside" spacing={2} aria-label="Rezervările tale">
          {!acceptedQuery.isError && (
            <NextBookingCard
              booking={nextBooking}
              isLoading={acceptedQuery.isPending}
            />
          )}
          {!pendingQuery.isError && (
            <PendingRequestsCard
              bookings={pendingBookings}
              isLoading={pendingQuery.isPending}
              facilityTypes={facilityTypes}
            />
          )}
          <HowItWorksCard />
        </Stack>
      )}
    </Box>
  );
}

const cardGridSx = {
  display: 'grid',
  gridTemplateColumns: {
    xs: '1fr',
    sm: 'repeat(2, minmax(0, 1fr))',
    lg: 'repeat(3, minmax(0, 1fr))',
  },
  gap: 3,
} as const;
