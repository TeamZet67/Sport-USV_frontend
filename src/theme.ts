import { createTheme } from '@mui/material/styles';

import type { BookingStatus } from './types/booking';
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
  warningTextStrong: '#78350F',
  successTextStrong: '#166534',
  modifiedBackground: '#EDE9FE',
  modifiedText: '#5B21B6',
  dangerBackground: '#FEE2E2',
  dangerText: '#991B1B',
  dangerButtonText: '#B91C1C',
  dangerButtonBorder: '#FCA5A5',
  sidebarBackground: '#0F172A',
  sidebarHover: '#1E293B',
  sidebarText: '#CBD5E1',
  sidebarMuted: '#94A3B8',
  sidebarCount: '#FDE68A',
  pendingBorder: '#B45309',
  occupancyBlocked: '#94A3B8',
  errorDot: '#DC2626',
  disabledBackground: '#F1F5F9',
  slotFreeBackground: '#F0FDF4',
  slotFreeBorder: '#BBF7D0',
  slotFreeHover: '#DCFCE7',
  legendFreeBorder: '#86EFAC',
} as const;

/** Background tint used for each facility type (cards, list tiles). */
export const FACILITY_TYPE_COLORS: Readonly<Record<FacilityType, string>> = {
  SPORTS_FIELD: COLORS.successBackground,
  POOL: COLORS.primaryLight,
  GYM: COLORS.warningBackground,
};

/** Background and text colour of a status pill or date tile. */
export interface StatusColors {
  background: string;
  text: string;
}

/** Colours of each booking status (pills and date tiles). */
export const BOOKING_STATUS_COLORS: Readonly<
  Record<BookingStatus, StatusColors>
> = {
  PENDING: { background: COLORS.warningBackground, text: COLORS.warningText },
  ACCEPTED: {
    background: COLORS.successBackground,
    text: COLORS.successTextStrong,
  },
  REJECTED: { background: COLORS.dangerBackground, text: COLORS.dangerText },
  CANCELLED: {
    background: COLORS.disabledBackground,
    text: COLORS.textSecondary,
  },
};

/** Colours of a booking that an administrator moved ("Modificată"). */
export const MODIFIED_STATUS_COLORS: StatusColors = {
  background: COLORS.modifiedBackground,
  text: COLORS.modifiedText,
};

/** Width of the custom scrollbar, in pixels. */
export const SCROLLBAR_SIZE = 10;

/**
 * Global scrollbar style: a slim rounded slate thumb on a transparent track,
 * darker on hover. Applied to every scrolling element (page, menus, dialogs,
 * tables, inner scroll areas) through `CssBaseline`.
 */
const SCROLLBAR_STYLES = {
  // Chrome ignores the ::-webkit-scrollbar rules when these standard
  // properties are set, so only browsers without them (Firefox) get these.
  '@supports not selector(::-webkit-scrollbar)': {
    '*': {
      scrollbarWidth: 'thin',
      scrollbarColor: `${COLORS.inputBorder} transparent`,
    },
  },
  '*::-webkit-scrollbar': {
    width: SCROLLBAR_SIZE,
    height: SCROLLBAR_SIZE,
  },
  '*::-webkit-scrollbar-track, *::-webkit-scrollbar-corner': {
    background: 'transparent',
  },
  '*::-webkit-scrollbar-thumb': {
    backgroundColor: COLORS.inputBorder,
    borderRadius: SCROLLBAR_SIZE,
    border: '3px solid transparent',
    backgroundClip: 'content-box',
  },
  '*::-webkit-scrollbar-thumb:hover': { backgroundColor: '#94A3B8' },
  '*::-webkit-scrollbar-thumb:active': { backgroundColor: '#64748B' },
} as const;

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
    MuiCssBaseline: {
      styleOverrides: SCROLLBAR_STYLES,
    },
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
    MuiDialog: {
      styleOverrides: { paper: { borderRadius: 16 } },
    },
    MuiDialogActions: {
      styleOverrides: { root: { padding: '0 24px 20px', gap: 8 } },
    },
  },
});
