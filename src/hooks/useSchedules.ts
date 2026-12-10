import {
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useEffect } from 'react';

import {
  getAvailability,
  getSchedules,
  replaceSchedules,
} from '../api/scheduleApi';
import type { Availability, ScheduleInput } from '../types/schedule';
import { addDays } from '../utils/date';

/** Query keys for schedules and availability. */
export const scheduleKeys = {
  /** Key for the weekly schedule of a facility. */
  schedules: (facilityId: number) => ['schedules', facilityId] as const,
  availabilityAll: ['availability'] as const,
  /** Key for the slots of one facility on one day. */
  availability: (facilityId: number, date: string) =>
    [...scheduleKeys.availabilityAll, facilityId, date] as const,
};

/**
 * Loads the weekly schedule of a facility.
 *
 * @param facilityId The facility id.
 * @return The TanStack Query result with the schedule.
 */
export function useSchedules(facilityId: number) {
  return useQuery({
    queryKey: scheduleKeys.schedules(facilityId),
    queryFn: () => getSchedules(facilityId),
  });
}

/**
 * Loads the slots of a facility for one day.
 *
 * @param facilityId The facility id.
 * @param date The day as `YYYY-MM-DD`; nothing is loaded when empty.
 * @return The TanStack Query result with the slots.
 */
export function useAvailability(facilityId: number, date: string) {
  return useQuery({
    queryKey: scheduleKeys.availability(facilityId, date),
    queryFn: () => getAvailability(facilityId, date),
    enabled: date !== '',
  });
}

const weekDates = (monday: string): string[] =>
  Array.from({ length: 7 }, (_, index) => addDays(monday, index));

/** Result of {@link useWeekAvailability}. */
export interface WeekAvailability {
  /** The 7 days of the week, Monday first. */
  dates: string[];
  /**
   * The slots of each day; `undefined` until that day has loaded. While
   * `isPlaceholderData` is true these are days of the previous week.
   */
  days: (Availability | undefined)[];
  /** True until every day has data (current or from the previous week). */
  isPending: boolean;
  /** True while the shown data belongs to the previous week. */
  isPlaceholderData: boolean;
  isError: boolean;
  error: unknown;
  refetch: () => void;
}

/**
 * Loads the slots of a facility for a whole week, one request per day, and
 * prefetches the following week once it is loaded. While a new week loads,
 * the cached days of `previousMonday` are returned as placeholders.
 *
 * @param facilityId The facility id.
 * @param monday The Monday of the week as `YYYY-MM-DD`.
 * @param previousMonday The Monday of the week shown before, if any.
 * @param enabled Whether to load anything (e.g. false for closed facilities).
 * @return The days of the week with their slots and the combined state.
 */
export function useWeekAvailability(
  facilityId: number,
  monday: string,
  previousMonday: string | null,
  enabled = true,
): WeekAvailability {
  const queryClient = useQueryClient();
  const dates = weekDates(monday);
  const results = useQueries({
    queries: dates.map((date, index) => ({
      queryKey: scheduleKeys.availability(facilityId, date),
      queryFn: () => getAvailability(facilityId, date),
      placeholderData: () =>
        previousMonday
          ? queryClient.getQueryData<Availability>(
              scheduleKeys.availability(
                facilityId,
                addDays(previousMonday, index),
              ),
            )
          : undefined,
      enabled,
    })),
  });
  const isPending = results.some((result) => result.data === undefined);
  const isError = results.some((result) => result.isError);
  const isLoaded = !isPending && !isError && enabled;

  useEffect(() => {
    if (!isLoaded) {
      return;
    }
    weekDates(addDays(monday, 7)).forEach((date) => {
      void queryClient.prefetchQuery({
        queryKey: scheduleKeys.availability(facilityId, date),
        queryFn: () => getAvailability(facilityId, date),
      });
    });
  }, [isLoaded, facilityId, monday, queryClient]);

  return {
    dates,
    days: results.map((result) => result.data),
    isPending,
    isPlaceholderData: results.some((result) => result.isPlaceholderData),
    isError,
    error: results.find((result) => result.isError)?.error,
    refetch: () => {
      results.forEach((result) => {
        if (result.isError) {
          void result.refetch();
        }
      });
    },
  };
}

/**
 * Replaces a facility's schedule and refreshes schedule and slot data.
 *
 * @param facilityId The facility id.
 * @return The TanStack Query mutation.
 */
export function useReplaceSchedules(facilityId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (items: ScheduleInput[]) => replaceSchedules(facilityId, items),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: scheduleKeys.schedules(facilityId),
      });
      void queryClient.invalidateQueries({
        queryKey: scheduleKeys.availabilityAll,
      });
    },
  });
}
