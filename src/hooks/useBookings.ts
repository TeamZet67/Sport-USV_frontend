import type { QueryClient } from '@tanstack/react-query';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  cancelBooking,
  createBooking,
  getBookings,
  reviewBooking,
  updateBooking,
} from '../api/bookingApi';
import type {
  BookingCreate,
  BookingFilters,
  BookingStatusUpdate,
  BookingUpdate,
} from '../types/booking';
import { notificationKeys } from './useNotifications';
import { scheduleKeys } from './useSchedules';

/** Query keys for booking data. */
export const bookingKeys = {
  all: ['bookings'] as const,
  /** Key for a filtered booking list. */
  list: (filters: BookingFilters) =>
    [...bookingKeys.all, 'list', filters] as const,
};

const refreshAfterChange = (queryClient: QueryClient) => {
  void queryClient.invalidateQueries({ queryKey: bookingKeys.all });
  void queryClient.invalidateQueries({
    queryKey: scheduleKeys.availabilityAll,
  });
  void queryClient.invalidateQueries({ queryKey: notificationKeys.all });
};

/**
 * Loads the bookings visible to the current user.
 *
 * @param filters Optional status and facility filters.
 * @param refetchInterval Reloads the list this often (ms) while visible.
 * @return The TanStack Query result with the bookings.
 */
export function useBookings(
  filters: BookingFilters = {},
  refetchInterval?: number,
) {
  return useQuery({
    queryKey: bookingKeys.list(filters),
    queryFn: () => getBookings(filters),
    refetchInterval,
  });
}

/**
 * Sends a booking request.
 *
 * @return The TanStack Query mutation.
 */
export function useCreateBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: BookingCreate) => createBooking(input),
    onSettled: () => refreshAfterChange(queryClient),
  });
}

/**
 * Cancels one of the current user's bookings.
 *
 * @return The TanStack Query mutation.
 */
export function useCancelBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => cancelBooking(id),
    onSettled: () => refreshAfterChange(queryClient),
  });
}

/** Variables for {@link useUpdateBooking}. */
export interface UpdateBookingVariables {
  id: number;
  input: BookingUpdate;
}

/**
 * Moves a booking to another day or interval (administrators).
 *
 * @return The TanStack Query mutation.
 */
export function useUpdateBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: UpdateBookingVariables) =>
      updateBooking(id, input),
    onSettled: () => refreshAfterChange(queryClient),
  });
}

/** Variables for {@link useReviewBooking}. */
export interface ReviewBookingVariables {
  id: number;
  input: BookingStatusUpdate;
}

/**
 * Accepts or rejects a pending booking (administrators).
 *
 * @return The TanStack Query mutation.
 */
export function useReviewBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: ReviewBookingVariables) =>
      reviewBooking(id, input),
    onSettled: () => refreshAfterChange(queryClient),
  });
}
