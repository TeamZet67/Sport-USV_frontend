import Box from '@mui/material/Box';

import clockFace from '../assets/icons/clock-1.svg';
import clockHands from '../assets/icons/clock-2.svg';
import searchHandle from '../assets/icons/search-2.svg';
import searchLens from '../assets/icons/search-1.svg';

interface IconPart {
  src: string;
  left: number;
  top: number;
  width: number;
  height: number;
}

interface LayeredIconProps {
  size: number;
  parts: readonly IconPart[];
}

/** Draws a Figma icon exported as several vectors, each at its own offset. */
const LayeredIcon = ({ size, parts }: LayeredIconProps) => (
  <Box
    aria-hidden
    sx={{
      position: 'relative',
      width: size,
      height: size,
      flexShrink: 0,
      display: 'inline-block',
    }}
  >
    {parts.map((part) => (
      <Box
        key={part.src}
        component="img"
        src={part.src}
        alt=""
        sx={{
          position: 'absolute',
          left: part.left,
          top: part.top,
          width: part.width,
          height: part.height,
          display: 'block',
        }}
      />
    ))}
  </Box>
);

const SEARCH_PARTS: readonly IconPart[] = [
  { src: searchLens, left: 2.25, top: 2.25, width: 12, height: 12 },
  { src: searchHandle, left: 11.25, top: 11.25, width: 4.5, height: 4.5 },
];

const CLOCK_PARTS: readonly IconPart[] = [
  { src: clockFace, left: 1.167, top: 1.167, width: 11.667, height: 11.667 },
  { src: clockHands, left: 6.417, top: 3.5, width: 2.917, height: 5.25 },
];

/**
 * Magnifier icon from the design (18 × 18).
 *
 * @return The decorative icon.
 */
export function SearchGlyph() {
  return <LayeredIcon size={18} parts={SEARCH_PARTS} />;
}

/**
 * Clock icon from the design (14 × 14).
 *
 * @return The decorative icon.
 */
export function ClockGlyph() {
  return <LayeredIcon size={14} parts={CLOCK_PARTS} />;
}
