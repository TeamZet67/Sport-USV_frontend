import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link, useLocation } from 'react-router-dom';

import arrowRight from '../../assets/icons/arrow-right.svg';
import fieldIllustration from '../../assets/facilities/field-illustration.svg';
import gymIllustration from '../../assets/facilities/gym-illustration.svg';
import poolIllustration from '../../assets/facilities/pool-illustration.svg';
import { COLORS, FACILITY_TYPE_COLORS, HEADING_FONT } from '../../theme';
import type { Facility, FacilityType } from '../../types/facility';
import type { Availability } from '../../types/schedule';
import { formatSpacedInterval } from '../../utils/date';
import { ClockGlyph } from '../DesignIcons';

const ILLUSTRATIONS: Readonly<Record<FacilityType, string>> = {
  SPORTS_FIELD: fieldIllustration,
  POOL: poolIllustration,
  GYM: gymIllustration,
};

/**
 * Describes the number of free slots in Romanian, e.g. `6 intervale libere
 * azi` or `20 de intervale libere azi`.
 *
 * @param count The number of free slots today.
 * @return The label shown on the card.
 */
export function describeFreeSlots(count: number): string {
  if (count === 0) {
    return 'Niciun interval liber azi';
  }
  if (count === 1) {
    return '1 interval liber azi';
  }
  const rest = count % 100;
  const joiner = rest >= 1 && rest <= 19 ? '' : 'de ';
  return `${count} ${joiner}intervale libere azi`;
}

interface StatusPillProps {
  text: string;
  color: string;
}

const StatusPill = ({ text, color }: StatusPillProps) => (
  <Box
    sx={{
      position: 'absolute',
      top: 12,
      left: 12,
      height: 25,
      px: 1.25,
      display: 'flex',
      alignItems: 'center',
      borderRadius: '20px',
      bgcolor: 'background.paper',
      color,
      fontSize: 12,
      fontWeight: 600,
      whiteSpace: 'nowrap',
    }}
  >
    {text}
  </Box>
);

/** Props of {@link FacilityCard}. */
export interface FacilityCardProps {
  facility: Facility;
  /** Today's slots; `undefined` while loading or when the request failed. */
  availability?: Availability;
  isAvailabilityLoading: boolean;
}

/**
 * Catalog card with the facility illustration, today's free slots, hours,
 * location and the link to its calendar.
 *
 * @param props The facility and its availability for today.
 * @return The rendered card.
 */
export function FacilityCard({
  facility,
  availability,
  isAvailabilityLoading,
}: FacilityCardProps) {
  const routerLocation = useLocation();
  const slots = availability?.slots ?? [];
  const isClosedToday = availability !== undefined && slots.length === 0;
  const freeCount = slots.filter((slot) => slot.available).length;
  const hours =
    slots.length > 0
      ? formatSpacedInterval(
          slots[0].startTime,
          slots[slots.length - 1].endTime,
        )
      : null;
  const location = facility.location || `${facility.capacity} locuri`;

  const renderPill = () => {
    if (!facility.isActive) {
      return (
        <StatusPill text="Închis – mentenanță" color={COLORS.warningText} />
      );
    }
    if (isAvailabilityLoading) {
      return (
        <Skeleton
          variant="rounded"
          width={136}
          height={25}
          sx={{ position: 'absolute', top: 12, left: 12, borderRadius: '20px' }}
        />
      );
    }
    if (isClosedToday) {
      return <StatusPill text="Închis azi" color={COLORS.warningText} />;
    }
    if (availability) {
      return (
        <StatusPill
          text={describeFreeSlots(freeCount)}
          color={freeCount > 0 ? COLORS.successText : COLORS.textSecondary}
        />
      );
    }
    return null;
  };

  return (
    <Card
      component="article"
      variant="outlined"
      sx={{ display: 'flex', flexDirection: 'column' }}
    >
      <Box
        sx={{
          position: 'relative',
          height: 150,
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
            src={ILLUSTRATIONS[facility.type]}
            alt=""
            sx={{ width: 150, height: 96, display: 'block' }}
          />
        )}
        {renderPill()}
      </Box>
      <Stack sx={{ p: '18px', pb: '19px', flexGrow: 1 }}>
        <Typography
          component="h2"
          sx={{
            fontFamily: HEADING_FONT,
            fontWeight: 700,
            fontSize: 18,
            lineHeight: '23px',
          }}
        >
          {facility.name}
        </Typography>
        <Stack
          direction="row"
          sx={{
            mt: '8px',
            mb: '8px',
            alignItems: 'center',
            columnGap: 2.5,
            rowGap: 0.5,
            flexWrap: 'wrap',
            fontSize: 13,
            lineHeight: '16px',
            color: 'text.secondary',
            minHeight: 16,
          }}
        >
          {hours && (
            <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
              <ClockGlyph />
              <span>{hours}</span>
            </Stack>
          )}
          <span>{location}</span>
        </Stack>
        <Box sx={{ flexGrow: 1 }} />
        {facility.isActive ? (
          <Button
            component={Link}
            to={`/facilities/${facility.id}`}
            state={{
              from: `${routerLocation.pathname}${routerLocation.search}`,
            }}
            variant="contained"
            fullWidth
            aria-label={`Vezi disponibilitatea pentru ${facility.name}`}
            endIcon={
              <Box
                component="img"
                src={arrowRight}
                alt=""
                sx={{ width: 16, height: 16, display: 'block' }}
              />
            }
            sx={{ height: 44, fontSize: 14 }}
          >
            Vezi disponibilitatea
          </Button>
        ) : (
          <Button
            disabled
            fullWidth
            sx={{
              height: 44,
              fontSize: 14,
              border: `1px solid ${COLORS.border}`,
              '&.Mui-disabled': {
                bgcolor: COLORS.disabledBackground,
                color: COLORS.textSecondary,
              },
            }}
          >
            Indisponibil momentan
          </Button>
        )}
      </Stack>
    </Card>
  );
}
