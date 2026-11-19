import Box from '@mui/material/Box';

import { BOOKING_STATUS_COLORS, MODIFIED_STATUS_COLORS } from '../theme';
import type { BookingStatus } from '../types/booking';
import { BOOKING_STATUS_LABELS } from '../types/booking';

/** Props of {@link BookingStatusChip}. */
export interface BookingStatusChipProps {
  status: BookingStatus;
  /** Shows "Modificată" (moved by an administrator) instead of the status. */
  modified?: boolean;
}

/**
 * Coloured pill with the Romanian label of a booking status.
 *
 * @param props The booking status and whether it was moved.
 * @return The rendered pill.
 */
export function BookingStatusChip({
  status,
  modified = false,
}: BookingStatusChipProps) {
  const colors = modified
    ? MODIFIED_STATUS_COLORS
    : BOOKING_STATUS_COLORS[status];
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        height: 23,
        px: '10px',
        borderRadius: '20px',
        bgcolor: colors.background,
        color: colors.text,
        fontSize: 12,
        fontWeight: 700,
        lineHeight: 1,
        whiteSpace: 'nowrap',
        flexShrink: 0,
      }}
    >
      {modified ? 'Modificată' : BOOKING_STATUS_LABELS[status]}
    </Box>
  );
}
