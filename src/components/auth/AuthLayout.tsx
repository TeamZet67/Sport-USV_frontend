import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';

import { COLORS, HEADING_FONT } from '../../theme';
import { BrandLogo, BrandPanel } from './BrandPanel';

const segmentSx = {
  flex: 1,
  height: 40,
  display: 'grid',
  placeItems: 'center',
  borderRadius: '9px',
  fontSize: 14,
  fontWeight: 600,
  color: COLORS.textSecondary,
  textDecoration: 'none',
  transition: 'background-color 150ms, color 150ms',
  '&:hover': { color: COLORS.textPrimary },
  '&.active': {
    bgcolor: '#FFFFFF',
    color: COLORS.textPrimary,
    boxShadow: '0 1px 1.5px rgba(15, 23, 42, 0.12)',
  },
  '&:focus-visible': {
    outline: `2px solid ${COLORS.textPrimary}`,
    outlineOffset: 1,
  },
} as const;

/** Switch between the login and registration pages. */
const AuthSwitch = () => (
  <Box
    component="nav"
    aria-label="Autentificare sau creare cont"
    sx={{
      mt: 2.5,
      p: 0.5,
      height: 48,
      display: 'flex',
      borderRadius: '12px',
      bgcolor: COLORS.disabledBackground,
    }}
  >
    <Box component={NavLink} to="/login" sx={segmentSx}>
      Autentificare
    </Box>
    <Box component={NavLink} to="/register" sx={segmentSx}>
      Creare cont
    </Box>
  </Box>
);

/** Props of {@link AuthLayout}. */
export interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

/**
 * Split-screen layout of the login and registration pages: the brand panel
 * on the left and the form card on the right.
 *
 * @param props The card heading and the form.
 * @return The rendered page.
 */
export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '1fr 1fr' },
        bgcolor: 'background.default',
      }}
    >
      <Box
        sx={{
          display: { xs: 'none', md: 'block' },
          position: 'sticky',
          top: 0,
          height: '100vh',
          alignSelf: 'start',
        }}
      >
        <BrandPanel />
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column' }}>
        <Box
          sx={{
            display: { xs: 'flex', md: 'none' },
            alignItems: 'center',
            height: 64,
            px: 2,
            bgcolor: 'primary.main',
          }}
        >
          <BrandLogo size={36} />
        </Box>
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            display: 'flex',
            alignItems: { xs: 'flex-start', md: 'center' },
            justifyContent: 'center',
            px: 2,
            py: { xs: 3, md: 6 },
          }}
        >
          <Paper
            variant="outlined"
            sx={{
              width: '100%',
              maxWidth: 420,
              p: { xs: 3, sm: 4.5 },
              borderRadius: '20px',
              boxShadow: '0 12px 20px rgba(15, 23, 42, 0.08)',
            }}
          >
            <Typography
              component="h1"
              sx={{
                fontFamily: HEADING_FONT,
                fontWeight: 700,
                fontSize: 26,
                lineHeight: '33px',
              }}
            >
              {title}
            </Typography>
            <Typography
              sx={{
                mt: 1,
                fontSize: 14,
                lineHeight: '17px',
                color: 'text.secondary',
              }}
            >
              {subtitle}
            </Typography>
            <AuthSwitch />
            <Box sx={{ mt: 2.5 }}>{children}</Box>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
}
