import AddIcon from '@mui/icons-material/Add';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';

import { getErrorMessage } from '../api/httpClient';
import { DeleteFacilityDialog } from '../components/DeleteFacilityDialog';
import { FacilityFormDialog } from '../components/FacilityFormDialog';
import { FacilityList } from '../components/FacilityList';
import type { Notification } from '../components/NotificationSnackbar';
import { NotificationSnackbar } from '../components/NotificationSnackbar';
import {
  useCreateFacility,
  useDeleteFacility,
  useFacilities,
  useUpdateFacility,
} from '../hooks/useFacilities';
import type { Facility, FacilityInput, FacilityType } from '../types/facility';
import { FACILITY_TYPE_LABELS, FACILITY_TYPES } from '../types/facility';

const ALL_TYPES = 'ALL';

interface FormDialogState {
  open: boolean;
  facility: Facility | null;
  /** Changes on every opening so the form is reset. */
  key: number;
}

const parseType = (value: string | null): FacilityType | undefined =>
  FACILITY_TYPES.find((type) => type === value);

/** Props of {@link FacilitiesPage}. */
export interface FacilitiesPageProps {
  /** Shows the add, edit and delete actions (administrators only). */
  canManage: boolean;
}

/**
 * Facilities page: lists and filters facilities; administrators can also
 * add, edit and delete them.
 *
 * @param props Whether the management actions are shown.
 * @return The rendered page.
 */
export function FacilitiesPage({ canManage }: FacilitiesPageProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const typeFilter = parseType(searchParams.get('type'));
  const navigate = useNavigate();
  const location = useLocation();
  const facilitiesQuery = useFacilities({
    type: typeFilter,
    active: canManage ? undefined : true,
  });
  const createMutation = useCreateFacility();
  const updateMutation = useUpdateFacility();
  const [formDialog, setFormDialog] = useState<FormDialogState>({
    open: false,
    facility: null,
    key: 0,
  });
  const activeMutation = formDialog.facility ? updateMutation : createMutation;
  const deleteMutation = useDeleteFacility();
  const [facilityToDelete, setFacilityToDelete] = useState<Facility | null>(
    null,
  );
  const [isDeleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [notification, setNotification] = useState<Notification | null>(null);

  const notify = (severity: Notification['severity'], message: string) => {
    setNotification({ id: Date.now(), severity, message });
  };

  const notifyError = (error: unknown) => {
    notify('error', getErrorMessage(error));
  };

  const openFormDialog = (facility: Facility | null) => {
    createMutation.reset();
    updateMutation.reset();
    setFormDialog((current) => ({
      open: true,
      facility,
      key: current.key + 1,
    }));
  };

  const closeFormDialog = () => {
    setFormDialog((current) => ({ ...current, open: false }));
  };

  const openDeleteDialog = (facility: Facility) => {
    deleteMutation.reset();
    setFacilityToDelete(facility);
    setDeleteDialogOpen(true);
  };

  const closeDeleteDialog = () => {
    setDeleteDialogOpen(false);
  };

  const handleDeleteConfirm = () => {
    if (facilityToDelete) {
      deleteMutation.mutate(facilityToDelete.id, {
        onSuccess: () => {
          closeDeleteDialog();
          notify(
            'success',
            `Facilitatea „${facilityToDelete.name}” a fost ștearsă.`,
          );
        },
        onError: (error) => {
          closeDeleteDialog();
          notifyError(error);
        },
      });
    }
  };

  const handleFormSubmit = (input: FacilityInput) => {
    if (formDialog.facility) {
      updateMutation.mutate(
        { id: formDialog.facility.id, input },
        {
          onSuccess: (facility) => {
            closeFormDialog();
            notify(
              'success',
              `Facilitatea „${facility.name}” a fost actualizată.`,
            );
          },
          onError: notifyError,
        },
      );
    } else {
      createMutation.mutate(input, {
        onSuccess: (facility) => {
          closeFormDialog();
          notify('success', `Facilitatea „${facility.name}” a fost adăugată.`);
        },
        onError: notifyError,
      });
    }
  };

  const handleTypeChange = (value: string) => {
    setSearchParams(value === ALL_TYPES ? {} : { type: value });
  };

  const renderContent = () => {
    if (facilitiesQuery.isPending) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress aria-label="Se încarcă facilitățile" />
        </Box>
      );
    }
    if (facilitiesQuery.isError) {
      return (
        <Alert
          severity="error"
          action={
            <Button color="inherit" onClick={() => facilitiesQuery.refetch()}>
              Reîncearcă
            </Button>
          }
        >
          {getErrorMessage(facilitiesQuery.error)}
        </Alert>
      );
    }
    if (facilitiesQuery.data.length === 0) {
      return (
        <Paper variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="text.secondary">
            {typeFilter
              ? 'Nu există facilități de acest tip.'
              : 'Nu există facilități înregistrate.'}
          </Typography>
        </Paper>
      );
    }
    return (
      <FacilityList
        facilities={facilitiesQuery.data}
        onOpen={(facility) =>
          navigate(`/facilities/${facility.id}`, {
            state: { from: `${location.pathname}${location.search}` },
          })
        }
        onEdit={canManage ? openFormDialog : undefined}
        onDelete={canManage ? openDeleteDialog : undefined}
      />
    );
  };

  return (
    <Stack spacing={3}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{
          justifyContent: 'space-between',
          alignItems: { xs: 'stretch', sm: 'center' },
        }}
      >
        <Typography variant="h5" component="h1">
          {canManage ? 'Gestionare facilități' : 'Facilități sportive'}
        </Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField
            select
            size="small"
            label="Tip facilitate"
            value={typeFilter ?? ALL_TYPES}
            onChange={(event) => handleTypeChange(event.target.value)}
            sx={{ minWidth: { sm: 220 } }}
          >
            <MenuItem value={ALL_TYPES}>Toate tipurile</MenuItem>
            {FACILITY_TYPES.map((type) => (
              <MenuItem key={type} value={type}>
                {FACILITY_TYPE_LABELS[type]}
              </MenuItem>
            ))}
          </TextField>
          {canManage && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => openFormDialog(null)}
            >
              Adaugă facilitate
            </Button>
          )}
        </Stack>
      </Stack>
      {renderContent()}
      <FacilityFormDialog
        key={formDialog.key}
        open={formDialog.open}
        facility={formDialog.facility}
        isSubmitting={activeMutation.isPending}
        onClose={closeFormDialog}
        onSubmit={handleFormSubmit}
      />
      <DeleteFacilityDialog
        open={isDeleteDialogOpen}
        facility={facilityToDelete}
        isDeleting={deleteMutation.isPending}
        onCancel={closeDeleteDialog}
        onConfirm={handleDeleteConfirm}
      />
      <NotificationSnackbar
        notification={notification}
        onClose={() => setNotification(null)}
      />
    </Stack>
  );
}
