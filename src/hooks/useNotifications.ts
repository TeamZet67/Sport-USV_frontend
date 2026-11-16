import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { getNotifications, markNotificationRead } from '../api/notificationApi';

const REFRESH_INTERVAL_MS = 30_000;

/** Query keys for notification data. */
export const notificationKeys = {
  all: ['notifications'] as const,
};

/**
 * Loads the current user's notifications and refreshes them periodically.
 *
 * @return The TanStack Query result with the notifications.
 */
export function useNotifications() {
  return useQuery({
    queryKey: notificationKeys.all,
    queryFn: getNotifications,
    refetchInterval: REFRESH_INTERVAL_MS,
  });
}

/**
 * Marks a notification as read.
 *
 * @return The TanStack Query mutation.
 */
export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => markNotificationRead(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: notificationKeys.all }),
  });
}
