import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';

import { COLORS, HEADING_FONT, SCROLLBAR_SIZE } from '../../theme';
import { BrandLogo, BrandPanel } from './BrandPanel';

/** Which form the auth card shows. */
export type AuthMode = 'login' | 'register';

/** Order of the forms, left to right, in the toggle and the slider. */
const MODES: readonly AuthMode[] = ['login', 'register'];

const PATHS: Readonly<Record<AuthMode, string>> = {
  login: '/login',
  register: '/register',
};

const HEADINGS: Readonly<
  Record<AuthMode, { title: string; subtitle: string; tab: string }>
> = {
  login: {
    title: 'Bine ai revenit!',
    subtitle: 'Intră în cont ca să rezervi o facilitate.',
    tab: 'Autentificare',
  },
  register: {
    title: 'Creează-ți contul',
    subtitle: 'Durează mai puțin de un minut.',
    tab: 'Creare cont',
  },
};

/** Duration and easing shared by the toggle and the form slider. */
const TRANSITION = '400ms cubic-bezier(0.4, 0, 0.2, 1)';

/**
 * Space between the two forms in the slider. Wider than the card's side
 * padding, so the hidden form never peeks into it.
 */
const SLIDE_GAP = 48;

/**
 * `sx` animating the given CSS properties, or nothing when the user prefers
 * reduced motion.
 */
const animate = (...properties: string[]) =>
  ({
    transition: properties.map((item) => `${item} ${TRANSITION}`).join(', '),
    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
  }) as const;

/** Card padding: 24px on phones, 36px from `sm` (as in the design). */
const CARD_PADDING = { xs: 3, sm: 4.5 } as const;

/** Space between the toggle and the form, in pixels. */
const FORM_TOP_GAP = 20;

const segmentSx = {
  position: 'relative',
  zIndex: 1,
  flex: 1,
  display: 'grid',
  placeItems: 'center',
  borderRadius: '9px',
  fontSize: 14,
  fontWeight: 600,
  color: COLORS.textSecondary,
  textDecoration: 'none',
  ...animate('color'),
  '&:hover, &.active': { color: COLORS.textPrimary },
  '&:focus-visible': {
    outline: `2px solid ${COLORS.textPrimary}`,
    outlineOffset: 1,
  },
} as const;

/** Props of {@link AuthSwitch}. */
interface AuthSwitchProps {
  mode: AuthMode;
}

/**
 * Segmented toggle between the two forms; the white pill slides under the
 * selected option.
 */
const AuthSwitch = ({ mode }: AuthSwitchProps) => {
  // Keep the AuthGuard redirect target when switching forms.
  const { state } = useLocation();
  return (
    <Box
      component="nav"
      aria-label="Autentificare sau creare cont"
      sx={{
        position: 'relative',
        mt: 2.5,
        p: 0.5,
        height: 48,
        display: 'flex',
        borderRadius: '12px',
        bgcolor: COLORS.disabledBackground,
      }}
    >
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          top: 4,
          bottom: 4,
          left: 4,
          width: 'calc(50% - 4px)',
          borderRadius: '9px',
          bgcolor: '#FFFFFF',
          boxShadow: '0 1px 1.5px rgba(15, 23, 42, 0.12)',
          transform: `translateX(${MODES.indexOf(mode) * 100}%)`,
          ...animate('transform'),
        }}
      />
      {MODES.map((item) => (
        <Box
          key={item}
          component={NavLink}
          to={PATHS[item]}
          state={state}
          replace
          sx={segmentSx}
        >
          {HEADINGS[item].tab}
        </Box>
      ))}
    </Box>
  );
};

/** Props of {@link AuthLayout}. */
export interface AuthLayoutProps {
  mode: AuthMode;
  loginForm: ReactNode;
  registerForm: ReactNode;
}

/**
 * Split-screen layout of the auth page: the brand panel on the left and,
 * on the right, one card holding both forms. Switching forms slides the
 * other one in; both share a grid row, so the card has the same size for
 * either form and doesn't jump when toggling.
 *
 * @param props The selected form and the two forms.
 * @return The rendered page.
 */
export function AuthLayout({ mode, loginForm, registerForm }: AuthLayoutProps) {
  const forms: Record<AuthMode, ReactNode> = {
    login: loginForm,
    register: registerForm,
  };
  const scrollRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<Partial<Record<AuthMode, HTMLDivElement | null>>>(
    {},
  );

  // Natural height of each form, which changes with validation messages.
  const [heights, setHeights] = useState<Record<AuthMode, number>>({
    login: 0,
    register: 0,
  });

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      setHeights({
        login: panelRefs.current.login?.offsetHeight ?? 0,
        register: panelRefs.current.register?.offsetHeight ?? 0,
      });
    });
    for (const item of MODES) {
      const panel = panelRefs.current[item];
      if (panel) {
        observer.observe(panel);
      }
    }
    return () => observer.disconnect();
  }, []);

  const isMeasured = heights.login > 0 && heights.register > 0;
  const tallest = Math.max(heights.login, heights.register);

  useEffect(() => {
    // `inert` keeps the hidden form out of the tab order and the
    // accessibility tree (React 18 has no prop for it).
    for (const item of MODES) {
      const panel = panelRefs.current[item];
      if (panel) {
        panel.inert = item !== mode;
      }
    }
    scrollRef.current?.scrollTo({ top: 0 });
    panelRefs.current[mode]
      ?.querySelector<HTMLInputElement>('input')
      ?.focus({ preventScroll: true });
  }, [mode]);

  return (
    <Box
      sx={{
        height: '100dvh',
        overflow: 'hidden',
        display: 'grid',
        gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '1fr 1fr' },
        bgcolor: 'background.default',
      }}
    >
      <Box sx={{ display: { xs: 'none', md: 'block' }, minHeight: 0 }}>
        <BrandPanel />
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        <Box
          sx={{
            display: { xs: 'flex', md: 'none' },
            alignItems: 'center',
            flexShrink: 0,
            height: 64,
            px: 2,
            bgcolor: 'primary.main',
          }}
        >
          <BrandLogo size={36} />
        </Box>
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            minHeight: 0,
            display: 'flex',
            alignItems: { xs: 'flex-start', md: 'center' },
            justifyContent: 'center',
            px: 2,
            py: { xs: 2, md: 4 },
          }}
        >
          <Paper
            variant="outlined"
            sx={{
              width: '100%',
              maxWidth: 420,
              maxHeight: '100%',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              borderRadius: '20px',
              boxShadow: '0 12px 20px rgba(15, 23, 42, 0.08)',
            }}
          >
            <Box sx={{ px: CARD_PADDING, pt: CARD_PADDING, flexShrink: 0 }}>
              {/* Both headings share one cell and cross-fade. */}
              <Box sx={{ display: 'grid' }}>
                {MODES.map((item) => (
                  <Box
                    key={item}
                    aria-hidden={item !== mode}
                    sx={{
                      gridArea: '1 / 1',
                      opacity: item === mode ? 1 : 0,
                      ...animate('opacity'),
                    }}
                  >
                    <Typography
                      component={item === mode ? 'h1' : 'p'}
                      sx={{
                        fontFamily: HEADING_FONT,
                        fontWeight: 700,
                        fontSize: 26,
                        lineHeight: '33px',
                      }}
                    >
                      {HEADINGS[item].title}
                    </Typography>
                    <Typography
                      sx={{
                        mt: 1,
                        fontSize: 14,
                        lineHeight: '17px',
                        color: 'text.secondary',
                      }}
                    >
                      {HEADINGS[item].subtitle}
                    </Typography>
                  </Box>
                ))}
              </Box>
              <AuthSwitch mode={mode} />
            </Box>
            <Box
              ref={scrollRef}
              sx={{
                // Sized for the taller form, so the card keeps one size for
                // both; it still shrinks (and scrolls) on short screens.
                flex: '0 1 auto',
                flexBasis: isMeasured
                  ? {
                      xs: `${tallest + FORM_TOP_GAP + 24}px`,
                      sm: `${tallest + FORM_TOP_GAP + 36}px`,
                    }
                  : 'auto',
                minHeight: 0,
                overflowX: 'hidden',
                overflowY: 'auto',
                overscrollBehavior: 'contain',
                scrollbarGutter: 'stable',
                // Scroll shadows: white covers that move with the content
                // hide the shadows until there is more to scroll.
                background: [
                  'linear-gradient(#FFFFFF 30%, rgba(255,255,255,0)) top / 100% 32px no-repeat local',
                  'linear-gradient(rgba(255,255,255,0), #FFFFFF 70%) bottom / 100% 32px no-repeat local',
                  'radial-gradient(farthest-side at 50% 0, rgba(15,23,42,0.14), rgba(15,23,42,0)) top / 100% 10px no-repeat scroll',
                  'radial-gradient(farthest-side at 50% 100%, rgba(15,23,42,0.14), rgba(15,23,42,0)) bottom / 100% 10px no-repeat scroll',
                ].join(', '),
                pt: `${FORM_TOP_GAP}px`,
                pb: CARD_PADDING,
                pl: CARD_PADDING,
                // The scrollbar sits inside the right padding, so the form
                // stays aligned with the heading above it.
                pr: {
                  xs: `calc(24px - ${SCROLLBAR_SIZE}px)`,
                  sm: `calc(36px - ${SCROLLBAR_SIZE}px)`,
                },
              }}
            >
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 100%)',
                  alignItems: 'start',
                  columnGap: `${SLIDE_GAP}px`,
                  // Only the shown form's height is scrollable, so the
                  // shorter one doesn't scroll into empty space.
                  height: isMeasured ? heights[mode] : 'auto',
                  overflowY: 'clip',
                  transform: `translateX(calc(${MODES.indexOf(mode)} * (-100% - ${SLIDE_GAP}px)))`,
                  ...animate('transform', 'height'),
                }}
              >
                {MODES.map((item) => (
                  <Box
                    key={item}
                    ref={(node: HTMLDivElement | null) => {
                      panelRefs.current[item] = node;
                    }}
                    sx={{
                      minWidth: 0,
                      opacity: item === mode ? 1 : 0,
                      ...animate('opacity'),
                    }}
                  >
                    {forms[item]}
                  </Box>
                ))}
              </Box>
            </Box>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
}
