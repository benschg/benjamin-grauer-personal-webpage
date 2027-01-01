'use client';

import { useState } from 'react';
import { Box, Typography } from '@mui/material';
import { FilterBar, SectionTitle } from '@/components/common';
import { sportsTimeline, type SportsEvent } from '@/data/sportsTimelineData';
import { space } from '@/theme/space';
import { disciplineColors } from './sports/Course';
import Race from './sports/Race';

type EventType = 'triathlon' | 'marathon' | 'training' | 'competition';

const PANORAMA = 'swissman-2016';

function getEventType(title: string): EventType {
  if (title.toLowerCase().includes('triathlon')) return 'triathlon';
  if (title.toLowerCase().includes('marathon')) return 'marathon';
  if (title.toLowerCase().includes('training')) return 'training';
  return 'competition';
}

const ofType = (type: EventType) => sportsTimeline.filter((event) => getEventType(event.title) === type);

const filters = [
  { value: 'all' as const, label: 'All Events', count: sportsTimeline.length },
  { value: 'triathlon' as const, label: 'Triathlon', count: ofType('triathlon').length },
  { value: 'marathon' as const, label: 'Marathon', count: ofType('marathon').length },
  { value: 'training' as const, label: 'Training', count: ofType('training').length },
  { value: 'competition' as const, label: 'Competitions', count: ofType('competition').length },
  // Kinds without any event would only lead to an empty list.
].filter((filter) => filter.count > 0);

/** From the latest year to the first, like the data. */
function byYear(events: SportsEvent[]) {
  const years = new Map<number, SportsEvent[]>();
  for (const event of events) years.set(event.year, [...(years.get(event.year) ?? []), event]);
  return [...years];
}

const legend = [
  { label: 'Swim', color: disciplineColors.swim },
  { label: 'Bike', color: disciplineColors.bike },
  { label: 'Run', color: disciplineColors.run },
];

const swatch = { width: 11, height: 11, flexShrink: 0 };

const Legend = () => (
  <Box
    component="ul"
    sx={{
      listStyle: 'none',
      display: 'flex',
      flexWrap: 'wrap',
      columnGap: 2.5,
      rowGap: 0.5,
      color: space.textSoft,
      '& li': { display: 'flex', alignItems: 'center', gap: 1 },
    }}
  >
    <li>One square is one kilometre.</li>
    {legend.map(({ label, color }) => (
      <li key={label}>
        <Box component="span" aria-hidden sx={{ ...swatch, backgroundColor: color }} />
        {label}
      </li>
    ))}
    <li>
      <Box component="span" aria-hidden sx={{ ...swatch, border: `1px solid ${space.textSoft}` }} />
      Not finished
    </li>
  </Box>
);

const SportsTimelineSection = ({ id = 'timeline' }: { id?: string }) => {
  const [filter, setFilter] = useState<'all' | EventType>('all');
  const events = filter === 'all' ? sportsTimeline : ofType(filter);

  return (
    <Box component="section" id={id}>
      <SectionTitle id={id} title="Sports Timeline" sx={{ mb: 2 }} />
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mb: { xs: 5, md: 6 } }}>
        <FilterBar filters={filters} selected={filter} onSelect={setFilter} />
        <Legend />
      </Box>

      {byYear(events).map(([year, races]) => (
        <Box
          key={year}
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '200px minmax(0, 1fr)' },
            columnGap: 5,
            borderTop: `1px solid ${space.line}`,
            py: { xs: 5, md: 8 },
          }}
        >
          <Typography
            sx={{
              position: { md: 'sticky' },
              top: 96,
              alignSelf: 'start',
              fontFamily: 'var(--font-orbitron), sans-serif',
              fontWeight: 700,
              fontSize: { xs: '2rem', md: '3.4rem' },
              lineHeight: 1,
              color: space.ember,
              mb: { xs: 3, md: 0 },
            }}
          >
            {year}
          </Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', rowGap: { xs: 7, md: 9 } }}>
            {races.map((race) => (
              <Race key={race.id} race={race} panorama={race.id === PANORAMA} />
            ))}
          </Box>
        </Box>
      ))}
    </Box>
  );
};

export default SportsTimelineSection;
