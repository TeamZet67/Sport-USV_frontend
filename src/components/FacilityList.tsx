import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import EventAvailableOutlinedIcon from '@mui/icons-material/EventAvailableOutlined';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';

import type { Facility } from '../types/facility';
import { FACILITY_TYPE_LABELS } from '../types/facility';

/** Props of {@link FacilityList}. */
export interface FacilityListProps {
  facilities: Facility[];
  /** Opens the schedule and availability of a facility. */
  onOpen?: (facility: Facility) => void;
  onEdit?: (facility: Facility) => void;
  onDelete?: (facility: Facility) => void;
}

interface StatusChipProps {
  isActive: boolean;
}

const StatusChip = ({ isActive }: StatusChipProps) => (
  <Chip
    size="small"
    label={isActive ? 'Activ' : 'Inactiv'}
    color={isActive ? 'success' : 'default'}
    variant={isActive ? 'filled' : 'outlined'}
  />
);

interface RowActionsProps {
  facility: Facility;
  onOpen?: (facility: Facility) => void;
  onEdit?: (facility: Facility) => void;
  onDelete?: (facility: Facility) => void;
}

const RowActions = ({
  facility,
  onOpen,
  onEdit,
  onDelete,
}: RowActionsProps) => (
  <>
    {onOpen && (
      <Tooltip title="Program și rezervare">
        <IconButton
          aria-label={`Program și rezervare ${facility.name}`}
          color="primary"
          onClick={() => onOpen(facility)}
        >
          <EventAvailableOutlinedIcon />
        </IconButton>
      </Tooltip>
    )}
    {onEdit && (
      <Tooltip title="Editează">
        <IconButton
          aria-label={`Editează ${facility.name}`}
          onClick={() => onEdit(facility)}
        >
          <EditOutlinedIcon />
        </IconButton>
      </Tooltip>
    )}
    {onDelete && (
      <Tooltip title="Șterge">
        <IconButton
          aria-label={`Șterge ${facility.name}`}
          color="error"
          onClick={() => onDelete(facility)}
        >
          <DeleteOutlinedIcon />
        </IconButton>
      </Tooltip>
    )}
  </>
);

const formatLocation = (location: string | null): string => location || '—';

/**
 * Shows facilities as a table on larger screens and as cards on mobile.
 *
 * @param props The facilities and the optional row action handlers.
 * @return The rendered list.
 */
export function FacilityList({
  facilities,
  onOpen,
  onEdit,
  onDelete,
}: FacilityListProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const hasActions = Boolean(onOpen || onEdit || onDelete);

  if (isMobile) {
    return (
      <Stack spacing={2}>
        {facilities.map((facility) => (
          <Card key={facility.id} variant="outlined">
            <CardContent sx={{ pb: hasActions ? 0 : undefined }}>
              <Stack
                direction="row"
                spacing={1}
                sx={{ justifyContent: 'space-between', alignItems: 'start' }}
              >
                <Typography variant="subtitle1" component="h2">
                  {facility.name}
                </Typography>
                <StatusChip isActive={facility.isActive} />
              </Stack>
              <Typography variant="body2" color="text.secondary">
                {FACILITY_TYPE_LABELS[facility.type]} ·{' '}
                {formatLocation(facility.location)}
              </Typography>
              <Typography variant="body2" sx={{ mt: 1 }}>
                Capacitate: {facility.capacity} · Slot:{' '}
                {facility.slotDurationMinutes} min
              </Typography>
            </CardContent>
            {hasActions && (
              <CardActions sx={{ justifyContent: 'flex-end' }}>
                <RowActions
                  facility={facility}
                  onOpen={onOpen}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              </CardActions>
            )}
          </Card>
        ))}
      </Stack>
    );
  }

  return (
    <TableContainer component={Paper} variant="outlined">
      <Table aria-label="Lista facilităților">
        <TableHead>
          <TableRow>
            <TableCell>Nume</TableCell>
            <TableCell>Tip</TableCell>
            <TableCell>Locație</TableCell>
            <TableCell align="right">Capacitate</TableCell>
            <TableCell align="right">Durată slot</TableCell>
            <TableCell>Status</TableCell>
            {hasActions && <TableCell align="right">Acțiuni</TableCell>}
          </TableRow>
        </TableHead>
        <TableBody>
          {facilities.map((facility) => (
            <TableRow key={facility.id} hover>
              <TableCell>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {facility.name}
                </Typography>
                {facility.description && (
                  <Typography variant="caption" color="text.secondary">
                    {facility.description}
                  </Typography>
                )}
              </TableCell>
              <TableCell>{FACILITY_TYPE_LABELS[facility.type]}</TableCell>
              <TableCell>{formatLocation(facility.location)}</TableCell>
              <TableCell align="right">{facility.capacity}</TableCell>
              <TableCell align="right">
                {facility.slotDurationMinutes} min
              </TableCell>
              <TableCell>
                <StatusChip isActive={facility.isActive} />
              </TableCell>
              {hasActions && (
                <TableCell align="right">
                  <Box sx={{ whiteSpace: 'nowrap' }}>
                    <RowActions
                      facility={facility}
                      onOpen={onOpen}
                      onEdit={onEdit}
                      onDelete={onDelete}
                    />
                  </Box>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
