import MenuIcon from '@mui/icons-material/Menu';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';

import calendarIcon from '../../assets/admin/nav-calendar.svg';
import facilitiesIcon from '../../assets/admin/nav-facilities.svg';
import logoutIcon from '../../assets/admin/nav-logout.svg';
import requestsIcon from '../../assets/admin/nav-requests.svg';
import statsIcon from '../../assets/admin/nav-stats.svg';
import logoBall from '../../assets/brand/logo-ball.svg';
import { useAuth } from '../../hooks/useAuth';
import { useBookings } from '../../hooks/useBookings';
import { COLORS, HEADING_FONT } from '../../theme';
import { toIsoDate } from '../../utils/date';

/** Width of the admin sidebar, in pixels. */
export const SIDEBAR_WIDTH = 240;

/**
 * Draws a one-colour Figma icon in `currentColor`, so the same file works on
 * the active (white) and inactive (slate) nav items.
 */
const MaskIcon = ({ src }: { src: string }) => (
  <Box
    aria-hidden
    sx={{
      width: 18,
      height: 18,
      flexShrink: 0,
      bgcolor: 'currentColor',
      mask: `url("${src}") center / contain no-repeat`,
      WebkitMask: `url("${src}") center / contain no-repeat`,
    }}
  />
);

const itemSx = {
  height: 44,
  width: '100%',
  px: '12px',
  gap: '12px',
  justifyContent: 'flex-start',
  borderRadius: '10px',
  color: COLORS.sidebarText,
  fontFamily: 'inherit',
  fontSize: 14,
  fontWeight: 500,
  textDecoration: 'none',
  '&:hover': { bgcolor: COLORS.sidebarHover },
  '&.active': { bgcolor: 'primary.main', color: '#FFFFFF', fontWeight: 600 },
  '&.Mui-focusVisible, &:focus-visible': {
    outline: '2px solid #FFFFFF',
    outlineOffset: '2px',
  },
} as const;

interface NavItemProps {
  to: string;
  icon: string;
  label: string;
  count?: number;
  onNavigate?: () => void;
}

const NavItem = ({ to, icon, label, count, onNavigate }: NavItemProps) => (
  <ButtonBase component={NavLink} to={to} onClick={onNavigate} sx={itemSx}>
    <MaskIcon src={icon} />
    <Box component="span" sx={{ flexGrow: 1, textAlign: 'left' }}>
      {label}
    </Box>
    {count !== undefined && count > 0 && (
      <Box
        component="span"
        aria-label={`${count} în așteptare`}
        sx={{
          minWidth: 24,
          height: 19,
          px: '8px',
          borderRadius: '20px',
          display: 'grid',
          placeItems: 'center',
          fontSize: 12,
          fontWeight: 700,
          bgcolor: COLORS.sidebarHover,
          color: COLORS.sidebarCount,
          '.active &': { bgcolor: '#FFFFFF', color: 'primary.main' },
        }}
      >
        {count}
      </Box>
    )}
  </ButtonBase>
);

const Logo = () => (
  <Stack direction="row" spacing="10px" sx={{ alignItems: 'center' }}>
    <Box
      sx={{
        width: 36,
        height: 36,
        borderRadius: '10px',
        bgcolor: 'primary.main',
        display: 'grid',
        placeItems: 'center',
        flexShrink: 0,
      }}
    >
      <Box
        component="img"
        src={logoBall}
        alt=""
        sx={{ width: 20, height: 20, display: 'block' }}
      />
    </Box>
    <Box>
      <Box
        sx={{
          fontFamily: HEADING_FONT,
          fontWeight: 800,
          fontSize: 17,
          lineHeight: '21px',
          color: '#FFFFFF',
        }}
      >
        Sport USV
      </Box>
      <Box
        sx={{ fontSize: 12, lineHeight: '15px', color: COLORS.sidebarMuted }}
      >
        Administrare
      </Box>
    </Box>
  </Stack>
);

interface SidebarProps {
  pendingCount: number;
  onNavigate?: () => void;
}

const Sidebar = ({ pendingCount, onNavigate }: SidebarProps) => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  return (
    <Stack
      sx={{
        width: SIDEBAR_WIDTH,
        height: '100%',
        bgcolor: COLORS.sidebarBackground,
        px: 2,
        pt: 3,
        pb: 3,
      }}
    >
      <Box sx={{ px: 1, mb: '30px' }}>
        <Logo />
      </Box>
      <Stack component="nav" aria-label="Administrare" spacing="6px">
        <NavItem
          to="/admin/bookings"
          icon={requestsIcon}
          label="Cereri"
          count={pendingCount}
          onNavigate={onNavigate}
        />
        <NavItem
          to="/admin/calendar"
          icon={calendarIcon}
          label="Calendar Master"
          onNavigate={onNavigate}
        />
        <NavItem
          to="/admin/facilities"
          icon={facilitiesIcon}
          label="Facilități"
          onNavigate={onNavigate}
        />
        <NavItem
          to="/admin/stats"
          icon={statsIcon}
          label="Statistici"
          onNavigate={onNavigate}
        />
      </Stack>
      <Box sx={{ flexGrow: 1 }} />
      <ButtonBase
        onClick={() => {
          logout();
          navigate('/login', { replace: true });
        }}
        sx={{ ...itemSx, fontWeight: 400 }}
      >
        <MaskIcon src={logoutIcon} />
        Ieșire
      </ButtonBase>
    </Stack>
  );
};

/**
 * Layout of the administrator pages: a dark sidebar with the admin
 * navigation (a drawer below `md`) and the routed content.
 *
 * @return The rendered layout.
 */
export function AdminLayout() {
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const pendingQuery = useBookings({ status: 'PENDING', from: toIsoDate() });
  const pendingCount = pendingQuery.data?.length ?? 0;

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <Box
        sx={{
          display: { xs: 'none', md: 'block' },
          position: 'fixed',
          inset: '0 auto 0 0',
          zIndex: (theme) => theme.zIndex.appBar,
        }}
      >
        <Sidebar pendingCount={pendingCount} />
      </Box>

      <Stack
        direction="row"
        sx={{
          display: { xs: 'flex', md: 'none' },
          position: 'sticky',
          top: 0,
          zIndex: (theme) => theme.zIndex.appBar,
          height: 56,
          px: 1.5,
          gap: 1,
          alignItems: 'center',
          bgcolor: COLORS.sidebarBackground,
        }}
      >
        <IconButton
          aria-label="Deschide meniul"
          onClick={() => setDrawerOpen(true)}
          sx={{ color: '#FFFFFF' }}
        >
          <MenuIcon />
        </IconButton>
        <Logo />
      </Stack>
      <Drawer
        open={isDrawerOpen}
        onClose={() => setDrawerOpen(false)}
        sx={{ display: { md: 'none' } }}
        slotProps={{ paper: { sx: { bgcolor: COLORS.sidebarBackground } } }}
      >
        <Sidebar
          pendingCount={pendingCount}
          onNavigate={() => setDrawerOpen(false)}
        />
      </Drawer>

      <Box
        component="main"
        sx={{
          ml: { md: `${SIDEBAR_WIDTH}px` },
          p: { xs: 2, sm: 3, md: 4 },
          minWidth: 0,
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
}
