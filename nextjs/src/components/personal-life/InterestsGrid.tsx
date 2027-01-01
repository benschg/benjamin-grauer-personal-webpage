'use client';

import Image from 'next/image';
import { Box, Typography } from '@mui/material';
import { SectionTitle } from '@/components/common';
import { interests, type Interest } from '@/data/interestsData';
import { chamfer, space } from '@/theme/space';
import CubePicture from '../home/cubes/CubePicture';

/** The landscape pictures and the last two get two columns, which fills every row. */
const WIDE = new Set(['triathlon', 'diving', 'cooking', 'hiking']);

const [family, ...others] = interests;

const InterestTitle = ({ interest: { icon: Icon, title }, large = false }: { interest: Interest; large?: boolean }) => (
  <Typography
    variant="h3"
    sx={{
      display: 'flex',
      alignItems: 'flex-start',
      gap: 1.25,
      fontSize: large ? { xs: '1.5rem', md: '2rem' } : 'min(1.05rem, 4.4vw)',
      lineHeight: 1.3,
      letterSpacing: '0.03em',
      color: space.text,
      '& svg': { color: space.ember, fontSize: '1.3em' },
    }}
  >
    <Icon />
    {title}
  </Typography>
);

const Quote = ({ children }: { children: string }) => (
  <Typography sx={{ mt: 1.5, fontWeight: 600, fontStyle: 'italic', color: space.ember }}>&quot;{children}&quot;</Typography>
);

const InterestsGrid = ({ id = 'interests' }: { id?: string }) => (
  <Box component="section" id={id}>
    <SectionTitle id={id} title="My Interests" sx={{ mb: 2 }} />
    <Typography sx={{ color: space.textSoft, fontSize: '1.05rem', lineHeight: 1.7, fontStyle: 'italic', mb: { xs: 4, md: 5 } }}>
      &quot;Naturally there is much more about me than sports&quot;
    </Typography>

    <Box
      component="article"
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '7fr 5fr' },
        columnGap: 7,
        rowGap: 3,
        alignItems: 'center',
        mb: { xs: 7, md: 9 },
      }}
    >
      <Box sx={{ height: { xs: 'min(92vw, 420px)', md: 500 }, clipPath: chamfer(22) }}>
        <CubePicture
          src={family.image}
          alt={family.imageAlt}
          sizes="(max-width: 899px) 100vw, 660px"
          focus={[0.5, 0.12]}
        />
      </Box>
      <div>
        <InterestTitle interest={family} large />
        <Typography
          sx={{
            mt: 2,
            fontSize: { xs: '1.2rem', md: '1.35rem' },
            fontWeight: 600,
            lineHeight: 1.5,
            color: space.textSoft,
            textWrap: 'pretty',
          }}
        >
          {family.description}
        </Typography>
        {family.quote && <Quote>{family.quote}</Quote>}
      </div>
    </Box>

    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' },
        columnGap: { xs: 2, md: 3 },
        rowGap: { xs: 4, md: 6 },
      }}
    >
      {others.map((interest) => {
        const wide = WIDE.has(interest.id);
        return (
          <Box component="article" key={interest.id} sx={{ gridColumn: { md: wide ? 'span 2' : 'auto' } }}>
            <Box
              sx={{
                position: 'relative',
                height: { xs: '46vw', sm: 300, md: 310 },
                mb: 2,
                clipPath: chamfer(18),
                '& img': { objectFit: 'cover', objectPosition: interest.imagePosition },
              }}
            >
              <Image
                src={interest.image}
                alt={interest.imageAlt}
                fill
                sizes={`(max-width: 899px) 50vw, ${wide ? 570 : 280}px`}
              />
            </Box>
            <InterestTitle interest={interest} />
            <Typography sx={{ mt: 1, maxWidth: '46ch', fontSize: '0.95rem', lineHeight: 1.55, color: space.textSoft }}>
              {interest.description}
            </Typography>
            {interest.quote && <Quote>{interest.quote}</Quote>}
          </Box>
        );
      })}
    </Box>
  </Box>
);

export default InterestsGrid;
