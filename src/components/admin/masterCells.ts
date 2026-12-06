import type { Booking } from '../../types/booking';
import type { Facility } from '../../types/facility';
import type { Schedule, TimeSlot } from '../../types/schedule';
import { BOOKING_STATUS_LABELS } from '../../types/booking';
import { weekdayIndex } from '../../utils/date';

/** What a Calendar Master cell shows. */
export type CellKind = 'accepted' | 'pending' | 'blocked' | 'free';

/** One cell: a slot (or several, for a longer booking) of one column. */
export interface MasterCell {
  kind: CellKind;
  /** Start and end as `HH:MM`. */
  start: string;
  end: string;
  /** The booking shown in the cell, if any. */
  booking?: Booking;
  /** True when the cell ended before now. */
  isPast: boolean;
}

/** One column of the grid: a facility (day view) or a day (week view). */
export interface MasterColumn {
  /** Unique key: the facility id or the date. */
  key: string;
  title: string;
  facility: Facility;
  /** The day as `YYYY-MM-DD`. */
  date: string;
  /** `undefined` while loading. */
  cells: MasterCell[] | undefined;
}

const hhmm = (time: string) => time.slice(0, 5);

const toMinutes = (time: string) =>
  Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));

const fromMinutes = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(
    minutes % 60,
  ).padStart(2, '0')}`;

/**
 * The slots of a day from its schedule, for facilities whose availability
 * the API does not return (inactive ones).
 *
 * @param facility The facility.
 * @param schedules Its weekly schedule.
 * @param date The day as `YYYY-MM-DD`.
 * @return The slots of that day (all marked unavailable).
 */
export function slotsFromSchedule(
  facility: Facility,
  schedules: Schedule[],
  date: string,
): TimeSlot[] {
  const schedule = schedules.find(
    (item) => item.dayOfWeek === weekdayIndex(date) + 1,
  );
  if (!schedule) {
    return [];
  }
  const slots: TimeSlot[] = [];
  const close = toMinutes(schedule.closeTime);
  const step = facility.slotDurationMinutes;
  for (
    let start = toMinutes(schedule.openTime);
    start + step <= close;
    start += step
  ) {
    slots.push({
      startTime: fromMinutes(start),
      endTime: fromMinutes(start + step),
      available: false,
    });
  }
  return slots;
}

/**
 * Turns a day's slots and bookings into grid cells. Consecutive slots of
 * one booking become a single cell.
 *
 * @param slots The slots of the day, ordered by time.
 * @param bookings The bookings of that facility and day.
 * @param date The day as `YYYY-MM-DD`.
 * @param blocked Whether the whole day is blocked (inactive facility).
 * @return The cells, ordered by time.
 */
export function buildCells(
  slots: TimeSlot[],
  bookings: Booking[],
  date: string,
  blocked: boolean,
): MasterCell[] {
  const now = new Date();
  const active = bookings.filter(
    (booking) => booking.status === 'PENDING' || booking.status === 'ACCEPTED',
  );
  const cells: MasterCell[] = [];
  slots.forEach((slot) => {
    const start = hhmm(slot.startTime);
    const end = hhmm(slot.endTime);
    const booking = blocked
      ? undefined
      : active.find(
          (item) => hhmm(item.startTime) < end && start < hhmm(item.endTime),
        );
    const last = cells[cells.length - 1];
    if (booking && last?.booking?.id === booking.id) {
      last.end = end;
      last.isPast = new Date(`${date}T${end}`) <= now;
      return;
    }
    let kind: CellKind = 'free';
    if (blocked) {
      kind = 'blocked';
    } else if (booking) {
      kind = booking.status === 'ACCEPTED' ? 'accepted' : 'pending';
    }
    cells.push({
      kind,
      start,
      end,
      booking,
      isPast: new Date(`${date}T${end}`) <= now,
    });
  });
  return cells;
}

/**
 * Share of the day's slots taken by pending or accepted bookings.
 *
 * @param cells The cells of one facility and day.
 * @return The percentage (0–100), or `null` when there are no slots.
 */
export function occupancyOf(cells: MasterCell[]): number | null {
  let total = 0;
  let taken = 0;
  cells.forEach((cell) => {
    const minutes = toMinutes(cell.end) - toMinutes(cell.start);
    total += minutes;
    if (cell.kind === 'accepted' || cell.kind === 'pending') {
      taken += minutes;
    }
  });
  return total === 0 ? null : Math.round((taken / total) * 100);
}

const KIND_LABELS: Readonly<Record<CellKind, string>> = {
  accepted: BOOKING_STATUS_LABELS.ACCEPTED,
  pending: BOOKING_STATUS_LABELS.PENDING,
  blocked: 'Blocat',
  free: 'liber',
};

/**
 * Text of a cell for screen readers, e.g. `Teren de sport, 10:00 –
 * Acceptată, Mihai Rusu`.
 *
 * @param column The cell's column.
 * @param cell The cell.
 * @return The label.
 */
export function cellLabel(column: MasterColumn, cell: MasterCell): string {
  const detail = cell.booking
    ? `, ${cell.booking.studentName}`
    : cell.kind === 'blocked'
      ? ', Mentenanță'
      : '';
  return `${column.title}, ${cell.start} – ${KIND_LABELS[cell.kind]}${detail}`;
}
