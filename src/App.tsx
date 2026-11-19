import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Toolbar from '@mui/material/Toolbar';
import {
  Link,
  Navigate,
  NavLink,
  Outlet,
  Route,
  Routes,
} from 'react-router-dom';

import logoBall from './assets/brand/logo-ball.svg';
import { homePathFor } from './auth/authContext';
import { AuthGuard } from './components/AuthGuard';
import { NotificationsMenu } from './components/NotificationsMenu';
import { UserMenu } from './components/UserMenu';
import { useAuth } from './hooks/useAuth';
import { AdminBookingsPage } from './pages/AdminBookingsPage';
import { AuthPage } from './pages/AuthPage';
import { BookingConfirmPage } from './pages/BookingConfirmPage';
import { FacilitiesPage } from './pages/FacilitiesPage';
import { FacilityDetailsPage } from './pages/FacilityDetailsPage';
import { HomePage } from './pages/HomePage';
import { MyBookingsPage } from './pages/MyBookingsPage';
import { COLORS, HEADING_FONT } from './theme';

const navButtonSx = {
  height: 40,
  px: 2,
  fontSize: 14,
  fontWeight: 500,
  color: 'text.secondary',
  '&.active': {
    bgcolor: COLORS.navActive,
    color: 'primary.main',
    fontWeight: 600,
  },
} as const;

/** Logo tile and application name, linking to the user's home page. */
function Brand() {
  const { user } = useAuth();
  return (
    <Stack
      component={Link}
      to={user ? homePathFor(user.role) : '/'}
      direction="row"
      spacing={1.25}
      sx={{ alignItems: 'center', textDecoration: 'none', flexShrink: 0 }}
    >
      <Box
        sx={{
          width: 36,
          height: 36,
          borderRadius: '10px',
          bgcolor: 'primary.main',
          display: 'grid',
          placeItems: 'center',
        }}
      >
        <Box
          component="img"
          src={logoBall}
          alt=""
          sx={{ width: 20, height: 20, display: 'block' }}
        />
      </Box>
      <Box
        component="span"
        sx={{
          fontFamily: HEADING_FONT,
          fontWeight: 800,
          fontSize: 18,
          color: 'text.primary',
          display: { xs: 'none', sm: 'inline' },
        }}
      >
        Sport USV
      </Box>
    </Stack>
  );
}

/** Page layout with the application bar and the routed content. */
export function AppLayout() {
  const { isAdmin } = useAuth();
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: 'background.paper',
          color: 'text.primary',
          borderBottom: `1px solid ${COLORS.border}`,
        }}
      >
        <Toolbar
          sx={{
            minHeight: { xs: 72 },
            px: { xs: 2, md: 4 },
            gap: { xs: 1, sm: 3.5 },
          }}
        >
          <Brand />
          <Stack
            component="nav"
            aria-label="Navigare principală"
            direction="row"
            spacing={0.5}
            sx={{ flexGrow: 1, overflowX: 'auto', whiteSpace: 'nowrap' }}
          >
            <Button component={NavLink} to="/facilities" end sx={navButtonSx}>
              Facilități
            </Button>
            {!isAdmin && (
              <Button component={NavLink} to="/bookings" sx={navButtonSx}>
                Rezervările mele
              </Button>
            )}
            {isAdmin && (
              <Button
                component={NavLink}
                to="/admin/facilities"
                sx={navButtonSx}
              >
                Administrare
              </Button>
            )}
            {isAdmin && (
              <Button component={NavLink} to="/admin/bookings" sx={navButtonSx}>
                Cereri
              </Button>
            )}
          </Stack>
          <Stack direction="row" spacing={1.75} sx={{ alignItems: 'center' }}>
            <NotificationsMenu />
            <UserMenu />
          </Stack>
        </Toolbar>
      </AppBar>
      <Box
        component="main"
        sx={{
          maxWidth: 1280,
          mx: 'auto',
          px: { xs: 2, sm: 3, lg: 6.5 },
          py: { xs: 2, sm: 4 },
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
}

/** Sends a logged-in user to the home page of their role. */
function HomeRedirect() {
  const { user } = useAuth();
  return <Navigate to={user ? homePathFor(user.role) : '/login'} replace />;
}

/** Root component: declares the application routes. */
export function App() {
  return (
    <Routes>
      {/* One element for both paths, so toggling keeps it mounted. */}
      <Route element={<AuthPage />}>
        <Route path="login" />
        <Route path="register" />
      </Route>
      <Route element={<AuthGuard />}>
        <Route element={<AppLayout />}>
          <Route index element={<HomeRedirect />} />
          <Route path="facilities" element={<HomePage />} />
          <Route
            path="facilities/:facilityId"
            element={<FacilityDetailsPage />}
          />
          <Route
            path="facilities/:facilityId/confirm"
            element={<BookingConfirmPage />}
          />
          <Route path="bookings" element={<MyBookingsPage />} />
          <Route path="admin" element={<AuthGuard role="ADMIN" />}>
            <Route index element={<Navigate to="facilities" replace />} />
            <Route path="facilities" element={<FacilitiesPage canManage />} />
            <Route path="bookings" element={<AdminBookingsPage />} />
          </Route>
          <Route path="*" element={<HomeRedirect />} />
        </Route>
      </Route>
    </Routes>
  );
}
