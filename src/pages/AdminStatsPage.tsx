import DownloadIcon from '@mui/icons-material/Download';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { useState } from 'react';

import { getErrorMessage } from '../api/httpClient';
import { AdminPageHeader } from '../components/admin/AdminPageHeader';
import { useDownloadBookingsCsv, useOccupancy } from '../hooks/useStats';
import { COLORS, FACILITY_TYPE_COLORS, HEADING_FONT } from '../theme';
import { FACILITY_TYPE_LABELS } from '../types/facility';
import type {
  FacilityOccupancy,
  HourBucket,
  StatsPeriod,
  StatusCounts,
} from '../types/stats';
import { addDays, formatDate, isIsoDate, toIsoDate } from '../utils/date';

/** Longest period the API accepts, in days. */
const MAX_PERIOD_DAYS = 366;
const PRESETS = [7, 30, 90] as const;
/** Hours always shown on the hour chart (sports facilities open 06–23). */
const FIRST_HOUR = 6;
const LAST_HOUR = 22;

const cardSx = {
  bgcolor: 'background.paper',
  border: `1px solid ${COLORS.border}`,
  borderRadius: '14px',
  p: { xs: 2, sm: 2.5 },
} as const;

const STATUS_CHIPS: readonly {
  key: keyof StatusCounts;
  label: string;
  bg: string;
  fg: string;
}[] = [
  {
    key: 'pending',
    label: 'În așteptare',
    bg: COLORS.warningBackground,
    fg: COLORS.warningText,
  },
  {
    key: 'accepted',
    label: 'Acceptate',
    bg: COLORS.successBackground,
    fg: COLORS.successText,
  },
  {
    key: 'rejected',
    label: 'Respinse',
    bg: COLORS.dangerBackground,
    fg: COLORS.dangerText,
  },
  {
    key: 'cancelled',
    label: 'Anulate',
    bg: COLORS.disabledBackground,
    fg: COLORS.textSecondary,
  },
];

const formatHours = (hours: number) =>
  `${hours.toLocaleString('ro-RO', { maximumFractionDigits: 1 })} h`;

const formatPercent = (percent: number) =>
  `${percent.toLocaleString('ro-RO', { maximumFractionDigits: 1 })}%`;

const totalOf = (counts: StatusCounts) =>
  counts.pending + counts.accepted + counts.rejected + counts.cancelled;

const daysBetween = (from: string, to: string) =>
  Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000) + 1;

/** Returns the validation message of a period, or `null` when valid. */
const periodError = ({ from, to }: StatsPeriod): string | null => {
  if (!isIsoDate(from) || !isIsoDate(to)) {
    return 'Alegeți ambele date.';
  }
  if (to < from) {
    return 'Data de sfârșit trebuie să fie după data de început.';
  }
  if (daysBetween(from, to) > MAX_PERIOD_DAYS) {
    return `Perioada poate avea cel mult ${MAX_PERIOD_DAYS} de zile.`;
  }
  return null;
};

const lastDays = (days: number): StatsPeriod => {
  const to = toIsoDate();
  return { from: addDays(to, 1 - days), to };
};

const Tile = ({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail?: string;
}) => (
  <Box sx={{ ...cardSx, flex: '1 1 180px', minWidth: 0 }}>
    <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
      {label}
    </Typography>
    <Typography
      sx={{
        fontFamily: HEADING_FONT,
        fontWeight: 800,
        fontSize: 26,
        lineHeight: '34px',
        mt: 0.5,
      }}
    >
      {value}
    </Typography>
    {detail && (
      <Typography sx={{ fontSize: 13, color: 'text.secondary', mt: 0.5 }}>
        {detail}
      </Typography>
    )}
  </Box>
);

const StatusChips = ({ counts }: { counts: StatusCounts }) => (
  <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 0.75 }}>
    {STATUS_CHIPS.map(({ key, label, bg, fg }) => (
      <Chip
        key={key}
        size="small"
        label={`${label}: ${counts[key]}`}
        sx={{ bgcolor: bg, color: fg, fontWeight: 600 }}
      />
    ))}
  </Stack>
);

const FacilityRow = ({ facility }: { facility: FacilityOccupancy }) => (
  <Box
    component="li"
    sx={{
      listStyle: 'none',
      py: 2,
      borderTop: `1px solid ${COLORS.border}`,
      '&:first-of-type': { borderTop: 'none', pt: 0 },
    }}
  >
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      sx={{ gap: 1, justifyContent: 'space-between' }}
    >
      <Stack direction="row" sx={{ gap: 1, alignItems: 'center', minWidth: 0 }}>
        <Typography sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>
          {facility.facilityName}
        </Typography>
        <Chip
          size="small"
          label={FACILITY_TYPE_LABELS[facility.facilityType]}
          sx={{ bgcolor: FACILITY_TYPE_COLORS[facility.facilityType] }}
        />
        {!facility.isActive && (
          <Chip size="small" variant="outlined" label="Inactivă" />
        )}
      </Stack>
      <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>
        {formatHours(facility.bookedHours)} din{' '}
        {formatHours(facility.openHours)} ·{' '}
        <Box component="strong" sx={{ color: 'text.primary' }}>
          {formatPercent(facility.occupancyPercent)}
        </Box>
      </Typography>
    </Stack>
    <LinearProgress
      variant="determinate"
      value={Math.min(100, facility.occupancyPercent)}
      aria-label={`Ocupare ${facility.facilityName}`}
      sx={{
        my: 1.25,
        height: 8,
        borderRadius: 4,
        bgcolor: COLORS.primaryLight,
      }}
    />
    <StatusChips counts={facility.bookings} />
  </Box>
);

const HourChart = ({ buckets }: { buckets: HourBucket[] }) => {
  const used = buckets.filter((bucket) => bucket.bookings > 0);
  const first = Math.min(FIRST_HOUR, ...used.map((bucket) => bucket.hour));
  const last = Math.max(LAST_HOUR, ...used.map((bucket) => bucket.hour));
  const shown = buckets.filter(
    (bucket) => bucket.hour >= first && bucket.hour <= last,
  );
  const peak = Math.max(1, ...shown.map((bucket) => bucket.bookings));
  return (
    <Box
      role="img"
      aria-label={`Rezervări pe ora de început: ${
        used
          .map((bucket) => `ora ${bucket.hour}: ${bucket.bookings}`)
          .join(', ') || 'niciuna'
      }`}
      sx={{ overflowX: 'auto' }}
    >
      <Stack
        direction="row"
        sx={{ alignItems: 'flex-end', gap: '6px', height: 180, minWidth: 420 }}
      >
        {shown.map((bucket) => (
          <Stack
            key={bucket.hour}
            sx={{ flex: 1, alignItems: 'center', height: '100%' }}
          >
            <Typography
              sx={{ fontSize: 11, color: 'text.secondary', minHeight: 16 }}
            >
              {bucket.bookings || ''}
            </Typography>
            <Box sx={{ flexGrow: 1, width: '100%', position: 'relative' }}>
              <Box
                sx={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  bottom: 0,
                  height: `${(bucket.bookings / peak) * 100}%`,
                  minHeight: bucket.bookings ? '4px' : '1px',
                  bgcolor: bucket.bookings ? 'primary.main' : COLORS.border,
                  borderRadius: '4px 4px 0 0',
                }}
              />
            </Box>
            <Typography sx={{ fontSize: 11, color: 'text.secondary', mt: 0.5 }}>
              {String(bucket.hour).padStart(2, '0')}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Box>
  );
};

/**
 * Administrator statistics (`/admin/stats`): occupancy per facility and
 * per starting hour for a chosen period, and the CSV export of its
 * bookings (KAN-63).
 *
 * @return The rendered page.
 */
export function AdminStatsPage() {
  const [period, setPeriod] = useState<StatsPeriod>(() => lastDays(30));
  const error = periodError(period);
  const report = useOccupancy(period, error === null);
  const download = useDownloadBookingsCsv();
  const preset = PRESETS.find((days) => {
    const candidate = lastDays(days);
    return candidate.from === period.from && candidate.to === period.to;
  });
  const data = report.data;

  return (
    <Stack spacing={3}>
      <AdminPageHeader
        title="Statistici"
        subtitle="Gradul de ocupare al facilităților și exportul rezervărilor"
        actions={
          <Button
            variant="contained"
            startIcon={<DownloadIcon />}
            disabled={error !== null || download.isPending}
            onClick={() => download.mutate(period)}
          >
            {download.isPending ? 'Se descarcă…' : 'Descarcă CSV'}
          </Button>
        }
      />

      <Stack
        direction={{ xs: 'column', md: 'row' }}
        sx={{ ...cardSx, gap: 2, alignItems: { md: 'center' } }}
      >
        <ToggleButtonGroup
          exclusive
          size="small"
          value={preset ?? null}
          onChange={(_, days: number | null) => {
            if (days) {
              setPeriod(lastDays(days));
            }
          }}
          aria-label="Perioadă predefinită"
        >
          {PRESETS.map((days) => (
            <ToggleButton key={days} value={days} sx={{ px: 1.5 }}>
              Ultimele {days} zile
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
        <Stack direction="row" sx={{ gap: 1.5, flexWrap: 'wrap' }}>
          <TextField
            label="De la"
            type="date"
            size="small"
            value={period.from}
            onChange={(event) =>
              setPeriod((current) => ({ ...current, from: event.target.value }))
            }
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <TextField
            label="Până la"
            type="date"
            size="small"
            value={period.to}
            onChange={(event) =>
              setPeriod((current) => ({ ...current, to: event.target.value }))
            }
            slotProps={{ inputLabel: { shrink: true } }}
          />
        </Stack>
      </Stack>

      {error && <Alert severity="warning">{error}</Alert>}
      {report.isError && (
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => report.refetch()}
            >
              Reîncearcă
            </Button>
          }
        >
          {getErrorMessage(report.error)}
        </Alert>
      )}
      {download.isError && (
        <Alert severity="error" onClose={() => download.reset()}>
          Exportul nu a reușit: {getErrorMessage(download.error)}
        </Alert>
      )}

      {!data && !report.isError && error === null && (
        <Stack spacing={2}>
          <Skeleton variant="rounded" height={110} />
          <Skeleton variant="rounded" height={320} />
        </Stack>
      )}

      {data && (
        <Box sx={{ opacity: report.isPlaceholderData ? 0.6 : 1 }}>
          <Typography sx={{ fontSize: 14, color: 'text.secondary', mb: 1.5 }}>
            {formatDate(data.dateFrom)} – {formatDate(data.dateTo)}
          </Typography>
          <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 2, mb: 3 }}>
            <Tile
              label="Ocupare totală"
              value={formatPercent(data.occupancyPercent)}
              detail={`${formatHours(data.bookedHours)} rezervate din ${formatHours(data.openHours)}`}
            />
            <Tile
              label="Cereri în perioadă"
              value={String(totalOf(data.bookings))}
              detail={`${data.bookings.accepted} acceptate, ${data.bookings.pending} în așteptare`}
            />
            <Tile
              label="Respinse sau anulate"
              value={String(data.bookings.rejected + data.bookings.cancelled)}
              detail={`${data.bookings.rejected} respinse, ${data.bookings.cancelled} anulate`}
            />
          </Stack>

          <Stack direction={{ xs: 'column', lg: 'row' }} sx={{ gap: 3 }}>
            <Box sx={{ ...cardSx, flex: '3 1 0', minWidth: 0 }}>
              <Typography component="h2" sx={{ fontWeight: 700, mb: 2 }}>
                Ocupare pe facilitate
              </Typography>
              {data.facilities.length === 0 ? (
                <Typography sx={{ color: 'text.secondary' }}>
                  Nu există facilități active.
                </Typography>
              ) : (
                <Box component="ul" sx={{ m: 0, p: 0 }}>
                  {[...data.facilities]
                    .sort((a, b) => b.occupancyPercent - a.occupancyPercent)
                    .map((facility) => (
                      <FacilityRow
                        key={facility.facilityId}
                        facility={facility}
                      />
                    ))}
                </Box>
              )}
            </Box>
            <Box sx={{ ...cardSx, flex: '2 1 0', minWidth: 0 }}>
              <Typography component="h2" sx={{ fontWeight: 700 }}>
                Rezervări pe ora de început
              </Typography>
              <Typography sx={{ fontSize: 13, color: 'text.secondary', mb: 2 }}>
                Cereri în așteptare și acceptate
              </Typography>
              <HourChart buckets={data.byHour} />
            </Box>
          </Stack>
        </Box>
      )}
    </Stack>
  );
}
