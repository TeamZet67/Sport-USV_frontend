import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { ReactNode } from 'react';

import infoIcon from '../../assets/icons/info.svg';
import { COLORS } from '../../theme';

/**
 * `sx` for a `TextField` in the design's form style: 48px tall, radius 10,
 * slate border and no floating label (the label sits above the input).
 */
export const formInputSx = {
  '& .MuiOutlinedInput-root': {
    minHeight: 48,
    borderRadius: '10px',
    bgcolor: 'background.paper',
    fontSize: 15,
  },
  '& .MuiOutlinedInput-input': { px: '14px', py: '13.5px' },
  '& .MuiOutlinedInput-notchedOutline': { borderColor: COLORS.inputBorder },
  '& input::placeholder': { color: COLORS.placeholder, opacity: 1 },
  '& .MuiFormHelperText-root': { mx: 0, mt: 0.75, fontSize: 12 },
} as const;

/** Props of {@link FormField}. */
export interface FormFieldProps {
  /** Id of the input, used by the `<label>`. */
  htmlFor: string;
  label: ReactNode;
  /** Optional element on the right of the label, e.g. a link. */
  action?: ReactNode;
  children: ReactNode;
}

/**
 * Label above an input, with an optional action on the right.
 *
 * @param props The label, the input id and the input.
 * @return The rendered field.
 */
export function FormField({
  htmlFor,
  label,
  action,
  children,
}: FormFieldProps) {
  return (
    <Box sx={{ flex: 1, minWidth: 0 }}>
      <Stack
        direction="row"
        sx={{
          mb: 1,
          justifyContent: 'space-between',
          alignItems: 'baseline',
          gap: 1,
        }}
      >
        <Box
          component="label"
          htmlFor={htmlFor}
          sx={{
            fontSize: 13,
            fontWeight: 600,
            lineHeight: '16px',
            color: 'text.primary',
          }}
        >
          {label}
        </Box>
        {action}
      </Stack>
      {children}
    </Box>
  );
}

/**
 * Light blue note with the institutional email rule.
 *
 * @return The rendered note.
 */
export function UsvEmailNote() {
  return (
    <Stack
      direction="row"
      spacing={1.25}
      sx={{
        p: '13px 14px',
        borderRadius: '10px',
        bgcolor: '#EFF6FF',
        color: '#1E3A8A',
        fontSize: 13,
        lineHeight: '18.85px',
        alignItems: 'flex-start',
      }}
    >
      <Box
        component="img"
        src={infoIcon}
        alt=""
        sx={{ width: 18, height: 18, display: 'block', flexShrink: 0 }}
      />
      <Box>
        Contul se creează doar cu adresa instituțională{' '}
        <Box component="strong" sx={{ fontWeight: 700 }}>
          @student.usv.ro
        </Box>{' '}
        sau{' '}
        <Box component="strong" sx={{ fontWeight: 700 }}>
          @usv.ro
        </Box>
        .
      </Box>
    </Stack>
  );
}
