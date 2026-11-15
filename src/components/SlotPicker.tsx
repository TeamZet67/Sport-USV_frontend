import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { getErrorMessage } from '../api/httpClient';
import { useAvailability } from '../hooks/useSchedules';
import type { TimeSlot } from '../types/schedule';
import { formatDate, formatInterval, toIsoDate } from '../utils/date';

/** Props of {@link SlotPicker}. */
export interface SlotPickerProps {
  facilityId: number;
  /** Selected day as `YYYY-MM-DD`. */
  date: string;
  onDateChange: (date: string) => void;
  /** Start time of the highlighted slot. */
  selectedStart?: string;
  onSelect: (slot: TimeSlot) => void;
}

/**
 * Day picker with the slots of a facility: free slots in green, occupied
 * ones in grey. When the day is full it suggests the next free days.
 *
 * @param props The facility, the selected day and slot, and callbacks.
 * @return The rendered picker.
 */
export function SlotPicker({
  facilityId,
  date,
  onDateChange,
  selectedStart,
  onSelect,
}: SlotPickerProps) {
  const availabilityQuery = useAvailability(facilityId, date);

  const renderSlots = () => {
    if (availabilityQuery.isPending) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
          <CircularProgress size={28} aria-label="Se încarcă intervalele" />
        </Box>
      );
    }
    if (availabilityQuery.isError) {
      return (
        <Alert severity="error">
          {getErrorMessage(availabilityQuery.error)}
        </Alert>
      );
    }
    const { slots, suggestedDates } = availabilityQuery.data;
    const hasFreeSlot = slots.some((slot) => slot.available);
    return (
      <Stack spacing={2}>
        {slots.length > 0 && (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
              gap: 1,
            }}
          >
            {slots.map((slot) => (
              <Button
                key={slot.startTime}
                variant={
                  slot.startTime === selectedStart ? 'contained' : 'outlined'
                }
                color="success"
                disabled={!slot.available}
                onClick={() => onSelect(slot)}
                sx={{
                  '&.Mui-disabled': { bgcolor: 'action.disabledBackground' },
                }}
              >
                {formatInterval(slot.startTime, slot.endTime)}
              </Button>
            ))}
          </Box>
        )}
        {!hasFreeSlot && (
          <Alert severity="info">
            {slots.length === 0
              ? 'Facilitatea este închisă în această zi.'
              : 'Nu există intervale libere.'}
            {suggestedDates.length > 0 && (
              <Stack
                direction="row"
                spacing={1}
                sx={{ mt: 1, flexWrap: 'wrap', alignItems: 'center' }}
              >
                <Typography variant="body2">Zile cu locuri libere:</Typography>
                {suggestedDates.map((suggested) => (
                  <Button
                    key={suggested}
                    size="small"
                    onClick={() => onDateChange(suggested)}
                  >
                    {formatDate(suggested)}
                  </Button>
                ))}
              </Stack>
            )}
          </Alert>
        )}
      </Stack>
    );
  };

  return (
    <Stack spacing={2}>
      <TextField
        type="date"
        label="Ziua"
        size="small"
        value={date}
        onChange={(event) => onDateChange(event.target.value)}
        slotProps={{
          inputLabel: { shrink: true },
          htmlInput: { min: toIsoDate() },
        }}
        sx={{ maxWidth: 220 }}
      />
      {date && renderSlots()}
    </Stack>
  );
}
