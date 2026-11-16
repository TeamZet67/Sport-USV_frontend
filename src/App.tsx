import SportsSoccerIcon from '@mui/icons-material/SportsSoccer';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import { Navigate, NavLink, Outlet, Route, Routes } from 'react-router-dom';

import { homePathFor } from './auth/authContext';
import { AuthGuard } from './components/AuthGuard';
import { NotificationsMenu } from './components/NotificationsMenu';
import { UserMenu } from './components/UserMenu';
import { useAuth } from './hooks/useAuth';
import { AdminBookingsPage } from './pages/AdminBookingsPage';
import { FacilitiesPage } from './pages/FacilitiesPage';
import { FacilityDetailsPage } from './pages/FacilityDetailsPage';
import { LoginPage } from './pages/LoginPage';
import { MyBookingsPage } from './pages/MyBookingsPage';
import { RegisterPage } from './pages/RegisterPage';

const navButtonSx = {
  color: 'inherit',
  '&.active': { bgcolor: 'rgba(255, 255, 255, 0.16)' },
} as const;

/** Page layout with the application bar and the routed content. */
export function AppLayout() {
  const { isAdmin } = useAuth();
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar position="sticky">
        <Toolbar sx={{ gap: 1 }}>
          <SportsSoccerIcon sx={{ mr: 0.5 }} />
          <Typography
            variant="h6"
            component="div"
            noWrap
            sx={{ display: { xs: 'none', sm: 'block' }, mr: 2 }}
          >
            Sport Management USV
          </Typography>
          <Stack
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
          <NotificationsMenu />
          <UserMenu />
        </Toolbar>
      </AppBar>
      <Container component="main" maxWidth="lg" sx={{ py: { xs: 2, sm: 4 } }}>
        <Outlet />
      </Container>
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
      <Route path="login" element={<LoginPage />} />
      <Route path="register" element={<RegisterPage />} />
      <Route element={<AuthGuard />}>
        <Route element={<AppLayout />}>
          <Route index element={<HomeRedirect />} />
          <Route
            path="facilities"
            element={<FacilitiesPage canManage={false} />}
          />
          <Route
            path="facilities/:facilityId"
            element={<FacilityDetailsPage />}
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
