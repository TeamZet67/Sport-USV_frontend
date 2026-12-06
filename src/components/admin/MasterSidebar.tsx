import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router-dom';

import { COLORS, HEADING_FONT } from '../../theme';
import { formatSpacedInterval, formatWeekdayDate } from '../../utils/date';
import { BookingStatusChip } from '../BookingStatusChip';
import type { MasterCell, MasterColumn } from './masterCells';
import { CELL_STYLES } from './MasterGrid';

const cardLabelSx = {
  fontSize: 12,
  fontWeight: 600,
  lineHeight: '15px',
  letterSpacing: '0.72px',
  textTransform: 'uppercase',
  color: 'text.secondary',
} as const;

/** Props of {@link OccupancyCard}. */
export interface OccupancyCardProps {
  name: string;
  /** Percentage of taken slots; `null` when closed that day. */
  percent: number | null | undefined;
  /** True when the facility is inactive (blocked all day). */
  blocked: boolean;
}

/**
 * Facility name, "67% ocupat" and a progress bar.
 *
 * @param props The facility name and its occupancy.
 * @return The rendered card.
 */
export function OccupancyCard({ name, percent, blocked }: OccupancyCardProps) {
  let text = '';
  if (blocked) {
    text = 'Blocată toată ziua';
  } else if (percent === null) {
    text = 'Închis azi';
  } else if (percent !== undefined) {
    text = `${percent}% ocupat`;
  }
  const fill = blocked ? 100 : (percent ?? 0);
  return (
    <Card
      variant="outlined"
      sx={{ borderRadius: '14px', px: 2, pt: '14px', pb: '16px' }}
    >
      <Stack
        direction="row"
        sx={{ justifyContent: 'space-between', gap: 1, alignItems: 'center' }}
      >
        <Typography
          sx={{
            fontSize: 14,
            fontWeight: 700,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {name}
        </Typography>
        {percent === undefined && !blocked ? (
          <Skeleton width={80} />
        ) : (
          <Typography
            sx={{ fontSize: 14, color: 'text.secondary', whiteSpace: 'nowrap' }}
          >
            {text}
          </Typography>
        )}
      </Stack>
      <Box
        role="img"
        aria-label={`${name}: ${text}`}
        sx={{
          mt: '8px',
          height: 8,
          borderRadius: '4px',
          bgcolor: COLORS.disabledBackground,
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            width: `${fill}%`,
            height: '100%',
            borderRadius: '4px',
            bgcolor: blocked ? COLORS.occupancyBlocked : 'primary.main',
            transition: 'width 200ms',
          }}
        />
      </Box>
    </Card>
  );
}

/** Props of {@link SlotDetailsCard}. */
export interface SlotDetailsCardProps {
  column: MasterColumn | null;
  cell: MasterCell | null;
  /** Shows "Acceptă"/"Respinge" for pending bookings when set. */
  onAccept?: () => void;
  onReject?: () => void;
  isReviewing: boolean;
  /** Show the day in the details (week view). */
  showDate: boolean;
}

/**
 * "Detalii interval": who booked the selected slot and its status, with a
 * link to the booking in "Cereri" and quick review buttons.
 *
 * @param props The selected cell and its column, and the review callbacks.
 * @return The rendered card.
 */
export function SlotDetailsCard({
  column,
  cell,
  onAccept,
  onReject,
  isReviewing,
  showDate,
}: SlotDetailsCardProps) {
  const renderBody = () => {
    if (!column || !cell) {
      return (
        <Typography sx={{ mt: 1.5, fontSize: 13, color: 'text.secondary' }}>
          Alege un interval din calendar.
        </Typography>
      );
    }
    const where = [
      showDate ? column.facility.name : column.title,
      showDate ? formatWeekdayDate(column.date) : null,
      formatSpacedInterval(cell.start, cell.end),
    ]
      .filter(Boolean)
      .join(' · ');
    const booking = cell.booking;
    let heading = 'Liber';
    if (booking) {
      heading = booking.studentName;
    } else if (cell.kind === 'blocked') {
      heading = 'Mentenanță';
    }
    return (
      <>
        <Typography
          sx={{
            mt: '12px',
            fontFamily: HEADING_FONT,
            fontWeight: 700,
            fontSize: 17,
            lineHeight: '22px',
          }}
        >
          {heading}
        </Typography>
        <Typography
          sx={{
            mt: '6px',
            fontSize: 14,
            lineHeight: '17px',
            color: COLORS.textMuted,
          }}
        >
          {where}
        </Typography>
        {booking && (
          <Box sx={{ mt: '10px' }}>
            <BookingStatusChip status={booking.status} />
          </Box>
        )}
        {cell.kind === 'blocked' && (
          <Typography sx={{ mt: '6px', fontSize: 13, color: 'text.secondary' }}>
            Facilitatea este inactivă.
          </Typography>
        )}
        {booking?.status === 'PENDING' &&
          !cell.isPast &&
          onAccept &&
          onReject && (
            <Stack direction="row" spacing="6px" sx={{ mt: '14px' }}>
              <Button
                onClick={onAccept}
                disabled={isReviewing}
                sx={{
                  flex: 1,
                  height: 38,
                  borderRadius: '8px',
                  fontSize: 13,
                  bgcolor: COLORS.successText,
                  color: '#FFFFFF',
                  '&:hover': { bgcolor: COLORS.successTextStrong },
                }}
              >
                Acceptă
              </Button>
              <Button
                onClick={onReject}
                disabled={isReviewing}
                sx={{
                  flex: 1,
                  height: 38,
                  borderRadius: '8px',
                  fontSize: 13,
                  border: `1px solid ${COLORS.dangerButtonBorder}`,
                  color: COLORS.dangerButtonText,
                  '&:hover': { bgcolor: COLORS.dangerBackground },
                }}
              >
                Respinge
              </Button>
            </Stack>
          )}
        {booking && (
          <Button
            component={RouterLink}
            to={`/admin/bookings?date=${booking.bookingDate}&highlight=${booking.id}`}
            variant="outlined"
            fullWidth
            sx={{
              mt: '14px',
              height: 42,
              borderRadius: '10px',
              borderColor: COLORS.inputBorder,
              color: 'text.primary',
              fontSize: 14,
            }}
          >
            Deschide în Cereri
          </Button>
        )}
      </>
    );
  };

  return (
    <Card
      component="section"
      variant="outlined"
      aria-labelledby="slot-details-label"
      sx={{ p: '18px' }}
    >
      <Typography id="slot-details-label" sx={cardLabelSx}>
        Detalii interval
      </Typography>
      <Box aria-live="polite">{renderBody()}</Box>
    </Card>
  );
}

const LEGEND = [
  { kind: 'accepted', label: 'Acceptată' },
  { kind: 'pending', label: 'În așteptare' },
  { kind: 'blocked', label: 'Blocat / mentenanță' },
  { kind: 'free', label: 'Liber' },
] as const;

/**
 * Legend of the Calendar Master cell colours.
 *
 * @return The rendered card.
 */
export function MasterLegendCard() {
  return (
    <Card component="section" variant="outlined" sx={{ p: '18px' }}>
      <Typography sx={cardLabelSx}>Legendă</Typography>
      <Stack spacing="10px" sx={{ mt: '12px' }}>
        {LEGEND.map((item) => {
          const style = CELL_STYLES[item.kind];
          return (
            <Stack
              key={item.kind}
              direction="row"
              spacing={1}
              sx={{ alignItems: 'center' }}
            >
              <Box
                aria-hidden
                sx={{
                  width: 16,
                  height: 16,
                  borderRadius: '4px',
                  boxSizing: 'border-box',
                  bgcolor: style.bgcolor,
                  border: style.border,
                }}
              />
              <Typography sx={{ fontSize: 13, color: COLORS.textMuted }}>
                {item.label}
              </Typography>
            </Stack>
          );
        })}
      </Stack>
    </Card>
  );
}
