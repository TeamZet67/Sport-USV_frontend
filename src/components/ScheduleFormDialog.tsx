import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControlLabel from '@mui/material/FormControlLabel';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { useState } from 'react';

import type { Schedule, ScheduleInput } from '../types/schedule';
import { DAY_LABELS, DAYS_OF_WEEK } from '../types/schedule';

const DEFAULT_OPEN_TIME = '08:00';
const DEFAULT_CLOSE_TIME = '20:00';

interface DayRow {
  isOpen: boolean;
  openTime: string;
  closeTime: string;
}

/** Props of {@link ScheduleFormDialog}. */
export interface ScheduleFormDialogProps {
  open: boolean;
  schedules: Schedule[];
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (items: ScheduleInput[]) => void;
}

const toRows = (schedules: Schedule[]): Record<number, DayRow> =>
  Object.fromEntries(
    DAYS_OF_WEEK.map((day) => {
      const schedule = schedules.find((item) => item.dayOfWeek === day);
      return [
        day,
        {
          isOpen: Boolean(schedule),
          openTime: schedule?.openTime ?? DEFAULT_OPEN_TIME,
          closeTime: schedule?.closeTime ?? DEFAULT_CLOSE_TIME,
        },
      ];
    }),
  );

/**
 * Lets the administrator set the opening hours for each day of the week.
 *
 * @param props The current schedule, dialog state and callbacks.
 * @return The rendered dialog.
 */
export function ScheduleFormDialog({
  open,
  schedules,
  isSubmitting,
  onClose,
  onSubmit,
}: ScheduleFormDialogProps) {
  const [rows, setRows] = useState(() => toRows(schedules));

  const updateRow = (day: number, changes: Partial<DayRow>) => {
    setRows((current) => ({
      ...current,
      [day]: { ...current[day], ...changes },
    }));
  };

  const isInvalid = (row: DayRow) =>
    row.isOpen && (!row.openTime || row.closeTime <= row.openTime);
  const hasErrors = DAYS_OF_WEEK.some((day) => isInvalid(rows[day]));

  const handleSubmit = () => {
    onSubmit(
      DAYS_OF_WEEK.filter((day) => rows[day].isOpen).map((day) => ({
        dayOfWeek: day,
        openTime: rows[day].openTime,
        closeTime: rows[day].closeTime,
      })),
    );
  };

  return (
    <Dialog
      open={open}
      onClose={isSubmitting ? undefined : onClose}
      aria-labelledby="schedule-form-title"
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle id="schedule-form-title">Program săptămânal</DialogTitle>
      <DialogContent>
        <Stack spacing={1.5} sx={{ mt: 1 }}>
          {DAYS_OF_WEEK.map((day) => {
            const row = rows[day];
            return (
              <Stack
                key={day}
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1}
                sx={{ alignItems: { sm: 'center' } }}
              >
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={row.isOpen}
                      onChange={(event) =>
                        updateRow(day, { isOpen: event.target.checked })
                      }
                    />
                  }
                  label={DAY_LABELS[day]}
                  sx={{ minWidth: 140 }}
                />
                <TextField
                  type="time"
                  size="small"
                  label="Deschidere"
                  value={row.openTime}
                  disabled={!row.isOpen}
                  onChange={(event) =>
                    updateRow(day, { openTime: event.target.value })
                  }
                  slotProps={{ inputLabel: { shrink: true } }}
                />
                <TextField
                  type="time"
                  size="small"
                  label="Închidere"
                  value={row.closeTime}
                  disabled={!row.isOpen}
                  error={isInvalid(row)}
                  helperText={
                    isInvalid(row) ? 'Trebuie să fie după deschidere.' : ''
                  }
                  onChange={(event) =>
                    updateRow(day, { closeTime: event.target.value })
                  }
                  slotProps={{ inputLabel: { shrink: true } }}
                />
              </Stack>
            );
          })}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={isSubmitting}>
          Renunță
        </Button>
        <Button
          variant="contained"
          disabled={hasErrors}
          loading={isSubmitting}
          onClick={handleSubmit}
        >
          Salvează
        </Button>
      </DialogActions>
    </Dialog>
  );
}
