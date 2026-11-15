import type { Availability, Schedule, ScheduleInput } from '../types/schedule';
import { httpClient } from './httpClient';

const facilityPath = (facilityId: number) => `/facilities/${facilityId}`;

/**
 * Fetches the weekly schedule of a facility.
 *
 * @param facilityId The facility id.
 * @return The opening hours ordered by day.
 */
export async function getSchedules(facilityId: number): Promise<Schedule[]> {
  const response = await httpClient.get<Schedule[]>(
    `${facilityPath(facilityId)}/schedules`,
  );
  return response.data;
}

/**
 * Replaces the weekly schedule of a facility.
 *
 * @param facilityId The facility id.
 * @param items The opening hours for each open day.
 * @return The saved schedule.
 */
export async function replaceSchedules(
  facilityId: number,
  items: ScheduleInput[],
): Promise<Schedule[]> {
  const response = await httpClient.put<Schedule[]>(
    `${facilityPath(facilityId)}/schedules`,
    items,
  );
  return response.data;
}

/**
 * Fetches the free and occupied slots of a facility for one day.
 *
 * @param facilityId The facility id.
 * @param date The day as `YYYY-MM-DD`.
 * @return The slots of the day.
 */
export async function getAvailability(
  facilityId: number,
  date: string,
): Promise<Availability> {
  const response = await httpClient.get<Availability>(
    `${facilityPath(facilityId)}/availability`,
    { params: { date } },
  );
  return response.data;
}
