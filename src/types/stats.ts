import type { FacilityType } from './facility';

/** Number of bookings per status. */
export interface StatusCounts {
  pending: number;
  accepted: number;
  rejected: number;
  cancelled: number;
}

/** Occupancy of one facility in the period. */
export interface FacilityOccupancy {
  facilityId: number;
  facilityName: string;
  facilityType: FacilityType;
  isActive: boolean;
  openHours: number;
  bookedHours: number;
  occupancyPercent: number;
  bookings: StatusCounts;
}

/** Pending and accepted bookings that start in one hour of the day. */
export interface HourBucket {
  hour: number;
  bookings: number;
}

/** Occupancy report returned by `GET /stats/occupancy`. */
export interface OccupancyReport {
  dateFrom: string;
  dateTo: string;
  openHours: number;
  bookedHours: number;
  occupancyPercent: number;
  bookings: StatusCounts;
  facilities: FacilityOccupancy[];
  byHour: HourBucket[];
}

/** An inclusive period, as ISO dates. */
export interface StatsPeriod {
  from: string;
  to: string;
}
