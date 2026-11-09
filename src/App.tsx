import SportsSoccerIcon from '@mui/icons-material/SportsSoccer';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import { Navigate, Outlet, Route, Routes } from 'react-router-dom';

import { FacilitiesPage } from './pages/FacilitiesPage';

/** Page layout with the application bar and the routed content. */
export function AppLayout() {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar position="sticky">
        <Toolbar>
          <SportsSoccerIcon sx={{ mr: 1.5 }} />
          <Typography variant="h6" component="div" noWrap>
            Sport Management USV
          </Typography>
        </Toolbar>
      </AppBar>
      <Container component="main" maxWidth="lg" sx={{ py: { xs: 2, sm: 4 } }}>
        <Outlet />
      </Container>
    </Box>
  );
}

/** Root component: declares the application routes. */
export function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<FacilitiesPage />} />
        <Route path="facilities" element={<Navigate to="/" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
