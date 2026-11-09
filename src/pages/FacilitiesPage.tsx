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
import { useSearchParams } from 'react-router-dom';

import { getErrorMessage } from '../api/httpClient';
import { DeleteFacilityDialog } from '../components/DeleteFacilityDialog';
import { FacilityFormDialog } from '../components/FacilityFormDialog';
import { FacilityList } from '../components/FacilityList';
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

/**
 * Facility management page: lists, filters and manages facilities.
 *
 * @return The rendered page.
 */
export function FacilitiesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const typeFilter = parseType(searchParams.get('type'));
  const facilitiesQuery = useFacilities({ type: typeFilter });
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
        onSuccess: closeDeleteDialog,
      });
    }
  };

  const handleFormSubmit = (input: FacilityInput) => {
    const options = { onSuccess: closeFormDialog };
    if (formDialog.facility) {
      updateMutation.mutate({ id: formDialog.facility.id, input }, options);
    } else {
      createMutation.mutate(input, options);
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
        onEdit={(facility) => openFormDialog(facility)}
        onDelete={(facility) => openDeleteDialog(facility)}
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
          Gestionare facilități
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
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => openFormDialog(null)}
          >
            Adaugă facilitate
          </Button>
        </Stack>
      </Stack>
      {renderContent()}
      <FacilityFormDialog
        key={formDialog.key}
        open={formDialog.open}
        facility={formDialog.facility}
        isSubmitting={activeMutation.isPending}
        submitError={
          activeMutation.isError ? getErrorMessage(activeMutation.error) : null
        }
        onClose={closeFormDialog}
        onSubmit={handleFormSubmit}
      />
      <DeleteFacilityDialog
        open={isDeleteDialogOpen}
        facility={facilityToDelete}
        isDeleting={deleteMutation.isPending}
        errorMessage={
          deleteMutation.isError ? getErrorMessage(deleteMutation.error) : null
        }
        onCancel={closeDeleteDialog}
        onConfirm={handleDeleteConfirm}
      />
    </Stack>
  );
}
