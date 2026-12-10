import Box from '@mui/material/Box';
import { Fragment } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import type { To } from 'react-router-dom';

import { COLORS } from '../../theme';

/** One step of {@link BookingStepper}. */
export interface BookingStep {
  label: string;
  /** Where a finished step links to; finished steps without it are text. */
  to?: To;
  /** Router state passed with the link. */
  state?: unknown;
}

/** Props of {@link BookingStepper}. */
export interface BookingStepperProps {
  steps: readonly BookingStep[];
  /** Index of the current step; the ones before it are finished. */
  current: number;
}

const CIRCLE_SIZE = 28;

/** Hides content visually while keeping it for screen readers. */
const visuallyHidden = {
  position: 'absolute',
  width: 1,
  height: 1,
  p: 0,
  m: '-1px',
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
  border: 0,
} as const;

/**
 * Progress bar of the booking flow, e.g. "✓ Facilitate — ✓ Interval — 3
 * Confirmare". Finished steps link back; below `sm` only the current
 * step's label is shown.
 *
 * @param props The steps and the current step.
 * @return The rendered stepper.
 */
export function BookingStepper({ steps, current }: BookingStepperProps) {
  return (
    <Box
      component="ol"
      aria-label="Pașii rezervării"
      sx={{
        m: 0,
        p: 0,
        listStyle: 'none',
        display: 'flex',
        alignItems: 'center',
        minHeight: CIRCLE_SIZE,
      }}
    >
      {steps.map((step, index) => {
        const isDone = index < current;
        const isCurrent = index === current;
        const color = isDone ? COLORS.successText : 'primary.main';
        const content = (
          <>
            <Box
              aria-hidden
              sx={{
                width: CIRCLE_SIZE,
                height: CIRCLE_SIZE,
                flexShrink: 0,
                borderRadius: `${CIRCLE_SIZE / 2}px`,
                display: 'grid',
                placeItems: 'center',
                fontSize: 14,
                fontWeight: isDone ? 600 : 700,
                bgcolor: isDone ? COLORS.successBackground : 'primary.main',
                color: isDone ? COLORS.successText : '#FFFFFF',
              }}
            >
              {isDone ? '✓' : index + 1}
            </Box>
            <Box
              component="span"
              sx={{
                fontSize: 14,
                fontWeight: isCurrent ? 700 : 600,
                color,
                whiteSpace: 'nowrap',
                ...(isCurrent
                  ? {}
                  : { '@media (max-width: 599.95px)': visuallyHidden }),
              }}
            >
              {step.label}
            </Box>
            {isDone && <Box sx={visuallyHidden}> (finalizat)</Box>}
          </>
        );
        const itemSx = {
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          flexShrink: 0,
          color,
          textDecoration: 'none',
          borderRadius: '8px',
        } as const;
        const nextIsCurrent = index + 1 === current;
        return (
          <Fragment key={step.label}>
            <Box
              component="li"
              aria-current={isCurrent ? 'step' : undefined}
              sx={{ display: 'flex', flexShrink: 0 }}
            >
              {isDone && step.to ? (
                <Box
                  component={RouterLink}
                  to={step.to}
                  state={step.state}
                  sx={{
                    ...itemSx,
                    '&:hover span': { textDecoration: 'underline' },
                    '&:focus-visible': {
                      outline: '2px solid',
                      outlineColor: 'primary.main',
                      outlineOffset: '2px',
                    },
                  }}
                >
                  {content}
                </Box>
              ) : (
                <Box sx={itemSx}>{content}</Box>
              )}
            </Box>
            {index < steps.length - 1 && (
              <Box
                component="li"
                aria-hidden
                sx={{
                  flex: 1,
                  minWidth: 16,
                  height: 2,
                  mx: '10px',
                  bgcolor: nextIsCurrent
                    ? 'primary.main'
                    : index < current
                      ? COLORS.legendFreeBorder
                      : COLORS.border,
                }}
              />
            )}
          </Fragment>
        );
      })}
    </Box>
  );
}
