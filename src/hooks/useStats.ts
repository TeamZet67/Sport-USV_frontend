import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';

import { downloadBookingsCsv, getOccupancy } from '../api/statsApi';
import type { StatsPeriod } from '../types/stats';

/** Query keys for statistics data. */
export const statsKeys = {
  all: ['stats'] as const,
  /**
   * Key of the occupancy report of a period.
   *
   * @param period The first and last day, inclusive.
   * @return The query key.
   */
  occupancy: (period: StatsPeriod) =>
    [...statsKeys.all, 'occupancy', period.from, period.to] as const,
};

/**
 * Loads the occupancy report of a period, keeping the previous report on
 * screen while a new period loads.
 *
 * @param period The first and last day, inclusive.
 * @param enabled Whether the period is valid and may be requested.
 * @return The TanStack Query result with the report.
 */
export function useOccupancy(period: StatsPeriod, enabled = true) {
  return useQuery({
    queryKey: statsKeys.occupancy(period),
    queryFn: () => getOccupancy(period),
    placeholderData: keepPreviousData,
    enabled,
  });
}

/**
 * Downloads the bookings of a period as CSV.
 *
 * @return The TanStack Query mutation.
 */
export function useDownloadBookingsCsv() {
  return useMutation({ mutationFn: downloadBookingsCsv });
}
