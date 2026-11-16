import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';

import { COLORS, HEADING_FONT, SCROLLBAR_SIZE, scrollbarSx } from '../../theme';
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

/** Card padding: 24px on phones, 36px from `sm` (as in the design). */
const CARD_PADDING = { xs: 3, sm: 4.5 } as const;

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
        height: '100dvh',
        overflow: 'hidden',
        display: 'grid',
        gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '1fr 1fr' },
        bgcolor: 'background.default',
      }}
    >
      <Box sx={{ display: { xs: 'none', md: 'block' }, minHeight: 0 }}>
        <BrandPanel />
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        <Box
          sx={{
            display: { xs: 'flex', md: 'none' },
            alignItems: 'center',
            flexShrink: 0,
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
            minHeight: 0,
            display: 'flex',
            alignItems: { xs: 'flex-start', md: 'center' },
            justifyContent: 'center',
            px: 2,
            py: { xs: 2, md: 4 },
          }}
        >
          <Paper
            variant="outlined"
            sx={{
              width: '100%',
              maxWidth: 420,
              maxHeight: '100%',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              borderRadius: '20px',
              boxShadow: '0 12px 20px rgba(15, 23, 42, 0.08)',
            }}
          >
            <Box sx={{ px: CARD_PADDING, pt: CARD_PADDING, flexShrink: 0 }}>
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
            </Box>
            <Box
              sx={{
                ...scrollbarSx,
                flex: '1 1 auto',
                minHeight: 0,
                overflowY: 'auto',
                overscrollBehavior: 'contain',
                scrollbarGutter: 'stable',
                // Scroll shadows: white covers that move with the content
                // hide the shadows until there is more to scroll.
                background: [
                  'linear-gradient(#FFFFFF 30%, rgba(255,255,255,0)) top / 100% 32px no-repeat local',
                  'linear-gradient(rgba(255,255,255,0), #FFFFFF 70%) bottom / 100% 32px no-repeat local',
                  'radial-gradient(farthest-side at 50% 0, rgba(15,23,42,0.14), rgba(15,23,42,0)) top / 100% 10px no-repeat scroll',
                  'radial-gradient(farthest-side at 50% 100%, rgba(15,23,42,0.14), rgba(15,23,42,0)) bottom / 100% 10px no-repeat scroll',
                ].join(', '),
                pt: 2.5,
                pb: CARD_PADDING,
                pl: CARD_PADDING,
                // The scrollbar sits inside the right padding, so the form
                // stays aligned with the heading above it.
                pr: {
                  xs: `calc(24px - ${SCROLLBAR_SIZE}px)`,
                  sm: `calc(36px - ${SCROLLBAR_SIZE}px)`,
                },
              }}
            >
              {children}
            </Box>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
}
