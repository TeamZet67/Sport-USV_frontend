import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import { useTheme } from '@mui/material/styles';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useEffect, useRef } from 'react';

import { COLORS } from '../../theme';
import type { Booking } from '../../types/booking';
import { formatInterval, formatShortWeekdayDate } from '../../utils/date';
import { BookingStatusChip } from '../BookingStatusChip';

/** Props of {@link BookingRequestsTable}. */
export interface BookingRequestsTableProps {
  bookings: Booking[];
  /** Booking to scroll to and highlight, e.g. opened from the calendar. */
  highlightId?: number;
  /** Booking whose accept request is running. */
  acceptingId?: number;
  /** Disables the review buttons while any review runs. */
  isReviewing: boolean;
  onAccept: (booking: Booking) => void;
  onReject: (booking: Booking) => void;
  onEdit: (booking: Booking) => void;
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toLocaleUpperCase('ro-RO'))
    .join('');

const isUpcoming = (booking: Booking) =>
  new Date(`${booking.bookingDate}T${booking.startTime}`) > new Date();

const actionSx = {
  height: 36,
  px: '14px',
  minWidth: 0,
  borderRadius: '8px',
  fontSize: 13,
  whiteSpace: 'nowrap',
} as const;

const acceptSx = {
  ...actionSx,
  bgcolor: COLORS.successText,
  color: '#FFFFFF',
  '&:hover': { bgcolor: COLORS.successTextStrong },
} as const;

const rejectSx = {
  ...actionSx,
  bgcolor: 'background.paper',
  border: `1px solid ${COLORS.dangerButtonBorder}`,
  color: COLORS.dangerButtonText,
  '&:hover': { bgcolor: COLORS.dangerBackground },
} as const;

const editSx = {
  ...actionSx,
  bgcolor: 'background.paper',
  border: `1px solid ${COLORS.inputBorder}`,
  color: 'text.primary',
  '&:hover': { bgcolor: COLORS.disabledBackground },
} as const;

const Student = ({ booking }: { booking: Booking }) => (
  <Stack
    direction="row"
    spacing="10px"
    sx={{ alignItems: 'center', minWidth: 0 }}
  >
    <Box
      aria-hidden
      sx={{
        width: 36,
        height: 36,
        flexShrink: 0,
        borderRadius: '18px',
        bgcolor: COLORS.navActive,
        color: 'primary.main',
        display: 'grid',
        placeItems: 'center',
        fontSize: 12,
        fontWeight: 700,
      }}
    >
      {initials(booking.studentName)}
    </Box>
    <Box sx={{ minWidth: 0 }}>
      <Typography sx={{ fontSize: 14, fontWeight: 600, lineHeight: '17px' }}>
        {booking.studentName}
      </Typography>
      <Typography
        title={booking.studentEmail}
        sx={{
          fontSize: 12,
          lineHeight: '15px',
          color: 'text.secondary',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {booking.studentEmail}
      </Typography>
    </Box>
  </Stack>
);

/**
 * Booking requests for administrators: a table on `md+` and a list of
 * cards below it, with accept, reject and move actions.
 *
 * @param props The bookings and the action callbacks.
 * @return The rendered table or list.
 */
export function BookingRequestsTable({
  bookings,
  highlightId,
  acceptingId,
  isReviewing,
  onAccept,
  onReject,
  onEdit,
}: BookingRequestsTableProps) {
  const theme = useTheme();
  const isCompact = useMediaQuery(theme.breakpoints.down('md'));
  const highlightRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    highlightRef.current?.scrollIntoView({ block: 'center' });
  }, [highlightId, isCompact]);

  const renderActions = (booking: Booking) => {
    const canEdit =
      (booking.status === 'PENDING' || booking.status === 'ACCEPTED') &&
      isUpcoming(booking);
    if (!canEdit) {
      return null;
    }
    const label = `${booking.studentName}, ${formatShortWeekdayDate(
      booking.bookingDate,
    )}`;
    return (
      <Stack direction="row" sx={{ gap: '6px', flexWrap: 'wrap' }}>
        {booking.status === 'PENDING' && (
          <>
            <Button
              onClick={() => onAccept(booking)}
              disabled={isReviewing}
              loading={acceptingId === booking.id}
              aria-label={`Acceptă cererea: ${label}`}
              sx={acceptSx}
            >
              Acceptă
            </Button>
            <Button
              onClick={() => onReject(booking)}
              disabled={isReviewing}
              aria-label={`Respinge cererea: ${label}`}
              sx={rejectSx}
            >
              Respinge
            </Button>
          </>
        )}
        <Button
          onClick={() => onEdit(booking)}
          aria-label={`Modifică rezervarea: ${label}`}
          sx={editSx}
        >
          Modifică
        </Button>
      </Stack>
    );
  };

  const status = (booking: Booking) => (
    <Box
      component="span"
      title={booking.rejectionReason ?? undefined}
      sx={{ display: 'inline-flex' }}
    >
      <BookingStatusChip status={booking.status} />
    </Box>
  );

  if (isCompact) {
    return (
      <Stack spacing={1.5}>
        {bookings.map((booking) => (
          <Card
            key={booking.id}
            ref={
              booking.id === highlightId
                ? (node: HTMLDivElement | null) => {
                    highlightRef.current = node;
                  }
                : undefined
            }
            variant="outlined"
            sx={{
              p: 2,
              borderColor:
                booking.id === highlightId ? 'primary.main' : COLORS.border,
            }}
          >
            <Stack
              direction="row"
              sx={{ justifyContent: 'space-between', gap: 1 }}
            >
              <Student booking={booking} />
              {status(booking)}
            </Stack>
            <Typography sx={{ mt: 1.5, fontSize: 14 }}>
              {booking.facilityName} ·{' '}
              {formatShortWeekdayDate(booking.bookingDate)} ·{' '}
              {formatInterval(booking.startTime, booking.endTime)}
            </Typography>
            <Box sx={{ mt: 1.5, '&:empty': { display: 'none' } }}>
              {renderActions(booking)}
            </Box>
          </Card>
        ))}
      </Stack>
    );
  }

  const headSx = {
    height: 44,
    py: 0,
    px: 0,
    pl: '20px',
    borderBottom: `1px solid ${COLORS.border}`,
    fontSize: 12,
    fontWeight: 600,
    letterSpacing: '0.48px',
    textTransform: 'uppercase',
    color: 'text.secondary',
    whiteSpace: 'nowrap',
    bgcolor: 'background.paper',
  } as const;
  const cellSx = {
    py: '14px',
    px: 0,
    pl: '20px',
    borderBottom: `1px solid ${COLORS.disabledBackground}`,
    fontSize: 14,
    color: 'text.primary',
    verticalAlign: 'middle',
  } as const;

  return (
    <Card variant="outlined" sx={{ overflowX: 'auto' }}>
      <Table
        aria-label="Cereri de rezervare"
        sx={{ tableLayout: 'fixed', minWidth: 900 }}
      >
        <colgroup>
          <col style={{ width: '21%' }} />
          <col style={{ width: '14%' }} />
          <col style={{ width: '12.5%' }} />
          <col style={{ width: '11.5%' }} />
          <col style={{ width: '13%' }} />
          <col />
        </colgroup>
        <TableHead>
          <TableRow>
            {[
              'Student',
              'Facilitate',
              'Dată',
              'Interval',
              'Status',
              'Acțiuni',
            ].map((label) => (
              <TableCell key={label} sx={headSx}>
                {label}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {bookings.map((booking) => (
            <TableRow
              key={booking.id}
              ref={
                booking.id === highlightId
                  ? (node: HTMLTableRowElement | null) => {
                      highlightRef.current = node;
                    }
                  : undefined
              }
              sx={{
                bgcolor:
                  booking.id === highlightId ? COLORS.navActive : 'inherit',
                '&:last-child td': { borderBottom: 0 },
              }}
            >
              <TableCell sx={cellSx}>
                <Student booking={booking} />
              </TableCell>
              <TableCell sx={cellSx}>{booking.facilityName}</TableCell>
              <TableCell sx={cellSx}>
                {formatShortWeekdayDate(booking.bookingDate)}
              </TableCell>
              <TableCell sx={cellSx}>
                {formatInterval(booking.startTime, booking.endTime)}
              </TableCell>
              <TableCell sx={cellSx}>{status(booking)}</TableCell>
              <TableCell sx={{ ...cellSx, pr: '20px' }}>
                {renderActions(booking)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}
