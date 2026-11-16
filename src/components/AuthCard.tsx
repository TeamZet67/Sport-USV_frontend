import SportsSoccerIcon from '@mui/icons-material/SportsSoccer';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

/** Props of {@link AuthCard}. */
export interface AuthCardProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

/**
 * Centered card used by the login and registration pages.
 *
 * @param props The heading and the form.
 * @return The rendered card.
 */
export function AuthCard({ title, subtitle, children }: AuthCardProps) {
  return (
    <Box
      component="main"
      sx={{
        minHeight: '100vh',
        bgcolor: 'background.default',
        display: 'flex',
        alignItems: { xs: 'flex-start', sm: 'center' },
        justifyContent: 'center',
        px: 2,
        py: { xs: 4, sm: 6 },
      }}
    >
      <Paper
        variant="outlined"
        sx={{ width: '100%', maxWidth: 440, p: { xs: 3, sm: 4 } }}
      >
        <Stack spacing={1} sx={{ alignItems: 'center', mb: 3 }}>
          <SportsSoccerIcon color="primary" sx={{ fontSize: 40 }} />
          <Typography variant="overline" color="text.secondary">
            Sport Management USV
          </Typography>
          <Typography variant="h5" component="h1">
            {title}
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ textAlign: 'center' }}
          >
            {subtitle}
          </Typography>
        </Stack>
        {children}
      </Paper>
    </Box>
  );
}
