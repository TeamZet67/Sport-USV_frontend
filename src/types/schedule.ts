/** Opening hours for one day (OpenAPI `ScheduleInput`). */
export interface ScheduleInput {
  /** 1 = Monday … 7 = Sunday. */
  dayOfWeek: number;
  /** Time of day as `HH:MM`. */
  openTime: string;
  closeTime: string;
}

/** Opening hours returned by the API (OpenAPI `Schedule`). */
export interface Schedule extends ScheduleInput {
  id: number;
  facilityId: number;
}

/** A bookable interval of a day (OpenAPI `TimeSlot`). */
export interface TimeSlot {
  startTime: string;
  endTime: string;
  available: boolean;
}

/** The slots of a facility for one day (OpenAPI `Availability`). */
export interface Availability {
  facilityId: number;
  date: string;
  slots: TimeSlot[];
  /** Next days with free slots, filled when the day has none. */
  suggestedDates: string[];
}

/** Romanian day names indexed by `dayOfWeek` (1 = Monday). */
export const DAY_LABELS: Readonly<Record<number, string>> = {
  1: 'Luni',
  2: 'Marți',
  3: 'Miercuri',
  4: 'Joi',
  5: 'Vineri',
  6: 'Sâmbătă',
  7: 'Duminică',
};

/** All days of the week, Monday first. */
export const DAYS_OF_WEEK: readonly number[] = [1, 2, 3, 4, 5, 6, 7];
