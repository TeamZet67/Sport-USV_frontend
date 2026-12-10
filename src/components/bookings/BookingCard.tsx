import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import {
  BOOKING_STATUS_COLORS,
  COLORS,
  HEADING_FONT,
  MODIFIED_STATUS_COLORS,
} from '../../theme';
import type { Booking } from '../../types/booking';
import {
  formatSentAt,
  formatSpacedInterval,
  formatWeekdayDate,
  SHORT_WEEKDAYS,
  weekdayIndex,
} from '../../utils/date';
import { BookingStatusChip } from '../BookingStatusChip';

/** Props of {@link BookingCard}. */
export interface BookingCardProps {
  booking: Booking;
  /**
   * When an administrator moved the booking, as an API timestamp; `null`
   * when it was never moved.
   */
  modifiedAt: string | null;
  /** Shows "Anulează" when set. */
  onCancel?: () => void;
}

const describe = (booking: Booking, modifiedAt: string | null) => {
  if (modifiedAt) {
    return `Mutată de administrator ${formatSentAt(modifiedAt)}`;
  }
  switch (booking.status) {
    case 'PENDING':
      return `Trimisă ${formatSentAt(booking.createdAt)}`;
    case 'ACCEPTED':
      return booking.reviewedAt
        ? `Acceptată ${formatSentAt(booking.reviewedAt)}`
        : null;
    case 'REJECTED':
      return booking.rejectionReason
        ? `Motiv: ${booking.rejectionReason}`
        : 'Respinsă de administrator';
    case 'CANCELLED':
      return 'Anulată de tine';
  }
};

/**
 * One booking of "Rezervările mele": a date tile tinted by status, the
 * facility, the day and interval, a status-specific note and, for upcoming
 * bookings, the cancel button.
 *
 * @param props The booking, when it was moved, and the cancel callback.
 * @return The rendered card.
 */
export function BookingCard({
  booking,
  modifiedAt,
  onCancel,
}: BookingCardProps) {
  const colors = modifiedAt
    ? MODIFIED_STATUS_COLORS
    : BOOKING_STATUS_COLORS[booking.status];
  const isClosed =
    booking.status === 'REJECTED' || booking.status === 'CANCELLED';
  const note = describe(booking, modifiedAt);

  return (
    <Card
      component="article"
      variant="outlined"
      sx={{
        minHeight: 102,
        px: '20px',
        py: { xs: 2, sm: '18px' },
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        alignItems: { sm: 'center' },
        gap: { xs: 2, sm: 2.5 },
        opacity: isClosed ? 0.85 : 1,
      }}
    >
      <Stack
        direction="row"
        spacing="18px"
        sx={{ flexGrow: 1, minWidth: 0, alignItems: 'center' }}
      >
        <Box
          aria-hidden
          sx={{
            width: 60,
            height: 60,
            flexShrink: 0,
            borderRadius: '14px',
            bgcolor: colors.background,
            color: colors.text,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Box
            component="span"
            sx={{
              fontSize: 11,
              fontWeight: 600,
              lineHeight: '12.1px',
              textTransform: 'uppercase',
            }}
          >
            {SHORT_WEEKDAYS[weekdayIndex(booking.bookingDate)]}
          </Box>
          <Box
            component="span"
            sx={{ fontSize: 20, fontWeight: 800, lineHeight: '22px' }}
          >
            {Number(booking.bookingDate.slice(8, 10))}
          </Box>
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Stack
            direction="row"
            sx={{
              alignItems: 'center',
              columnGap: 1,
              rowGap: 0.5,
              flexWrap: 'wrap',
            }}
          >
            <Typography
              component="h2"
              sx={{
                fontFamily: HEADING_FONT,
                fontWeight: 700,
                fontSize: 17,
                lineHeight: '22px',
              }}
            >
              {booking.facilityName}
            </Typography>
            <BookingStatusChip
              status={booking.status}
              modified={modifiedAt !== null}
            />
          </Stack>
          <Typography
            sx={{
              mt: '4px',
              fontSize: 14,
              lineHeight: '17px',
              color: COLORS.textMuted,
            }}
          >
            {formatWeekdayDate(booking.bookingDate)} ·{' '}
            {formatSpacedInterval(booking.startTime, booking.endTime)}
          </Typography>
          {note && (
            <Typography
              sx={{
                mt: '4px',
                fontSize: 13,
                lineHeight: '16px',
                color: 'text.secondary',
                overflowWrap: 'anywhere',
              }}
            >
              {note}
            </Typography>
          )}
        </Box>
      </Stack>
      {onCancel && (
        <Button
          onClick={onCancel}
          aria-label={`Anulează rezervarea pentru ${
            booking.facilityName
          }, ${formatWeekdayDate(booking.bookingDate)}`}
          sx={{
            height: 44,
            px: '18px',
            flexShrink: 0,
            borderRadius: '10px',
            border: `1px solid ${COLORS.dangerButtonBorder}`,
            bgcolor: 'background.paper',
            color: COLORS.dangerButtonText,
            fontSize: 14,
            '&:hover': { bgcolor: COLORS.dangerBackground },
          }}
        >
          Anulează
        </Button>
      )}
    </Card>
  );
}
