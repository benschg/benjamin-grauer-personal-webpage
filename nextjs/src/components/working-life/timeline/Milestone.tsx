'use client';

import { useState } from 'react';
import { Box, Collapse, Typography } from '@mui/material';
import { ExpandMore } from '@mui/icons-material';
import { space } from '@/theme/space';
import type { TimelineEvent } from '../content';
import { plainButton } from '../../common/styles';
import EventDetails from './EventDetails';

/** A small step of the career: one line that opens up. */
const Milestone = ({ event }: { event: TimelineEvent }) => {
  const [open, setOpen] = useState(false);
  const detailsId = `details-${event.id}`;

  return (
    <Box sx={{ borderTop: `1px solid ${space.line}` }}>
      <Typography component="h3" sx={{ fontFamily: '"Quicksand", sans-serif' }}>
        <Box
          component="button"
          type="button"
          aria-expanded={open}
          aria-controls={detailsId}
          onClick={() => setOpen(!open)}
          sx={{
            ...plainButton,
            display: 'grid',
            gridTemplateColumns: { xs: '1fr 24px', md: '200px 1fr 24px' },
            columnGap: { xs: 2, md: 5 },
            alignItems: 'baseline',
            width: '100%',
            py: 1.75,
            '&:hover .name': { color: space.ember },
            '& svg': { transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.25s ease' },
          }}
        >
          <Box
            component="span"
            sx={{
              gridColumn: { xs: 1, md: 'auto' },
              fontFamily: 'var(--font-orbitron), sans-serif',
              fontSize: '0.95rem',
              fontWeight: 600,
              color: space.textSoft,
            }}
          >
            {event.year.replace('-', '–')}
          </Box>
          <Box component="span" sx={{ gridColumn: { xs: 1, md: 'auto' } }}>
            <Box component="span" className="name" sx={{ fontWeight: 700, color: space.text, transition: 'color 0.2s ease' }}>
              {event.title}
            </Box>{' '}
            <Box
              component="span"
              sx={{ color: space.textSoft, fontWeight: 500, display: { xs: 'block', sm: 'inline' }, ml: { sm: 1 } }}
            >
              {event.company}
            </Box>
          </Box>
          <ExpandMore
            aria-hidden
            sx={{
              color: space.ember,
              gridColumn: { xs: 2, md: 'auto' },
              gridRow: { xs: '1 / span 2', md: 'auto' },
              alignSelf: 'center',
            }}
          />
        </Box>
      </Typography>
      <Collapse in={open} id={detailsId}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1fr 260px' },
            gap: 4,
            alignItems: 'start',
            pl: { md: '240px' },
            pt: 1,
            pb: 4,
          }}
        >
          <EventDetails event={event} />
          {event.image && (
            <Box
              component="img"
              src={event.image}
              alt=""
              loading="lazy"
              sx={{ width: '100%', maxWidth: 260, maxHeight: 190, objectFit: 'contain', objectPosition: 'left top' }}
            />
          )}
        </Box>
      </Collapse>
    </Box>
  );
};

export default Milestone;
