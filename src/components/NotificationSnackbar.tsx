import Alert from '@mui/material/Alert';
import type { AlertColor } from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import type { SnackbarCloseReason } from '@mui/material/Snackbar';

const SUCCESS_HIDE_DURATION_MS = 4000;
const ERROR_HIDE_DURATION_MS = 8000;

/** A message shown to the user after an operation. */
export interface Notification {
  /** Unique id, so consecutive identical messages are shown again. */
  id: number;
  message: string;
  severity: AlertColor;
}

/** Props of {@link NotificationSnackbar}. */
export interface NotificationSnackbarProps {
  notification: Notification | null;
  onClose: () => void;
}

/**
 * Shows success and error messages in a snackbar.
 *
 * @param props The current notification and the close callback.
 * @return The rendered snackbar.
 */
export function NotificationSnackbar({
  notification,
  onClose,
}: NotificationSnackbarProps) {
  const handleSnackbarClose = (
    _event: unknown,
    reason: SnackbarCloseReason,
  ) => {
    if (reason !== 'clickaway') {
      onClose();
    }
  };

  return (
    <Snackbar
      key={notification?.id}
      open={notification !== null}
      autoHideDuration={
        notification?.severity === 'success'
          ? SUCCESS_HIDE_DURATION_MS
          : ERROR_HIDE_DURATION_MS
      }
      onClose={handleSnackbarClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
    >
      <Alert
        onClose={onClose}
        severity={notification?.severity ?? 'info'}
        variant="filled"
        sx={{ width: '100%' }}
      >
        {notification?.message}
      </Alert>
    </Snackbar>
  );
}
