import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import arrowRight from '../../assets/icons/arrow-right.svg';
import { COLORS } from '../../theme';
import type { TimeSlot } from '../../types/schedule';
import {
  formatLongDate,
  formatSpacedInterval,
  SHORT_WEEKDAYS,
  weekdayIndex,
} from '../../utils/date';

/** The chosen slot with its day. */
export interface ChosenSlot {
  /** The day as `YYYY-MM-DD`. */
  date: string;
  slot: TimeSlot;
}

const ArrowIcon = () => (
  <Box
    component="img"
    src={arrowRight}
    alt=""
    sx={{ width: 16, height: 16, display: 'block' }}
  />
);

interface ContinueButtonProps {
  disabled: boolean;
  onClick: () => void;
  fullWidth?: boolean;
}

const ContinueButton = ({
  disabled,
  onClick,
  fullWidth = true,
}: ContinueButtonProps) => (
  <Button
    variant="contained"
    fullWidth={fullWidth}
    disabled={disabled}
    onClick={onClick}
    endIcon={disabled ? undefined : <ArrowIcon />}
    sx={{
      height: 52,
      px: 3,
      borderRadius: '12px',
      fontSize: 15,
      flexShrink: 0,
      '& .MuiButton-endIcon': { ml: 1 },
    }}
  >
    Continuă
  </Button>
);

const DateTile = ({ date }: { date: string }) => (
  <Box
    aria-hidden
    sx={{
      width: 48,
      height: 48,
      flexShrink: 0,
      borderRadius: '12px',
      bgcolor: COLORS.navActive,
      color: 'primary.main',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      lineHeight: 1.1,
    }}
  >
    <Box component="span" sx={{ fontSize: 11, fontWeight: 600 }}>
      {SHORT_WEEKDAYS[weekdayIndex(date)]}
    </Box>
    <Box component="span" sx={{ fontSize: 18, fontWeight: 800 }}>
      {Number(date.slice(8, 10))}
    </Box>
  </Box>
);

const SlotSummary = ({ chosen }: { chosen: ChosenSlot }) => (
  <Stack
    direction="row"
    spacing={1.5}
    sx={{ alignItems: 'center', minWidth: 0 }}
  >
    <DateTile date={chosen.date} />
    <Box sx={{ minWidth: 0 }}>
      <Typography sx={{ fontSize: 16, fontWeight: 700, lineHeight: '20px' }}>
        {formatSpacedInterval(chosen.slot.startTime, chosen.slot.endTime)}
      </Typography>
      <Typography
        sx={{ fontSize: 13, lineHeight: '17px', color: 'text.secondary' }}
      >
        {formatLongDate(chosen.date)}
      </Typography>
    </Box>
  </Stack>
);

/** Props of {@link SelectedSlotCard}. */
export interface SelectedSlotCardProps {
  chosen: ChosenSlot | null;
  onContinue: () => void;
}

/**
 * Sidebar card with the selected interval and the "Continuă" button, or a
 * hint to pick a slot when nothing is selected.
 *
 * @param props The selection and the continue callback.
 * @return The rendered card.
 */
export function SelectedSlotCard({
  chosen,
  onContinue,
}: SelectedSlotCardProps) {
  return (
    <Card
      component="section"
      variant="outlined"
      aria-labelledby="selected-slot-label"
      sx={{ p: '20px' }}
    >
      <Typography
        id="selected-slot-label"
        sx={{
          fontSize: 12,
          fontWeight: 600,
          letterSpacing: '0.72px',
          textTransform: 'uppercase',
          color: 'text.secondary',
          mb: 1.5,
        }}
      >
        Interval selectat
      </Typography>
      <Box aria-live="polite">
        {chosen ? (
          <SlotSummary chosen={chosen} />
        ) : (
          <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
            Alege un interval liber din calendar.
          </Typography>
        )}
      </Box>
      <Box sx={{ mt: '14px' }}>
        <ContinueButton disabled={!chosen} onClick={onContinue} />
      </Box>
    </Card>
  );
}

/** Props of {@link SelectedSlotBar}. */
export interface SelectedSlotBarProps {
  chosen: ChosenSlot;
  onContinue: () => void;
}

/**
 * Bar fixed to the bottom of the screen on phones and tablets, with the
 * selected interval and the "Continuă" button.
 *
 * @param props The selection and the continue callback.
 * @return The rendered bar.
 */
export function SelectedSlotBar({ chosen, onContinue }: SelectedSlotBarProps) {
  return (
    <Box
      component="section"
      aria-label="Interval selectat"
      sx={{
        position: 'fixed',
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: (theme) => theme.zIndex.appBar,
        bgcolor: 'background.paper',
        borderTop: `1px solid ${COLORS.border}`,
        px: 2,
        py: 1.5,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 1.5,
      }}
    >
      <SlotSummary chosen={chosen} />
      <ContinueButton disabled={false} onClick={onContinue} fullWidth={false} />
    </Box>
  );
}
