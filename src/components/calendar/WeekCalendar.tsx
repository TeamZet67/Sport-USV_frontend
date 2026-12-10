import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import IconButton from '@mui/material/IconButton';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useState } from 'react';

import { COLORS } from '../../theme';
import type { TimeSlot } from '../../types/schedule';
import {
  formatLongDate,
  formatSpacedInterval,
  formatWeekRange,
  SHORT_WEEKDAYS,
  weekdayIndex,
} from '../../utils/date';

/** A selected slot: its day and start time (`HH:MM`). */
export interface SlotSelection {
  date: string;
  startTime: string;
}

/** One column of the calendar. */
export interface CalendarDay {
  /** The day as `YYYY-MM-DD`. */
  date: string;
  /** The slots of the day; `undefined` while loading. */
  slots: TimeSlot[] | undefined;
}

const ROW_HEIGHT = 34;
const ROW_GAP = 4;
const HEADER_HEIGHT = 52;
const SKELETON_ROWS = 12;

const hhmm = (time: string) => time.slice(0, 5);

const dayNumber = (isoDate: string) => Number(isoDate.slice(8, 10));

/** "Miercuri, 28 octombrie" – the long date without the year. */
const spokenDay = (isoDate: string) =>
  formatLongDate(isoDate).replace(/ \d{4}$/, '');

/** Props of {@link WeekNavigation}. */
export interface WeekNavigationProps {
  /** The Monday of the shown week as `YYYY-MM-DD`. */
  monday: string;
  canGoBack: boolean;
  onPrevious: () => void;
  onNext: () => void;
}

const navButtonSx = {
  width: 40,
  height: 40,
  border: `1px solid ${COLORS.inputBorder}`,
  borderRadius: '10px',
  bgcolor: 'background.paper',
  color: 'text.primary',
  fontSize: 18,
  lineHeight: 1,
  '&.Mui-disabled': { color: COLORS.inputBorder },
} as const;

/**
 * The "‹ 26 oct – 1 nov 2026 ›" control of the calendar card.
 *
 * @param props The shown week and the navigation callbacks.
 * @return The rendered control.
 */
export function WeekNavigation({
  monday,
  canGoBack,
  onPrevious,
  onNext,
}: WeekNavigationProps) {
  return (
    <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
      <IconButton
        aria-label="Săptămâna anterioară"
        disabled={!canGoBack}
        onClick={onPrevious}
        sx={navButtonSx}
      >
        ‹
      </IconButton>
      <Typography
        aria-live="polite"
        sx={{
          fontSize: 14,
          fontWeight: 600,
          whiteSpace: 'nowrap',
          minWidth: { sm: 150 },
          textAlign: 'center',
        }}
      >
        {formatWeekRange(monday)}
      </Typography>
      <IconButton
        aria-label="Săptămâna următoare"
        onClick={onNext}
        sx={navButtonSx}
      >
        ›
      </IconButton>
    </Stack>
  );
}

interface LegendItemProps {
  label: string;
  background: string;
  border?: string;
}

const LegendItem = ({ label, background, border }: LegendItemProps) => (
  <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
    <Box
      aria-hidden
      sx={{
        width: 16,
        height: 16,
        borderRadius: '4px',
        bgcolor: background,
        border: border ? `1px solid ${border}` : 'none',
        boxSizing: 'border-box',
      }}
    />
    <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
      {label}
    </Typography>
  </Stack>
);

/**
 * Legend of the slot colours: free, selected, occupied.
 *
 * @return The rendered legend.
 */
export function CalendarLegend() {
  return (
    <Stack
      direction="row"
      sx={{ columnGap: '18px', rowGap: 1, flexWrap: 'wrap' }}
    >
      <LegendItem
        label="Liber"
        background={COLORS.slotFreeBackground}
        border={COLORS.legendFreeBorder}
      />
      <LegendItem label="Selectat" background="primary.main" />
      <LegendItem label="Ocupat" background={COLORS.border} />
    </Stack>
  );
}

type SlotState = 'free' | 'selected' | 'occupied';

interface SlotCellProps {
  date: string;
  slot: TimeSlot;
  state: SlotState;
  disabled: boolean;
  showInterval: boolean;
  onClick: () => void;
}

const STATE_LABELS: Readonly<Record<SlotState, string>> = {
  free: 'liber',
  selected: 'selectat',
  occupied: 'ocupat',
};

const SlotCell = ({
  date,
  slot,
  state,
  disabled,
  showInterval,
  onClick,
}: SlotCellProps) => {
  const stateSx = {
    free: {
      bgcolor: COLORS.slotFreeBackground,
      border: `1px solid ${COLORS.slotFreeBorder}`,
      color: COLORS.textMuted,
      '&:hover': {
        bgcolor: COLORS.slotFreeHover,
        borderColor: COLORS.legendFreeBorder,
      },
    },
    selected: { bgcolor: 'primary.main', color: '#FFFFFF' },
    occupied: { bgcolor: COLORS.border, color: COLORS.textSecondary },
  }[state];
  const text = showInterval
    ? formatSpacedInterval(slot.startTime, slot.endTime)
    : hhmm(slot.startTime);
  return (
    <ButtonBase
      disabled={disabled || state === 'occupied'}
      onClick={onClick}
      aria-pressed={state === 'selected'}
      aria-label={`${spokenDay(date)}, ${hhmm(slot.startTime)} – ${
        STATE_LABELS[state]
      }`}
      sx={{
        width: '100%',
        height: ROW_HEIGHT,
        borderRadius: '8px',
        boxSizing: 'border-box',
        fontSize: 12,
        fontWeight: 600,
        fontFamily: 'inherit',
        '&.Mui-focusVisible': {
          outline: '2px solid',
          outlineColor: 'primary.main',
          outlineOffset: '2px',
        },
        ...stateSx,
      }}
    >
      {(showInterval || state === 'selected') && text}
    </ButtonBase>
  );
};

interface DayHeaderProps {
  date: string;
  isToday: boolean;
  isActive?: boolean;
  onClick?: () => void;
}

const DayHeader = ({ date, isToday, isActive, onClick }: DayHeaderProps) => {
  const highlighted = isActive ?? isToday;
  const content = (
    <>
      <Box component="span" sx={{ fontSize: 12, fontWeight: 400 }}>
        {SHORT_WEEKDAYS[weekdayIndex(date)]}
      </Box>
      <Box component="span" sx={{ fontSize: 16, fontWeight: 700 }}>
        {dayNumber(date)}
      </Box>
    </>
  );
  const sx = {
    height: HEADER_HEIGHT,
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '2px',
    borderRadius: '10px',
    lineHeight: 1.2,
    fontFamily: 'inherit',
    bgcolor: highlighted ? COLORS.navActive : 'transparent',
    color: highlighted ? 'primary.main' : COLORS.textMuted,
  } as const;
  if (onClick) {
    return (
      <ButtonBase
        onClick={onClick}
        aria-pressed={isActive}
        aria-label={spokenDay(date)}
        sx={{
          ...sx,
          minWidth: 48,
          border: isActive ? 'none' : `1px solid ${COLORS.border}`,
          '&.Mui-focusVisible': {
            outline: '2px solid',
            outlineColor: 'primary.main',
            outlineOffset: '2px',
          },
        }}
      >
        {content}
      </ButtonBase>
    );
  }
  return (
    <Box aria-current={isToday ? 'date' : undefined} sx={sx}>
      {content}
    </Box>
  );
};

/** Props of {@link WeekCalendar}. */
export interface WeekCalendarProps {
  /** The 7 days of the week, Monday first. */
  days: CalendarDay[];
  selected: SlotSelection | null;
  /** Today as `YYYY-MM-DD`. */
  today: string;
  /** Disables the cells, e.g. while another week loads. */
  disabled?: boolean;
  onSelect: (selection: SlotSelection | null) => void;
}

/**
 * Week grid of slots: days as columns, start times as rows. Below `sm` it
 * shows a strip of days and the slots of the chosen day only.
 *
 * @param props The days, the selection and the selection callback.
 * @return The rendered calendar.
 */
export function WeekCalendar({
  days,
  selected,
  today,
  disabled = false,
  onSelect,
}: WeekCalendarProps) {
  const theme = useTheme();
  const isPhone = useMediaQuery(theme.breakpoints.down('sm'));
  const isLoading = days.some((day) => day.slots === undefined);
  const dates = days.map((day) => day.date);
  const defaultDate =
    [selected?.date, today].find((date) => date && dates.includes(date)) ??
    dates[0];
  const [chosenDate, setChosenDate] = useState(defaultDate);
  const phoneDate = dates.includes(chosenDate) ? chosenDate : defaultDate;

  const stateOf = (date: string, slot: TimeSlot): SlotState => {
    if (
      selected?.date === date &&
      selected.startTime === hhmm(slot.startTime)
    ) {
      return 'selected';
    }
    return slot.available ? 'free' : 'occupied';
  };

  const toggle = (date: string, slot: TimeSlot) => {
    const startTime = hhmm(slot.startTime);
    const isSelected =
      selected?.date === date && selected.startTime === startTime;
    onSelect(isSelected ? null : { date, startTime });
  };

  const visibleDays = isPhone
    ? days.filter((day) => day.date === phoneDate)
    : days;
  const times = isLoading
    ? []
    : [
        ...new Set(
          visibleDays.flatMap((day) =>
            (day.slots ?? []).map((slot) => hhmm(slot.startTime)),
          ),
        ),
      ].sort();
  const rowCount = isLoading ? SKELETON_ROWS : Math.max(times.length, 1);
  const timeColumn = { xs: 52, sm: 44, md: 60 };

  const renderColumn = (day: CalendarDay, column: number) => {
    if (day.slots === undefined) {
      return Array.from({ length: SKELETON_ROWS }, (_, row) => (
        <Skeleton
          key={`${day.date}-${row}`}
          variant="rounded"
          height={ROW_HEIGHT}
          sx={{ gridColumn: column, gridRow: row + 2, borderRadius: '8px' }}
        />
      ));
    }
    if (day.slots.length === 0) {
      return (
        <Typography
          key={`${day.date}-closed`}
          sx={{
            gridColumn: column,
            gridRow: 2,
            height: ROW_HEIGHT,
            display: 'grid',
            placeItems: 'center',
            fontSize: 12,
            color: 'text.secondary',
          }}
        >
          Închis
        </Typography>
      );
    }
    const byStart = new Map(
      day.slots.map((slot) => [hhmm(slot.startTime), slot]),
    );
    return times.map((time, row) => {
      const slot = byStart.get(time);
      return slot ? (
        <Box
          key={`${day.date}-${time}`}
          sx={{ gridColumn: column, gridRow: row + 2 }}
        >
          <SlotCell
            date={day.date}
            slot={slot}
            state={stateOf(day.date, slot)}
            disabled={disabled}
            showInterval={isPhone}
            onClick={() => toggle(day.date, slot)}
          />
        </Box>
      ) : null;
    });
  };

  return (
    <Box>
      {isPhone && (
        <Stack
          direction="row"
          spacing={0.75}
          role="group"
          aria-label="Alege ziua"
          sx={{ mb: 1.5, overflowX: 'auto', pb: 0.5 }}
        >
          {dates.map((date) => (
            <Box key={date} sx={{ flex: '1 0 48px' }}>
              <DayHeader
                date={date}
                isToday={date === today}
                isActive={date === phoneDate}
                onClick={() => setChosenDate(date)}
              />
            </Box>
          ))}
        </Stack>
      )}
      <Box
        aria-busy={isLoading || disabled}
        sx={{
          maxHeight: { md: 'max(420px, calc(100vh - 240px))' },
          overflowY: { md: 'auto' },
          opacity: disabled ? 0.55 : 1,
          transition: 'opacity 150ms',
        }}
      >
        <Box
          role="group"
          aria-label="Intervale disponibile"
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: `${timeColumn.xs}px minmax(0, 1fr)`,
              sm: `${timeColumn.sm}px repeat(7, minmax(0, 1fr))`,
              md: `${timeColumn.md}px repeat(7, minmax(0, 1fr))`,
            },
            gridTemplateRows: `${isPhone ? 0 : HEADER_HEIGHT}px repeat(${rowCount}, ${ROW_HEIGHT}px)`,
            columnGap: `${ROW_GAP}px`,
            rowGap: `${ROW_GAP}px`,
          }}
        >
          {!isPhone && (
            <>
              <Box
                sx={{
                  gridColumn: 1,
                  gridRow: 1,
                  position: 'sticky',
                  top: 0,
                  zIndex: 1,
                  bgcolor: 'background.paper',
                }}
              />
              {days.map((day, index) => (
                <Box
                  key={day.date}
                  sx={{
                    gridColumn: index + 2,
                    gridRow: 1,
                    position: 'sticky',
                    top: 0,
                    zIndex: 1,
                    bgcolor: 'background.paper',
                  }}
                >
                  <DayHeader date={day.date} isToday={day.date === today} />
                </Box>
              ))}
            </>
          )}
          {times.map((time, row) => (
            <Typography
              key={time}
              sx={{
                gridColumn: 1,
                gridRow: row + 2,
                alignSelf: 'center',
                fontSize: 12,
                color: 'text.secondary',
              }}
            >
              {time}
            </Typography>
          ))}
          {visibleDays.map((day, index) => renderColumn(day, index + 2))}
        </Box>
      </Box>
    </Box>
  );
}
