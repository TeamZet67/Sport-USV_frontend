import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

import { COLORS, HEADING_FONT } from '../../theme';

/** Props of {@link AdminPageHeader}. */
export interface AdminPageHeaderProps {
  title: string;
  subtitle?: string;
  /** Controls on the right (filters, navigation, buttons). */
  actions?: ReactNode;
}

/**
 * Title row of an admin page: the 28px title, an optional subtitle, and
 * controls on the right that wrap under the title on narrow screens.
 *
 * @param props The title, subtitle and controls.
 * @return The rendered header.
 */
export function AdminPageHeader({
  title,
  subtitle,
  actions,
}: AdminPageHeaderProps) {
  return (
    <Stack
      direction={{ xs: 'column', lg: 'row' }}
      sx={{
        justifyContent: 'space-between',
        alignItems: { xs: 'stretch', lg: subtitle ? 'flex-start' : 'center' },
        gap: 2,
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Typography
          component="h1"
          sx={{
            fontFamily: HEADING_FONT,
            fontWeight: 800,
            fontSize: 28,
            lineHeight: '35px',
            color: 'text.primary',
          }}
        >
          {title}
        </Typography>
        {subtitle && (
          <Typography
            sx={{
              mt: 1,
              fontSize: 15,
              lineHeight: '19px',
              color: COLORS.textSecondary,
            }}
          >
            {subtitle}
          </Typography>
        )}
      </Box>
      {actions && (
        <Stack
          direction="row"
          sx={{
            gap: 1,
            flexWrap: 'wrap',
            alignItems: 'center',
            mt: { lg: subtitle ? '4px' : 0 },
          }}
        >
          {actions}
        </Stack>
      )}
    </Stack>
  );
}

/** `sx` for the 44px white selects of the admin filters. */
export const adminSelectSx = {
  minWidth: 150,
  '& .MuiOutlinedInput-root': {
    height: 44,
    borderRadius: '10px',
    bgcolor: 'background.paper',
    fontSize: 14,
  },
  '& .MuiSelect-select': { pl: 2 },
  '& .MuiOutlinedInput-notchedOutline': { borderColor: COLORS.inputBorder },
} as const;
