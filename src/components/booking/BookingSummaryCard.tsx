import Box from '@mui/material/Box';
import Card from '@mui/material/Card';

import fieldIllustration from '../../assets/facilities/field-illustration-summary.svg';
import gymIllustration from '../../assets/facilities/gym-illustration.svg';
import poolIllustration from '../../assets/facilities/pool-illustration.svg';
import { COLORS, FACILITY_TYPE_COLORS } from '../../theme';
import type { Facility, FacilityType } from '../../types/facility';
import type { TimeSlot } from '../../types/schedule';
import { formatMediumDate, formatSpacedInterval } from '../../utils/date';

interface Illustration {
  src: string;
  width: number;
  height: number;
}

// The pool and gym drawings are 150 × 96; scaled to the field's 120px width.
const ILLUSTRATIONS: Readonly<Record<FacilityType, Illustration>> = {
  SPORTS_FIELD: { src: fieldIllustration, width: 120, height: 76 },
  POOL: { src: poolIllustration, width: 120, height: 76.8 },
  GYM: { src: gymIllustration, width: 120, height: 76.8 },
};

const BAND_WIDTH = 165;

/** Props of {@link BookingSummaryCard}. */
export interface BookingSummaryCardProps {
  facility: Facility;
  /** The day as `YYYY-MM-DD`. */
  date: string;
  slot: TimeSlot;
}

/**
 * Card with the facility illustration and the booking details: facility,
 * day, interval and cost.
 *
 * @param props The facility, the day and the slot.
 * @return The rendered card.
 */
export function BookingSummaryCard({
  facility,
  date,
  slot,
}: BookingSummaryCardProps) {
  const illustration = ILLUSTRATIONS[facility.type];
  const rows: { label: string; value: string; color?: string }[] = [
    { label: 'Facilitate', value: facility.name },
    { label: 'Data', value: formatMediumDate(date) },
    {
      label: 'Interval',
      value: formatSpacedInterval(slot.startTime, slot.endTime),
    },
    {
      label: 'Cost',
      value: 'Gratuit pentru studenți',
      color: COLORS.successText,
    },
  ];

  return (
    <Card
      component="section"
      variant="outlined"
      aria-label="Detaliile rezervării"
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'minmax(0, 1fr)',
          sm: `${BAND_WIDTH}px minmax(0, 1fr)`,
        },
        minHeight: { sm: 215 },
      }}
    >
      <Box
        sx={{
          height: { xs: 96, sm: 'auto' },
          bgcolor: FACILITY_TYPE_COLORS[facility.type],
          display: 'grid',
          placeItems: 'center',
          overflow: 'hidden',
        }}
      >
        {facility.imageUrl ? (
          <Box
            component="img"
            src={facility.imageUrl}
            alt=""
            sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <Box
            component="img"
            src={illustration.src}
            alt=""
            sx={{
              width: illustration.width,
              height: illustration.height,
              display: 'block',
            }}
          />
        )}
      </Box>
      <Box component="dl" sx={{ m: 0, px: '20px', pt: '20px', pb: '16px' }}>
        {rows.map((row, index) => (
          <Box
            key={row.label}
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              gap: 2,
              fontSize: 14,
              lineHeight: '17px',
              ...(index > 0 && {
                mt: '12px',
                pt: '12px',
                borderTop: `1px solid ${COLORS.disabledBackground}`,
              }),
            }}
          >
            <Box component="dt" sx={{ color: 'text.secondary', flexShrink: 0 }}>
              {row.label}
            </Box>
            <Box
              component="dd"
              sx={{
                m: 0,
                fontWeight: 600,
                textAlign: 'right',
                color: row.color ?? 'text.primary',
              }}
            >
              {row.value}
            </Box>
          </Box>
        ))}
      </Box>
    </Card>
  );
}
