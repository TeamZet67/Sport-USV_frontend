import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import fieldIllustration from '../../assets/facilities/field-illustration-small.svg';
import gymIllustration from '../../assets/facilities/gym-illustration.svg';
import poolIllustration from '../../assets/facilities/pool-illustration.svg';
import { COLORS, FACILITY_TYPE_COLORS, HEADING_FONT } from '../../theme';
import type { Facility, FacilityType } from '../../types/facility';
import { formatDuration } from '../../utils/date';

interface Illustration {
  src: string;
  width: number;
  height: number;
}

const ILLUSTRATIONS: Readonly<Record<FacilityType, Illustration>> = {
  SPORTS_FIELD: { src: fieldIllustration, width: 130, height: 80 },
  POOL: { src: poolIllustration, width: 150, height: 96 },
  GYM: { src: gymIllustration, width: 150, height: 96 },
};

/** Props of {@link FacilitySummaryCard}. */
export interface FacilitySummaryCardProps {
  facility: Facility;
  /**
   * Opening hours of the shown day, e.g. `08:00 – 22:00`; `null` when the
   * facility is closed that day, `undefined` while loading.
   */
  hours: string | null | undefined;
  /** Smaller band, for phones. */
  compact?: boolean;
  /** Shows "Editează programul" when set (admins only). */
  onEditSchedule?: () => void;
}

/**
 * Sidebar card with the facility illustration, name, hours, location, slot
 * length and description.
 *
 * @param props The facility, the hours of the shown day and the options.
 * @return The rendered card.
 */
export function FacilitySummaryCard({
  facility,
  hours,
  compact = false,
  onEditSchedule,
}: FacilitySummaryCardProps) {
  const illustration = ILLUSTRATIONS[facility.type];
  const bandHeight = compact ? 80 : 120;
  const scale = compact ? 64 / illustration.height : 1;

  const renderHours = () => {
    if (hours === undefined) {
      return <Skeleton width="80%" />;
    }
    if (hours === null) {
      return 'Închis în această zi';
    }
    return [`Program: ${hours}`, facility.location].filter(Boolean).join(' · ');
  };

  return (
    <Card component="section" variant="outlined" aria-label="Facilitatea">
      <Box
        sx={{
          position: 'relative',
          height: bandHeight,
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
              width: illustration.width * scale,
              height: illustration.height * scale,
              display: 'block',
            }}
          />
        )}
        {!facility.isActive && (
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
              color: COLORS.warningText,
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            Închis – mentenanță
          </Box>
        )}
      </Box>
      <Stack spacing="6px" sx={{ p: '18px' }}>
        <Typography
          sx={{
            fontFamily: HEADING_FONT,
            fontWeight: 700,
            fontSize: 18,
            lineHeight: '23px',
            mb: '2px',
          }}
        >
          {facility.name}
        </Typography>
        <Typography
          component="div"
          sx={{ fontSize: 13, lineHeight: '16px', color: 'text.secondary' }}
        >
          {renderHours()}
        </Typography>
        <Typography
          sx={{ fontSize: 13, lineHeight: '16px', color: 'text.secondary' }}
        >
          Interval: {formatDuration(facility.slotDurationMinutes)}
        </Typography>
        {facility.description && !compact && (
          <Typography
            sx={{
              pt: 0.5,
              fontSize: 13,
              lineHeight: '19.5px',
              color: 'text.secondary',
            }}
          >
            {facility.description}
          </Typography>
        )}
        {onEditSchedule && (
          <Button
            variant="outlined"
            startIcon={<EditOutlinedIcon />}
            onClick={onEditSchedule}
            sx={{ mt: '10px !important', height: 40, fontSize: 14 }}
          >
            Editează programul
          </Button>
        )}
      </Stack>
    </Card>
  );
}
