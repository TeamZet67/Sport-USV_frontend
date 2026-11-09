import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useSearchParams } from 'react-router-dom';

import { getErrorMessage } from '../api/httpClient';
import { FacilityList } from '../components/FacilityList';
import { useFacilities } from '../hooks/useFacilities';
import type { FacilityType } from '../types/facility';
import { FACILITY_TYPE_LABELS, FACILITY_TYPES } from '../types/facility';

const ALL_TYPES = 'ALL';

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
    return <FacilityList facilities={facilitiesQuery.data} />;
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
      </Stack>
      {renderContent()}
    </Stack>
  );
}
