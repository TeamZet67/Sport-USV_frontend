/** Events a user is notified about (OpenAPI `NotificationType`). */
export type NotificationType =
  | 'BOOKING_ACCEPTED'
  | 'BOOKING_REJECTED'
  | 'BOOKING_MODIFIED'
  | 'BOOKING_CANCELLED';

/** Notification returned by the API (OpenAPI `Notification`). */
export interface UserNotification {
  id: number;
  userId: number;
  bookingId: number | null;
  type: NotificationType;
  message: string;
  isRead: boolean;
  sentAt: string;
}
