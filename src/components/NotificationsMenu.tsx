import NotificationsIcon from '@mui/icons-material/Notifications';
import Badge from '@mui/material/Badge';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useState } from 'react';

import {
  useMarkNotificationRead,
  useNotifications,
} from '../hooks/useNotifications';
import type { UserNotification } from '../types/notification';

const formatSentAt = (sentAt: string): string =>
  new Date(sentAt).toLocaleString('ro-RO', {
    dateStyle: 'short',
    timeStyle: 'short',
  });

/**
 * Bell button in the app bar with the number of unread notifications;
 * opening a notification marks it as read.
 *
 * @return The rendered button and menu.
 */
export function NotificationsMenu() {
  const notificationsQuery = useNotifications();
  const markReadMutation = useMarkNotificationRead();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const notifications = notificationsQuery.data ?? [];
  const unreadCount = notifications.filter((item) => !item.isRead).length;

  const handleClick = (notification: UserNotification) => {
    if (!notification.isRead) {
      markReadMutation.mutate(notification.id);
    }
  };

  return (
    <>
      <Tooltip title="Notificări">
        <IconButton
          color="inherit"
          onClick={(event) => setAnchor(event.currentTarget)}
          aria-label={`Notificări, ${unreadCount} necitite`}
          aria-haspopup="menu"
        >
          <Badge badgeContent={unreadCount} color="error">
            <NotificationsIcon />
          </Badge>
        </IconButton>
      </Tooltip>
      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { width: 360, maxWidth: '90vw' } } }}
      >
        {notifications.length === 0 && (
          <MenuItem disabled>Nu aveți notificări.</MenuItem>
        )}
        {notifications.map((notification) => (
          <MenuItem
            key={notification.id}
            onClick={() => handleClick(notification)}
            sx={{
              whiteSpace: 'normal',
              bgcolor: notification.isRead ? undefined : 'action.selected',
            }}
          >
            <Stack spacing={0.5}>
              <Typography
                variant="body2"
                sx={{ fontWeight: notification.isRead ? 400 : 600 }}
              >
                {notification.message}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {formatSentAt(notification.sentAt)}
              </Typography>
            </Stack>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
