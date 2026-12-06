/** Lifecycle states of a booking (OpenAPI `BookingStatus`). */
export type BookingStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED';

/** All booking statuses, in display order. */
export const BOOKING_STATUSES: readonly BookingStatus[] = [
  'PENDING',
  'ACCEPTED',
  'REJECTED',
  'CANCELLED',
];

/** Romanian labels for each booking status. */
export const BOOKING_STATUS_LABELS: Readonly<Record<BookingStatus, string>> = {
  PENDING: 'În așteptare',
  ACCEPTED: 'Acceptată',
  REJECTED: 'Respinsă',
  CANCELLED: 'Anulată',
};

/** Booking returned by the API (OpenAPI `Booking`). */
export interface Booking {
  id: number;
  userId: number;
  studentName: string;
  studentEmail: string;
  facilityId: number;
  facilityName: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  status: BookingStatus;
  notes: string | null;
  rejectionReason: string | null;
  reviewedBy: number | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Payload for moving a booking (OpenAPI `BookingUpdate`). */
export interface BookingUpdate {
  bookingDate: string;
  startTime: string;
  endTime: string;
  notes?: string | null;
}

/** Payload for requesting a booking (OpenAPI `BookingCreate`). */
export interface BookingCreate extends BookingUpdate {
  facilityId: number;
}

/** Payload for accepting or rejecting a booking. */
export interface BookingStatusUpdate {
  status: 'ACCEPTED' | 'REJECTED';
  rejectionReason?: string;
}

/** Optional filters for the booking list. */
export interface BookingFilters {
  status?: BookingStatus;
  facilityId?: number;
  /** First day to include, as `YYYY-MM-DD`. */
  from?: string;
  /** Last day to include, as `YYYY-MM-DD`. */
  to?: string;
}
