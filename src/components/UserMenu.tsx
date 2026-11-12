import LogoutIcon from '@mui/icons-material/Logout';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useState } from 'react';

import { useAuth } from '../hooks/useAuth';
import type { UserRole } from '../types/auth';

const ROLE_LABELS: Readonly<Record<UserRole, string>> = {
  STUDENT: 'Student',
  ADMIN: 'Administrator',
};

/**
 * Avatar button in the app bar that shows the logged-in user and the
 * logout action.
 *
 * @return The rendered menu, or nothing when logged out.
 */
export function UserMenu() {
  const { user, logout } = useAuth();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  if (!user) {
    return null;
  }

  const initials = `${user.firstName[0] ?? ''}${user.lastName[0] ?? ''}`;

  return (
    <>
      <Tooltip title="Contul meu">
        <IconButton
          onClick={(event) => setAnchor(event.currentTarget)}
          aria-label="Contul meu"
          aria-haspopup="menu"
          aria-expanded={anchor ? 'true' : undefined}
          sx={{ p: 0.5 }}
        >
          <Avatar
            sx={{
              width: 34,
              height: 34,
              fontSize: 15,
              bgcolor: 'primary.contrastText',
              color: 'primary.main',
            }}
          >
            {initials.toUpperCase()}
          </Avatar>
        </IconButton>
      </Tooltip>
      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Stack spacing={0.5} sx={{ px: 2, py: 1, maxWidth: 280 }}>
          <Typography variant="subtitle2" noWrap>
            {user.firstName} {user.lastName}
          </Typography>
          <Typography variant="body2" color="text.secondary" noWrap>
            {user.email}
          </Typography>
          <Chip
            size="small"
            label={ROLE_LABELS[user.role]}
            color={user.role === 'ADMIN' ? 'primary' : 'default'}
            sx={{ alignSelf: 'flex-start' }}
          />
        </Stack>
        <Divider />
        <MenuItem
          onClick={() => {
            setAnchor(null);
            logout();
          }}
        >
          <ListItemIcon>
            <LogoutIcon fontSize="small" />
          </ListItemIcon>
          Deconectare
        </MenuItem>
      </Menu>
    </>
  );
}
