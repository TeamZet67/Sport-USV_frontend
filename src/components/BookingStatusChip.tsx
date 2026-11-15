import Chip from '@mui/material/Chip';
import type { ChipProps } from '@mui/material/Chip';

import type { BookingStatus } from '../types/booking';
import { BOOKING_STATUS_LABELS } from '../types/booking';

const STATUS_COLORS: Readonly<Record<BookingStatus, ChipProps['color']>> = {
  PENDING: 'warning',
  ACCEPTED: 'success',
  REJECTED: 'error',
  CANCELLED: 'default',
};

/** Props of {@link BookingStatusChip}. */
export interface BookingStatusChipProps {
  status: BookingStatus;
}

/**
 * Colored badge with the Romanian label of a booking status.
 *
 * @param props The booking status.
 * @return The rendered chip.
 */
export function BookingStatusChip({ status }: BookingStatusChipProps) {
  return (
    <Chip
      size="small"
      label={BOOKING_STATUS_LABELS[status]}
      color={STATUS_COLORS[status]}
      variant={status === 'CANCELLED' ? 'outlined' : 'filled'}
    />
  );
}
