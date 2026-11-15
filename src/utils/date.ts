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
