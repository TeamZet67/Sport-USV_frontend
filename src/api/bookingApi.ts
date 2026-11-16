import type {
  Booking,
  BookingCreate,
  BookingFilters,
  BookingStatusUpdate,
  BookingUpdate,
} from '../types/booking';
import { httpClient } from './httpClient';

const BOOKINGS_PATH = '/bookings';

/**
 * Fetches the bookings visible to the current user.
 *
 * @param filters Optional status and facility filters.
 * @return Own bookings for students, all bookings for administrators.
 */
export async function getBookings(
  filters: BookingFilters = {},
): Promise<Booking[]> {
  const response = await httpClient.get<Booking[]>(BOOKINGS_PATH, {
    params: filters,
  });
  return response.data;
}

/**
 * Sends a booking request.
 *
 * @param input The facility, day and interval.
 * @return The created booking, with status `PENDING`.
 */
export async function createBooking(input: BookingCreate): Promise<Booking> {
  const response = await httpClient.post<Booking>(BOOKINGS_PATH, input);
  return response.data;
}

/**
 * Cancels one of the current user's bookings.
 *
 * @param id The booking id.
 */
export async function cancelBooking(id: number): Promise<void> {
  await httpClient.delete(`${BOOKINGS_PATH}/${id}`);
}

/**
 * Moves a booking to another day or interval (administrators).
 *
 * @param id The booking id.
 * @param input The new day and interval.
 * @return The updated booking.
 */
export async function updateBooking(
  id: number,
  input: BookingUpdate,
): Promise<Booking> {
  const response = await httpClient.put<Booking>(
    `${BOOKINGS_PATH}/${id}`,
    input,
  );
  return response.data;
}

/**
 * Accepts or rejects a pending booking (administrators).
 *
 * @param id The booking id.
 * @param input The decision and, for rejections, the reason.
 * @return The reviewed booking.
 */
export async function reviewBooking(
  id: number,
  input: BookingStatusUpdate,
): Promise<Booking> {
  const response = await httpClient.put<Booking>(
    `${BOOKINGS_PATH}/${id}/status`,
    input,
  );
  return response.data;
}
