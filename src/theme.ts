import { createTheme } from '@mui/material/styles';

import type { FacilityType } from './types/facility';

/** Primary brand colour of the application. */
export const PRIMARY_COLOR = '#1D4ED8';

/** Colour tokens from the Figma design that the palette does not cover. */
export const COLORS = {
  primaryLight: '#DBEAFE',
  primarySubtle: '#BFDBFE',
  navActive: '#EEF2FF',
  pageBackground: '#F5F7FB',
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#334155',
  placeholder: '#757575',
  border: '#E2E8F0',
  inputBorder: '#CBD5E1',
  successText: '#15803D',
  successBackground: '#DCFCE7',
  warningText: '#92400E',
  warningBackground: '#FEF3C7',
  errorDot: '#DC2626',
  disabledBackground: '#F1F5F9',
} as const;

/** Background tint used for each facility type (cards, list tiles). */
export const FACILITY_TYPE_COLORS: Readonly<Record<FacilityType, string>> = {
  SPORTS_FIELD: COLORS.successBackground,
  POOL: COLORS.primaryLight,
  GYM: COLORS.warningBackground,
};

/** Font stack for headings and the brand name. */
export const HEADING_FONT = '"Plus Jakarta Sans", "Inter", sans-serif';

const BODY_FONT = '"Inter", "Segoe UI", Roboto, sans-serif';

/** Material UI theme shared by the whole application. */
export const theme = createTheme({
  palette: {
    primary: { main: PRIMARY_COLOR },
    success: { main: COLORS.successText, light: COLORS.successBackground },
    warning: { main: '#B45309', light: COLORS.warningBackground },
    error: { main: COLORS.errorDot },
    background: { default: COLORS.pageBackground, paper: '#FFFFFF' },
    text: { primary: COLORS.textPrimary, secondary: COLORS.textSecondary },
    divider: COLORS.border,
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: BODY_FONT,
    h1: {
      fontFamily: HEADING_FONT,
      fontWeight: 800,
      fontSize: '1.875rem',
      lineHeight: 1.25,
      letterSpacing: '-0.3px',
    },
    h2: { fontFamily: HEADING_FONT, fontWeight: 700 },
    h3: { fontFamily: HEADING_FONT, fontWeight: 700 },
    h4: { fontFamily: HEADING_FONT, fontWeight: 700 },
    h5: { fontFamily: HEADING_FONT, fontWeight: 700 },
    h6: { fontFamily: HEADING_FONT, fontWeight: 700 },
    button: { fontWeight: 600 },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { textTransform: 'none' } },
    },
    MuiPaper: {
      styleOverrides: {
        outlined: { borderColor: COLORS.border },
      },
    },
    MuiCard: {
      styleOverrides: { root: { borderRadius: 16 } },
    },
  },
});
