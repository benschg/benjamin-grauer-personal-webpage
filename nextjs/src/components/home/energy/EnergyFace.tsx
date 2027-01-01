'use client';

import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';
import { Box, Typography } from '@mui/material';
import { keyframes } from '@mui/material/styles';
import { space } from '../colors';

export interface EnergyFaceHandle {
  /** Lets the label decode itself. */
  excite: () => void;
  /** Sends a shock ring from a point on the screen, or from the centre. */
  press: (point?: { x: number; y: number }) => void;
  element: () => HTMLElement | null;
}

interface EnergyFaceProps {
  children: string;
  ref?: Ref<EnergyFaceHandle>;
  /** Shows only the label until it is hovered, e.g. in the navigation. */
  quiet?: boolean;
}

const CUT = 10;
const outline = (inset: number) => {
  const [near, far, cut] = [`${inset}px`, `calc(100% - ${inset}px)`, CUT + inset * 0.4];
  return `${cut}px ${near}, ${far} ${near}, ${far} calc(100% - ${cut}px), calc(100% - ${cut}px) ${far}, ${near} ${far}, ${near} ${cut}px, ${cut}px ${near}`;
};
const SHAPE = `polygon(${outline(0)})`;
const FRAME = `polygon(evenodd, ${outline(0)}, ${outline(1.5)})`;

const ring = keyframes`
  from { transform: translate(-50%, -50%) scale(0.05); opacity: 1; }
  to { transform: translate(-50%, -50%) scale(1); opacity: 0; }
`;
const echo = keyframes`
  from { transform: none; opacity: 1; }
  to { transform: scale(1.22, 1.6); opacity: 0; }
`;

const GLYPHS = 'ABCDEFGHKLMNPRSTUVXYZ0123456789/<>#';
const DECODE_MS = 420;
const DECODE_STEP_MS = 35;

/** The visible part of a button. The link or button around it handles the input. */
const EnergyFace = ({ children: label, ref, quiet = false }: EnergyFaceProps) => {
  const rootRef = useRef<HTMLSpanElement>(null);
  const timerRef = useRef(0);
  const [decoding, setDecoding] = useState<string | null>(null);
  const [shock, setShock] = useState<{ id: number; x: string; y: string } | null>(null);

  useEffect(() => () => window.clearInterval(timerRef.current), []);

  useImperativeHandle(ref, () => {
    const isStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return {
      element: () => rootRef.current,
      excite() {
        if (isStill()) return;
        window.clearInterval(timerRef.current);
        const start = performance.now();
        const step = () => {
          const known = ((performance.now() - start) / DECODE_MS) * label.length;
          if (known >= label.length) {
            window.clearInterval(timerRef.current);
            setDecoding(null);
            return;
          }
          setDecoding(
            [...label]
              .map((letter, i) =>
                i < known || letter === ' ' ? letter : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
              )
              .join('')
          );
        };
        timerRef.current = window.setInterval(step, DECODE_STEP_MS);
        step();
      },
      press(point) {
        const box = rootRef.current?.getBoundingClientRect();
        if (!box || isStill()) return;
        const inside =
          point && point.x >= box.left && point.x <= box.right && point.y >= box.top && point.y <= box.bottom;
        setShock((previous) => ({
          id: (previous?.id ?? 0) + 1,
          x: inside ? `${point.x - box.left}px` : '50%',
          y: inside ? `${point.y - box.top}px` : '50%',
        }));
      },
    };
  }, [label]);

  return (
    <Box
      component="span"
      ref={rootRef}
      sx={{
        position: 'relative',
        display: 'inline-block',
        color: space.text,
        transition: 'transform 0.18s cubic-bezier(0.2, 0.7, 0.2, 1), filter 0.3s ease, color 0.15s ease 0.08s',
        '&:hover, a:focus-visible &, a[data-held] &': {
          color: space.void,
          filter: `drop-shadow(0 0 10px ${space.ember}aa)`,
          '& .energy-fill': { transform: 'translateX(0) skewX(-20deg)' },
          '& .energy-frame': { opacity: 1, backgroundColor: '#ffd9c2' },
        },
        'a:active &': { transform: 'scale(0.95)', transitionDuration: '0.05s' },
        '@media (prefers-reduced-motion: reduce)': {
          transition: 'none',
          'a:active &': { transform: 'none' },
          '& .energy-fill': { transition: 'none' },
        },
      }}
    >
      <Box
        component="span"
        aria-hidden
        sx={{
          position: 'absolute',
          inset: 0,
          overflow: 'hidden',
          clipPath: SHAPE,
          backgroundColor: quiet ? 'transparent' : 'primary.main',
        }}
      >
        {/* Wider than the button, so that its slanted, white-hot front starts and ends outside. */}
        <Box
          component="span"
          className="energy-fill"
          sx={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: '-15%',
            width: '150%',
            background: `linear-gradient(90deg, ${space.ember} 78%, #ffd9c2 92%, #fff 98%)`,
            transform: 'translateX(-105%) skewX(-20deg)',
            transition: 'transform 0.42s cubic-bezier(0.3, 0.1, 0.2, 1)',
          }}
        />
        {shock && (
          <Box
            key={shock.id}
            component="span"
            style={{ left: shock.x, top: shock.y }}
            sx={{
              position: 'absolute',
              width: '260%',
              aspectRatio: '1',
              borderRadius: '50%',
              background:
                'radial-gradient(closest-side, rgba(159, 216, 255, 0.55) 0%, rgba(159, 216, 255, 0.25) 60%, #fff 82%, #9fd8ff 92%, transparent 100%)',
              animation: `${ring} 0.5s cubic-bezier(0.15, 0.6, 0.3, 1) both`,
            }}
          />
        )}
      </Box>
      <Box
        component="span"
        aria-hidden
        className="energy-frame"
        sx={{
          position: 'absolute',
          inset: 0,
          clipPath: FRAME,
          backgroundColor: space.ember,
          opacity: 0,
          transition: 'opacity 0.25s ease, background-color 0.25s ease',
        }}
      />
      {shock && (
        <Box
          key={`echo-${shock.id}`}
          component="span"
          aria-hidden
          sx={{
            position: 'absolute',
            inset: 0,
            clipPath: FRAME,
            backgroundColor: '#9fd8ff',
            pointerEvents: 'none',
            animation: `${echo} 0.5s cubic-bezier(0.15, 0.6, 0.3, 1) both`,
          }}
        />
      )}
      <Typography
        component="span"
        variant="button"
        sx={{
          position: 'relative',
          display: 'block',
          px: quiet ? 2 : 2.5,
          py: 1.25,
          fontSize: quiet ? '0.9rem' : '0.85rem',
          letterSpacing: '0.04em',
          whiteSpace: 'nowrap',
        }}
      >
        {/* The real label keeps its place, so that the button does not change its width. */}
        <span style={{ opacity: decoding === null ? 1 : 0 }}>{label}</span>
        {decoding !== null && (
          <Box component="span" aria-hidden sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
            {decoding}
          </Box>
        )}
      </Typography>
    </Box>
  );
};

export default EnergyFace;
