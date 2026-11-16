import LogoutIcon from '@mui/icons-material/Logout';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import ListItemIcon from '@mui/material/ListItemIcon';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useState } from 'react';

import { useAuth } from '../hooks/useAuth';
import { COLORS } from '../theme';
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
        <ButtonBase
          onClick={(event) => setAnchor(event.currentTarget)}
          aria-label="Contul meu"
          aria-haspopup="menu"
          aria-expanded={anchor ? 'true' : undefined}
          sx={{ gap: 1.25, borderRadius: '24px', pr: { md: 1 } }}
        >
          <Avatar
            sx={{
              width: 40,
              height: 40,
              fontSize: 14,
              fontWeight: 700,
              bgcolor: COLORS.primaryLight,
              color: 'primary.main',
            }}
          >
            {initials.toUpperCase()}
          </Avatar>
          <Box
            sx={{
              display: { xs: 'none', md: 'block' },
              textAlign: 'left',
              fontSize: 13,
              lineHeight: 'normal',
            }}
          >
            <Box sx={{ fontWeight: 700, color: 'text.primary' }}>
              {user.firstName} {user.lastName}
            </Box>
            <Box sx={{ color: 'text.secondary' }}>{ROLE_LABELS[user.role]}</Box>
          </Box>
        </ButtonBase>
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
