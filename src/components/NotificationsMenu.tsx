import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useState } from 'react';

import bellIcon from '../assets/icons/bell.svg';
import {
  useMarkNotificationRead,
  useNotifications,
} from '../hooks/useNotifications';
import { COLORS } from '../theme';
import type { UserNotification } from '../types/notification';

const formatSentAt = (sentAt: string): string =>
  new Date(sentAt).toLocaleString('ro-RO', {
    dateStyle: 'short',
    timeStyle: 'short',
  });

const describeUnread = (count: number): string => {
  if (count === 0) {
    return 'Notificări';
  }
  return count === 1 ? 'Notificări (1 nouă)' : `Notificări (${count} noi)`;
};

/**
 * Bell button in the app bar; a red dot marks unread notifications and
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
          onClick={(event) => setAnchor(event.currentTarget)}
          aria-label={describeUnread(unreadCount)}
          aria-haspopup="menu"
          sx={{
            position: 'relative',
            width: 44,
            height: 44,
            borderRadius: '12px',
            border: `1px solid ${COLORS.border}`,
            bgcolor: 'background.paper',
          }}
        >
          <Box
            component="img"
            src={bellIcon}
            alt=""
            sx={{ width: 20, height: 20, display: 'block' }}
          />
          {unreadCount > 0 && (
            <Box
              sx={{
                position: 'absolute',
                top: 9,
                right: 10,
                width: 12,
                height: 12,
                borderRadius: '4px',
                bgcolor: COLORS.errorDot,
                border: '2px solid #FFFFFF',
              }}
            />
          )}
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
