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
