'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Box, Collapse, Typography } from '@mui/material';
import { ExpandMore } from '@mui/icons-material';
import { keyframes } from '@mui/material/styles';
import { chamfer, space } from '@/theme/space';
import type { TimelineEvent } from '../content';
import type { Station } from '../content/stations';
import { plainButton } from '../../common/styles';
import EventDetails from './EventDetails';

// Moved by scrolling: it comes in from the right, levels out and lifts off again.
const flight = keyframes`
  0% { transform: translate(38%, -34%) rotate(-16deg) scale(0.8); }
  45% { transform: translate(0, 0) rotate(3deg); }
  60% { transform: translate(0, 0) rotate(0deg); }
  100% { transform: translate(-14%, -26%) rotate(-7deg) scale(1.04); }
`;

const StationImage = ({ image }: { image: NonNullable<Station['image']> }) => (
  <Box
    sx={{
      position: 'relative',
      width: '100%',
      maxWidth: image.maxWidth,
      mx: { md: 'auto' },
      // The dark objects need something bright behind them.
      ...(image.kind === 'object' && {
        '&::before': {
          content: '""',
          position: 'absolute',
          inset: '-14% -10%',
          background:
            'radial-gradient(closest-side, rgba(255, 138, 76, 0.6), rgba(255, 138, 76, 0.18) 60%, transparent)',
        },
      }),
      '& img': {
        position: 'relative',
        display: 'block',
        width: '100%',
        height: 'auto',
        ...(image.kind === 'object' && { filter: 'brightness(1.35)' }),
        ...(image.kind === 'photo' && { clipPath: chamfer(22) }),
        // Turns the dark logo on white into a light one without a background.
        ...(image.kind === 'logo' && { filter: 'invert(1) hue-rotate(180deg)', mixBlendMode: 'screen' }),
      },
      ...(image.flies && {
        '@supports (animation-timeline: view())': {
          '@media (prefers-reduced-motion: no-preference)': {
            '& img': { animation: `${flight} linear both`, animationTimeline: 'view()' },
          },
        },
      }),
    }}
  >
    <Image
      src={image.src}
      alt={image.alt}
      width={image.width}
      height={image.height}
      sizes={`(max-width: ${image.maxWidth}px) 100vw, ${image.maxWidth}px`}
    />
  </Box>
);

interface StationEntryProps {
  event: TimelineEvent;
  station: Station;
}

/** A large step of the career, with the thing it was about. */
const StationEntry = ({ event, station }: StationEntryProps) => {
  const [open, setOpen] = useState(false);
  const detailsId = `details-${event.id}`;
  const [from, until] = event.year.split('-');
  const { image } = station;

  return (
    <Box
      component="article"
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '200px minmax(0, 1fr)' },
        columnGap: 5,
        borderTop: `1px solid ${space.line}`,
        py: { xs: 5, md: 9 },
      }}
    >
      <Typography
        component="p"
        sx={{
          position: { md: 'sticky' },
          top: 96,
          alignSelf: 'start',
          fontFamily: 'var(--font-orbitron), sans-serif',
          fontWeight: 700,
          fontSize: { xs: '2rem', md: '3.4rem' },
          lineHeight: 1,
          color: space.ember,
          mb: { xs: 2, md: 0 },
        }}
      >
        {from}
        {until && (
          <Box
            component="span"
            sx={{
              display: { md: 'block' },
              ml: { xs: 1.5, md: 0 },
              mt: { md: 1.5 },
              fontSize: '1rem',
              fontWeight: 600,
              color: space.textSoft,
            }}
          >
            {' '}
            to {until}
          </Box>
        )}
      </Typography>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: image ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 1fr)' },
          columnGap: 6,
          alignItems: 'center',
        }}
      >
        <Box sx={{ alignSelf: 'start' }}>
          <Typography
            variant="h3"
            sx={{ fontSize: { xs: '1.25rem', md: '1.5rem' }, letterSpacing: '0.03em', lineHeight: 1.25, color: space.text }}
          >
            {event.title}
          </Typography>
          <Typography sx={{ mt: 0.75, fontWeight: 600, color: space.textSoft }}>{event.company}</Typography>
          <Typography
            sx={{
              mt: 2.5,
              maxWidth: '28em',
              fontSize: { xs: '1.2rem', md: '1.35rem' },
              fontWeight: 600,
              lineHeight: 1.4,
              color: space.text,
              textWrap: 'pretty',
            }}
          >
            {station.lead}
          </Typography>
          <Typography sx={{ mt: 1.5, maxWidth: '62ch', lineHeight: 1.65, color: space.textSoft }}>
            {event.shortDescription ?? event.description}
          </Typography>
          <Box
            component="button"
            type="button"
            aria-expanded={open}
            aria-controls={detailsId}
            onClick={() => setOpen(!open)}
            sx={{
              ...plainButton,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.5,
              mt: 1.5,
              py: 1,
              fontWeight: 700,
              color: space.ember,
              '&:hover': { color: space.text },
              '& svg': { transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.25s ease' },
            }}
          >
            {open ? 'Show less' : 'Show details'}
            <ExpandMore aria-hidden />
          </Box>
        </Box>
        {image && (
          <Box sx={{ mt: { xs: 3, md: 0 } }}>
            <StationImage image={image} />
          </Box>
        )}
        <Collapse in={open} id={detailsId} sx={{ gridColumn: '1 / -1' }}>
          <Box sx={{ pt: 3 }}>
            <EventDetails event={event} />
          </Box>
        </Collapse>
      </Box>
    </Box>
  );
};

export default StationEntry;
