'use client';

import { useState } from 'react';
import { Box } from '@mui/material';
import { SectionTitle } from '@/components/common';
import { space } from '../home/colors';
import { timelineEvents, timelineSectionContent } from './content';
import { stations } from './content/stations';
import { chamfer, plainButton } from './styles';
import Milestone from './timeline/Milestone';
import StationEntry from './timeline/StationEntry';

type Filter = keyof typeof timelineSectionContent.filters;

const filters = Object.entries(timelineSectionContent.filters).map(([value, label]) => ({
  value: value as Filter,
  label,
  count: value === 'all' ? timelineEvents.length : timelineEvents.filter((event) => event.type === value).length,
}));

const TimelineSection = ({ id = 'timeline' }: { id?: string }) => {
  const [filter, setFilter] = useState<Filter>('all');
  const events = timelineEvents.filter((event) => filter === 'all' || event.type === filter);

  return (
    <Box component="section" id={id}>
      <SectionTitle id={id} title={timelineSectionContent.title} sx={{ mb: 2 }} />
      <Box role="group" aria-label="Show" sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 5 }}>
        {filters.map(({ value, label, count }) => {
          const active = value === filter;
          return (
            <Box
              key={value}
              component="button"
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(value)}
              sx={{
                ...plainButton,
                px: 2,
                py: 1,
                fontWeight: 700,
                fontSize: '0.95rem',
                clipPath: chamfer(8),
                backgroundColor: active ? space.ember : space.hull,
                color: active ? space.void : space.textSoft,
                transition: 'background-color 0.2s ease, color 0.2s ease',
                '&:hover': { color: active ? space.void : space.text },
                '&:focus-visible': { outline: `2px solid ${space.text}`, outlineOffset: '-4px' },
              }}
            >
              {label} ({count})
            </Box>
          );
        })}
      </Box>
      <Box sx={{ borderBottom: `1px solid ${space.line}` }}>
        {events.map((event) => {
          const station = stations[event.id];
          return station ? (
            <StationEntry key={event.id} event={event} station={station} />
          ) : (
            <Milestone key={event.id} event={event} />
          );
        })}
      </Box>
    </Box>
  );
};

export default TimelineSection;
