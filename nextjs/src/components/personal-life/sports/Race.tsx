'use client';

import Image from 'next/image';
import { Box, Typography } from '@mui/material';
import type { SportsEvent } from '@/data/sportsTimelineData';
import { chamfer, space } from '@/theme/space';
import Course from './Course';
import { parseCourse } from './parseCourse';

interface RaceProps {
  race: SportsEvent;
  /** Shows the picture across the whole width, above the text. For panoramas. */
  panorama?: boolean;
}

const Facts = ({ race }: { race: SportsEvent }) => {
  const legs = parseCourse(race.distance);
  const facts = [
    { name: 'Distance', value: race.distance },
    { name: 'Time', value: race.time },
  ].filter((fact) => fact.value);
  if (!facts.length) return null;

  return (
    <Box sx={{ mt: 3 }}>
      {legs.length > 0 && <Course legs={legs} finished={!race.achievement?.startsWith('DNF')} />}
      <Box component="dl" sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 4, rowGap: 0.5, mt: legs.length ? 1.5 : 0 }}>
        {facts.map(({ name, value }) => (
          <Box key={name} sx={{ display: 'flex', gap: 1, fontSize: '0.95rem' }}>
            <Box component="dt" sx={{ color: space.textSoft }}>
              {name}
            </Box>
            <Box component="dd" sx={{ fontWeight: 700, color: space.text }}>
              {value}
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

const Race = ({ race, panorama = false }: RaceProps) => {
  const picture = race.image && (
    <Box
      sx={{
        position: 'relative',
        aspectRatio: panorama ? { xs: '16 / 9', sm: '1200 / 367' } : '4 / 3',
        clipPath: chamfer(panorama ? 22 : 18),
        '& img': { objectFit: 'cover', objectPosition: race.imagePosition },
      }}
    >
      <Image
        src={race.image}
        alt={race.imageAlt ?? race.title}
        fill
        sizes={panorama ? '(max-width: 1199px) 100vw, 912px' : '(max-width: 599px) 100vw, (max-width: 899px) 38vw, 380px'}
      />
    </Box>
  );
  const beside = picture && !panorama;

  const heading = (
    <>
      <Typography
        variant="h3"
        sx={{ fontSize: { xs: '1.25rem', md: '1.5rem' }, letterSpacing: '0.03em', lineHeight: 1.25, color: space.text }}
      >
        {race.title}
      </Typography>
      <Typography sx={{ mt: 0.75, fontWeight: 600, color: space.textSoft }}>{race.location}</Typography>
      {race.achievement && (
        <Typography
          sx={{
            mt: 2,
            fontSize: { xs: '1.15rem', md: '1.25rem' },
            fontWeight: 600,
            lineHeight: 1.4,
            color: space.text,
            textWrap: 'pretty',
          }}
        >
          {race.achievement}
        </Typography>
      )}
    </>
  );
  const story = (
    <>
      <Typography sx={{ maxWidth: '62ch', lineHeight: 1.65, color: space.textSoft }}>{race.description}</Typography>
      <Facts race={race} />
    </>
  );

  // The column with the course has the same width in every race, so that its squares do, too.
  return (
    <Box
      component="article"
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'minmax(0, 1fr)',
          sm: 'minmax(0, 1fr) 38%',
          md: beside ? 'minmax(0, 1fr) 360px' : '360px minmax(0, 1fr)',
        },
        columnGap: { xs: 4, md: 6 },
        rowGap: 1.25,
        alignItems: 'start',
      }}
    >
      {beside ? (
        <>
          <div>
            {heading}
            <Box sx={{ mt: 1.25 }}>{story}</Box>
          </div>
          <Box sx={{ mt: { xs: 1.75, sm: 0 } }}>{picture}</Box>
        </>
      ) : (
        <>
          {picture && <Box sx={{ gridColumn: '1 / -1', mb: 2.75 }}>{picture}</Box>}
          <div>{heading}</div>
          <Box sx={{ gridColumn: { xs: 1, md: 2 } }}>{story}</Box>
        </>
      )}
    </Box>
  );
};

export default Race;
