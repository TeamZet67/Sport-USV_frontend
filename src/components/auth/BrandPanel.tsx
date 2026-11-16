import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import fieldLines from '../../assets/brand/hero-field-lines.svg';
import logoBallBlue from '../../assets/brand/logo-ball-blue.svg';
import checkIcon from '../../assets/icons/check.svg';
import { COLORS, HEADING_FONT } from '../../theme';

const BENEFITS: readonly string[] = [
  'Vezi intervalele libere în timp real',
  'Trimiți o cerere în mai puțin de 2 minute',
  'Primești confirmarea pe email',
];

/** Props of {@link BrandLogo}. */
export interface BrandLogoProps {
  /** Tile size in pixels (the icon scales with it). */
  size?: number;
}

/**
 * White logo tile with the blue ball and the application name, for blue
 * backgrounds.
 *
 * @param props The tile size.
 * @return The rendered logo.
 */
export function BrandLogo({ size = 40 }: BrandLogoProps) {
  const iconSize = Math.round((size * 22) / 40);
  return (
    <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
      <Box
        sx={{
          width: size,
          height: size,
          borderRadius: '12px',
          bgcolor: '#FFFFFF',
          display: 'grid',
          placeItems: 'center',
          flexShrink: 0,
        }}
      >
        <Box
          component="img"
          src={logoBallBlue}
          alt=""
          sx={{ width: iconSize, height: iconSize, display: 'block' }}
        />
      </Box>
      <Box
        component="span"
        sx={{
          fontFamily: HEADING_FONT,
          fontWeight: 800,
          fontSize: 20,
          color: '#FFFFFF',
        }}
      >
        Sport USV
      </Box>
    </Stack>
  );
}

/**
 * Blue left half of the login and registration pages with the product
 * pitch.
 *
 * @return The rendered panel.
 */
export function BrandPanel() {
  return (
    <Box
      sx={{
        position: 'relative',
        overflow: 'hidden',
        bgcolor: 'primary.main',
        color: '#FFFFFF',
        px: 7,
        pt: 6,
        pb: 6,
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        boxSizing: 'border-box',
      }}
    >
      <Box
        component="img"
        src={fieldLines}
        alt=""
        aria-hidden
        sx={{
          position: 'absolute',
          right: -140,
          bottom: -120,
          width: 520,
          height: 520,
          display: 'block',
          pointerEvents: 'none',
        }}
      />
      <Box sx={{ position: 'relative' }}>
        <BrandLogo />
      </Box>
      <Box
        sx={{
          position: 'relative',
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          maxWidth: 520,
          py: 6,
        }}
      >
        <Typography
          component="p"
          sx={{
            fontFamily: HEADING_FONT,
            fontWeight: 800,
            fontSize: 44,
            lineHeight: '48.4px',
            letterSpacing: '-0.88px',
          }}
        >
          Terenul, bazinul și sala, la un click distanță.
        </Typography>
        <Typography
          sx={{
            mt: 2,
            fontSize: 17,
            lineHeight: '25.5px',
            color: COLORS.primaryLight,
          }}
        >
          Rezervă online facilitățile sportive ale Universității „Ștefan cel
          Mare” din Suceava, fără telefoane și fără suprapuneri.
        </Typography>
        <Stack component="ul" spacing={1.5} sx={{ mt: 3, mb: 0, p: 0 }}>
          {BENEFITS.map((benefit) => (
            <Stack
              key={benefit}
              component="li"
              direction="row"
              spacing={1.5}
              sx={{ alignItems: 'center', listStyle: 'none' }}
            >
              <Box
                aria-hidden
                sx={{
                  width: 28,
                  height: 28,
                  borderRadius: '14px',
                  bgcolor: 'rgba(255, 255, 255, 0.16)',
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                }}
              >
                <Box
                  component="img"
                  src={checkIcon}
                  alt=""
                  sx={{ width: 14, height: 14, display: 'block' }}
                />
              </Box>
              <Typography sx={{ fontSize: 15 }}>{benefit}</Typography>
            </Stack>
          ))}
        </Stack>
      </Box>
    </Box>
  );
}
