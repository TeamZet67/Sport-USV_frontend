import { createTheme } from '@mui/material/styles';

/** Primary brand colour of the application. */
export const PRIMARY_COLOR = '#1E5AA8';

/** Material UI theme shared by the whole application. */
export const theme = createTheme({
  palette: {
    primary: { main: PRIMARY_COLOR },
    background: { default: '#F5F7FA' },
  },
  shape: { borderRadius: 8 },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { textTransform: 'none' } },
    },
  },
});
