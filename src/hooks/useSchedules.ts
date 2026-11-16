import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  getAvailability,
  getSchedules,
  replaceSchedules,
} from '../api/scheduleApi';
import type { ScheduleInput } from '../types/schedule';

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
