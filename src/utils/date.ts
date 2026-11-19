const pad = (value: number) => String(value).padStart(2, '0');

/**
 * Returns a local date as `YYYY-MM-DD`.
 *
 * @param date The date; today when missing.
 * @return The ISO day string.
 */
export function toIsoDate(date: Date = new Date()): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}`;
}

/**
 * Formats an ISO day for display, e.g. `2026-11-23` as `23.11.2026`.
 *
 * @param isoDate The day as `YYYY-MM-DD`.
 * @return The day as `DD.MM.YYYY`.
 */
export function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-');
  return `${day}.${month}.${year}`;
}

const capitalize = (text: string) =>
  text.charAt(0).toLocaleUpperCase('ro-RO') + text.slice(1);

const parseIsoDate = (isoDate: string): Date => {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day);
};

const LONG_DAY_FORMAT = new Intl.DateTimeFormat('ro-RO', {
  weekday: 'long',
  day: 'numeric',
  month: 'short',
});

const SHORT_DAY_FORMAT = new Intl.DateTimeFormat('ro-RO', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
});

const stripDots = (text: string) => text.replace(/\./g, '');

/**
 * Formats an ISO day with its weekday, e.g. `2026-10-30` as `Vineri, 30 oct`.
 *
 * @param isoDate The day as `YYYY-MM-DD`.
 * @return The formatted day.
 */
export function formatWeekdayDate(isoDate: string): string {
  const parts = LONG_DAY_FORMAT.formatToParts(parseIsoDate(isoDate));
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? '';
  return `${capitalize(part('weekday'))}, ${part('day')} ${stripDots(
    part('month'),
  )}`;
}

/**
 * Formats an ISO day compactly, e.g. `2026-10-28` as `Mie 28 oct`.
 *
 * @param isoDate The day as `YYYY-MM-DD`.
 * @return The formatted day.
 */
export function formatShortWeekdayDate(isoDate: string): string {
  const parts = SHORT_DAY_FORMAT.formatToParts(parseIsoDate(isoDate));
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    stripDots(parts.find((item) => item.type === type)?.value ?? '');
  return `${capitalize(part('weekday'))} ${part('day')} ${part('month')}`;
}

/**
 * Formats an interval with spaces around the dash, e.g. `09:00 – 10:00`.
 *
 * @param startTime The start as `HH:MM`.
 * @param endTime The end as `HH:MM`.
 * @return The formatted interval.
 */
export function formatSpacedInterval(
  startTime: string,
  endTime: string,
): string {
  return `${startTime.slice(0, 5)} – ${endTime.slice(0, 5)}`;
}

/**
 * Formats a booking interval, e.g. `10:00–11:00`.
 *
 * @param startTime The start as `HH:MM`.
 * @param endTime The end as `HH:MM`.
 * @return The formatted interval.
 */
export function formatInterval(startTime: string, endTime: string): string {
  return `${startTime}–${endTime}`;
}

/** Short weekday labels, Monday first, as in the design. */
export const SHORT_WEEKDAYS: readonly string[] = [
  'Lun',
  'Mar',
  'Mie',
  'Joi',
  'Vin',
  'Sâm',
  'Dum',
];

/**
 * Returns the position of an ISO day in its week (0 = Monday … 6 = Sunday).
 *
 * @param isoDate The day as `YYYY-MM-DD`.
 * @return The weekday index.
 */
export function weekdayIndex(isoDate: string): number {
  return (parseIsoDate(isoDate).getDay() + 6) % 7;
}

/**
 * Shifts an ISO day by a number of days, in local time.
 *
 * @param isoDate The day as `YYYY-MM-DD`.
 * @param days The number of days to add; negative to go back.
 * @return The shifted day as `YYYY-MM-DD`.
 */
export function addDays(isoDate: string, days: number): string {
  const date = parseIsoDate(isoDate);
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

/**
 * Returns the Monday of the week that contains an ISO day.
 *
 * @param isoDate The day as `YYYY-MM-DD`.
 * @return The Monday as `YYYY-MM-DD`.
 */
export function startOfWeek(isoDate: string): string {
  return addDays(isoDate, -weekdayIndex(isoDate));
}

/**
 * Checks that a string is a real calendar day as `YYYY-MM-DD`.
 *
 * @param value The string to check.
 * @return Whether the value is a valid ISO day.
 */
export function isIsoDate(value: string): boolean {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    toIsoDate(parseIsoDate(value)) === value
  );
}

const DAY_MONTH_FORMAT = new Intl.DateTimeFormat('ro-RO', {
  day: 'numeric',
  month: 'short',
});

const dayMonth = (isoDate: string) =>
  stripDots(DAY_MONTH_FORMAT.format(parseIsoDate(isoDate)));

/**
 * Formats the week that starts on a Monday, e.g. `26 oct – 1 nov 2026`,
 * `2 – 8 nov 2026` or `29 dec 2026 – 4 ian 2027`.
 *
 * @param monday The Monday as `YYYY-MM-DD`.
 * @return The formatted range.
 */
export function formatWeekRange(monday: string): string {
  const sunday = addDays(monday, 6);
  const [startYear, startMonth, startDay] = monday.split('-');
  const [endYear, endMonth] = sunday.split('-');
  if (startYear !== endYear) {
    return `${dayMonth(monday)} ${startYear} – ${dayMonth(sunday)} ${endYear}`;
  }
  const start =
    startMonth === endMonth ? String(Number(startDay)) : dayMonth(monday);
  return `${start} – ${dayMonth(sunday)} ${endYear}`;
}

const FULL_DATE_FORMAT = new Intl.DateTimeFormat('ro-RO', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

/**
 * Formats an ISO day in full, e.g. `2026-10-28` as
 * `Miercuri, 28 octombrie 2026`.
 *
 * @param isoDate The day as `YYYY-MM-DD`.
 * @return The formatted day.
 */
export function formatLongDate(isoDate: string): string {
  const parts = FULL_DATE_FORMAT.formatToParts(parseIsoDate(isoDate));
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? '';
  return `${capitalize(part('weekday'))}, ${part('day')} ${part(
    'month',
  )} ${part('year')}`;
}

/**
 * Formats a slot length, e.g. `1 oră`, `1 oră 30 min`, `2 ore` or `45 min`.
 *
 * @param minutes The length in minutes.
 * @return The formatted length.
 */
export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const hourText = hours === 1 ? '1 oră' : `${hours} ore`;
  if (hours === 0) {
    return `${rest} min`;
  }
  return rest === 0 ? hourText : `${hourText} ${rest} min`;
}

const MEDIUM_DATE_FORMAT = new Intl.DateTimeFormat('ro-RO', {
  weekday: 'long',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

/**
 * Formats an ISO day with the full weekday and a short month, e.g.
 * `2026-10-28` as `Miercuri, 28 oct 2026`.
 *
 * @param isoDate The day as `YYYY-MM-DD`.
 * @return The formatted day.
 */
export function formatMediumDate(isoDate: string): string {
  const parts = MEDIUM_DATE_FORMAT.formatToParts(parseIsoDate(isoDate));
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? '';
  return `${capitalize(part('weekday'))}, ${part('day')} ${stripDots(
    part('month'),
  )} ${part('year')}`;
}

/** A slot identified by its day and start time, as kept in the URL. */
export interface SlotParam {
  /** The day as `YYYY-MM-DD`. */
  date: string;
  /** The start time as `HH:MM`. */
  startTime: string;
}

const SLOT_PATTERN = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})$/;

/**
 * Parses the `?slot=` URL parameter, e.g. `2026-10-28T16:00`.
 *
 * @param value The parameter value, if any.
 * @return The slot, or `null` when missing or malformed.
 */
export function parseSlotParam(value: string | null): SlotParam | null {
  const match = value ? SLOT_PATTERN.exec(value) : null;
  return match && isIsoDate(match[1])
    ? { date: match[1], startTime: match[2] }
    : null;
}

/**
 * Formats a slot for the `?slot=` URL parameter.
 *
 * @param slot The slot.
 * @return The value as `YYYY-MM-DDTHH:MM`.
 */
export function formatSlotParam(slot: SlotParam): string {
  return `${slot.date}T${slot.startTime.slice(0, 5)}`;
}

/**
 * Describes when something happened, relative to today, e.g. `azi la 10:24`,
 * `ieri la 10:24`, `pe 26 oct la 10:24` or `pe 26 oct 2025 la 10:24`.
 *
 * @param timestamp An API timestamp in local time, e.g.
 *     `2026-10-28T10:24:05.123456`.
 * @return The description.
 */
export function formatSentAt(timestamp: string): string {
  const day = timestamp.slice(0, 10);
  const time = timestamp.slice(11, 16);
  const today = toIsoDate();
  if (day === today) {
    return `azi la ${time}`;
  }
  if (day === addDays(today, -1)) {
    return `ieri la ${time}`;
  }
  const year =
    day.slice(0, 4) === today.slice(0, 4) ? '' : ` ${day.slice(0, 4)}`;
  return `pe ${dayMonth(day)}${year} la ${time}`;
}
