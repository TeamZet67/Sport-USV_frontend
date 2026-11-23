import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router-dom';

import { COLORS, FACILITY_TYPE_COLORS, HEADING_FONT } from '../../theme';
import type { Booking } from '../../types/booking';
import type { FacilityType } from '../../types/facility';
import {
  formatShortWeekdayDate,
  formatSpacedInterval,
  formatWeekdayDate,
} from '../../utils/date';

const MAX_PENDING_ITEMS = 3;

const panelSx = {
  p: 2.5,
  borderRadius: '16px',
} as const;

const pillSx = {
  display: 'inline-flex',
  alignItems: 'center',
  height: 25,
  px: 1.25,
  borderRadius: '20px',
  fontSize: 12,
  fontWeight: 600,
} as const;

/** Props of {@link NextBookingCard}. */
export interface NextBookingCardProps {
  booking: Booking | null;
  isLoading: boolean;
}

/**
 * Blue card with the student's next accepted booking.
 *
 * @param props The next booking, or `null` when there is none.
 * @return The rendered card.
 */
export function NextBookingCard({ booking, isLoading }: NextBookingCardProps) {
  return (
    <Box
      component="section"
      aria-label="Următoarea rezervare"
      sx={{ ...panelSx, bgcolor: 'primary.main', color: '#FFFFFF' }}
    >
      <Typography
        sx={{
          fontSize: 12,
          fontWeight: 600,
          letterSpacing: '0.72px',
          textTransform: 'uppercase',
          color: COLORS.primarySubtle,
          lineHeight: '15px',
        }}
      >
        Următoarea rezervare
      </Typography>
      {isLoading && (
        <Stack spacing={1} sx={{ mt: 1.5 }}>
          <Skeleton sx={{ bgcolor: 'rgba(255,255,255,0.2)' }} width="70%" />
          <Skeleton sx={{ bgcolor: 'rgba(255,255,255,0.2)' }} width="85%" />
        </Stack>
      )}
      {!isLoading && booking && (
        <>
          <Typography
            sx={{
              mt: 1.5,
              fontFamily: HEADING_FONT,
              fontWeight: 700,
              fontSize: 20,
              lineHeight: '25px',
            }}
          >
            {booking.facilityName}
          </Typography>
          <Typography
            sx={{
              mt: 1.5,
              fontSize: 14,
              lineHeight: '17px',
              color: COLORS.primaryLight,
            }}
          >
            {formatWeekdayDate(booking.bookingDate)} ·{' '}
            {formatSpacedInterval(booking.startTime, booking.endTime)}
          </Typography>
          <Box
            sx={{
              ...pillSx,
              mt: 1.5,
              bgcolor: '#FFFFFF',
              color: COLORS.successText,
            }}
          >
            ✓ Acceptată
          </Box>
        </>
      )}
      {!isLoading && !booking && (
        <Typography sx={{ mt: 1.5, fontSize: 14, color: COLORS.primaryLight }}>
          Nu ai nicio rezervare confirmată. Alege o facilitate și trimite o
          cerere.
        </Typography>
      )}
    </Box>
  );
}

/** Props of {@link PendingRequestsCard}. */
export interface PendingRequestsCardProps {
  bookings: Booking[];
  isLoading: boolean;
  /** Facility type by id, used to tint each item. */
  facilityTypes: ReadonlyMap<number, FacilityType>;
}

/**
 * Panel with the student's pending booking requests.
 *
 * @param props The pending bookings and the facility types.
 * @return The rendered panel.
 */
export function PendingRequestsCard({
  bookings,
  isLoading,
  facilityTypes,
}: PendingRequestsCardProps) {
  const visible = bookings.slice(0, MAX_PENDING_ITEMS);
  return (
    <Paper component="section" variant="outlined" sx={panelSx}>
      <Stack
        direction="row"
        sx={{ justifyContent: 'space-between', alignItems: 'center' }}
      >
        <Typography
          component="h2"
          sx={{ fontSize: 15, fontWeight: 700, lineHeight: '19px' }}
        >
          Cereri în așteptare
        </Typography>
        {!isLoading && (
          <Box
            sx={{
              ...pillSx,
              height: 21,
              px: 1.125,
              fontWeight: 700,
              bgcolor: COLORS.warningBackground,
              color: COLORS.warningText,
            }}
          >
            {bookings.length}
          </Box>
        )}
      </Stack>
      <Divider sx={{ mt: 1.5 }} />
      <Stack spacing={1.5} sx={{ mt: 1.5 }}>
        {isLoading && <Skeleton variant="rounded" height={40} />}
        {!isLoading && visible.length === 0 && (
          <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
            Nicio cerere în așteptare.
          </Typography>
        )}
        {visible.map((booking) => {
          const type = facilityTypes.get(booking.facilityId);
          return (
            <Stack
              key={booking.id}
              direction="row"
              spacing={1.5}
              sx={{ alignItems: 'center' }}
            >
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  flexShrink: 0,
                  borderRadius: '10px',
                  bgcolor: type
                    ? FACILITY_TYPE_COLORS[type]
                    : COLORS.disabledBackground,
                }}
              />
              <Box sx={{ minWidth: 0, fontSize: 13, lineHeight: '16px' }}>
                <Typography
                  noWrap
                  sx={{ fontSize: 13, fontWeight: 700, lineHeight: '16px' }}
                >
                  {booking.facilityName}
                </Typography>
                <Typography
                  noWrap
                  sx={{
                    mt: '2px',
                    fontSize: 13,
                    lineHeight: '16px',
                    color: 'text.secondary',
                  }}
                >
                  {formatShortWeekdayDate(booking.bookingDate)} ·{' '}
                  {booking.startTime.slice(0, 5)}
                </Typography>
              </Box>
            </Stack>
          );
        })}
      </Stack>
      <Link
        component={RouterLink}
        to="/bookings"
        underline="hover"
        sx={{
          display: 'inline-block',
          mt: 2,
          fontSize: 14,
          fontWeight: 600,
          lineHeight: '17px',
        }}
      >
        Vezi toate rezervările →
      </Link>
    </Paper>
  );
}

/**
 * Static panel explaining the booking flow.
 *
 * @return The rendered panel.
 */
export function HowItWorksCard() {
  return (
    <Paper component="section" variant="outlined" sx={panelSx}>
      <Typography
        component="h2"
        sx={{ fontSize: 14, fontWeight: 700, lineHeight: '21px' }}
      >
        Cum funcționează
      </Typography>
      <Typography
        sx={{
          mt: 1,
          fontSize: 13,
          lineHeight: '19.5px',
          color: 'text.secondary',
        }}
      >
        Alegi facilitatea și intervalul, trimiți cererea, iar administratorul o
        confirmă în maximum 24 de ore. Pentru studenți, rezervarea este
        gratuită.
      </Typography>
    </Paper>
  );
}
