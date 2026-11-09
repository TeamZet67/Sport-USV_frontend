import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';

import type { Facility } from '../types/facility';

/** Props of {@link DeleteFacilityDialog}. */
export interface DeleteFacilityDialogProps {
  open: boolean;
  facility: Facility | null;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

/**
 * Asks for confirmation before a facility is deleted.
 *
 * @param props Dialog state, the facility and the callbacks.
 * @return The rendered dialog.
 */
export function DeleteFacilityDialog({
  open,
  facility,
  isDeleting,
  onCancel,
  onConfirm,
}: DeleteFacilityDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={isDeleting ? undefined : onCancel}
      aria-labelledby="delete-facility-title"
      maxWidth="xs"
      fullWidth
    >
      <DialogTitle id="delete-facility-title">Ștergere facilitate</DialogTitle>
      <DialogContent>
        <DialogContentText>
          Sigur doriți să ștergeți facilitatea <strong>{facility?.name}</strong>
          ? Operația nu poate fi anulată.
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel} disabled={isDeleting}>
          Renunță
        </Button>
        <Button
          color="error"
          variant="contained"
          onClick={onConfirm}
          loading={isDeleting}
        >
          Șterge
        </Button>
      </DialogActions>
    </Dialog>
  );
}
