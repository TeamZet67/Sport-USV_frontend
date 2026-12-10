import type { OccupancyReport, StatsPeriod } from '../types/stats';
import { httpClient } from './httpClient';

const STATS_PATH = '/stats';

/**
 * Fetches the occupancy report of a period (admin only).
 *
 * @param period The first and last day, inclusive.
 * @return The occupancy per facility and per starting hour.
 */
export async function getOccupancy(
  period: StatsPeriod,
): Promise<OccupancyReport> {
  const response = await httpClient.get<OccupancyReport>(
    `${STATS_PATH}/occupancy`,
    { params: period },
  );
  return response.data;
}

/**
 * Downloads the bookings of a period as a CSV file (admin only).
 *
 * The file comes through the authenticated client (the session cookie is
 * HttpOnly), then is saved by clicking a temporary link.
 *
 * @param period The first and last day, inclusive.
 */
export async function downloadBookingsCsv(period: StatsPeriod): Promise<void> {
  const response = await httpClient.get<Blob>(`${STATS_PATH}/bookings.csv`, {
    params: period,
    responseType: 'blob',
  });
  const url = URL.createObjectURL(response.data);
  const link = document.createElement('a');
  link.href = url;
  link.download = `rezervari_${period.from}_${period.to}.csv`;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
