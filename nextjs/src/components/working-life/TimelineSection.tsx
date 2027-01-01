'use client';

import { useState } from 'react';
import { Box } from '@mui/material';
import { FilterBar, SectionTitle } from '@/components/common';
import { space } from '@/theme/space';
import { timelineEvents, timelineSectionContent } from './content';
import { stations } from './content/stations';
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
      <Box sx={{ mb: 5 }}>
        <FilterBar filters={filters} selected={filter} onSelect={setFilter} />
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
