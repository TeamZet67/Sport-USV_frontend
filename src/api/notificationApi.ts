import type { UserNotification } from '../types/notification';
import { httpClient } from './httpClient';

const NOTIFICATIONS_PATH = '/notifications';

/**
 * Fetches the notifications of the current user, newest first.
 *
 * @return The notifications.
 */
export async function getNotifications(): Promise<UserNotification[]> {
  const response = await httpClient.get<UserNotification[]>(NOTIFICATIONS_PATH);
  return response.data;
}

/**
 * Marks a notification as read.
 *
 * @param id The notification id.
 * @return The updated notification.
 */
export async function markNotificationRead(
  id: number,
): Promise<UserNotification> {
  const response = await httpClient.put<UserNotification>(
    `${NOTIFICATIONS_PATH}/${id}`,
    { isRead: true },
  );
  return response.data;
}
