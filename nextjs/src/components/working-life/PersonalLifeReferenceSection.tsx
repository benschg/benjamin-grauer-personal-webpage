'use client';

import Image from 'next/image';
import { Box, Typography } from '@mui/material';
import { SectionTitle } from '@/components/common';
import { personalHighlights } from '@/data/interestsData';
import { space } from '../home/colors';
import { EnergyLink } from './EnergyLink';
import { personalLifeReferenceSectionContent } from './content';
import { chamfer } from './styles';

/** In the order of the highlights. */
const photos = [
  { src: '/personal-life/interest-family.jpg', alt: 'Benjamin with his partner and their son as a toddler', position: '50% 30%' },
  { src: '/personal-life/interest-winter-swimming.webp', alt: 'Benjamin in a wetsuit and a yellow duck cap at the lake', position: '50% 20%' },
  { src: '/personal-life/interest-diving.webp', alt: 'Sea turtle at a coral reef, with divers behind it', position: '35% 50%' },
  { src: '/personal-life/interest-3d-design.webp', alt: '3D rendering of a green glass pyramid above water', position: '0% 50%' },
];

const PersonalLifeReferenceSection = ({ id = 'personal-life-reference' }: { id?: string }) => (
  <Box component="section" id={id}>
    <SectionTitle id={id} title={personalLifeReferenceSectionContent.title} sx={{ mb: 2 }} />
    <Typography sx={{ color: space.textSoft, fontSize: '1.05rem', lineHeight: 1.7, maxWidth: '66ch', mb: 4 }}>
      {personalLifeReferenceSectionContent.subtitle}
    </Typography>
    <Box
      component="ul"
      sx={{ listStyle: 'none', display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, columnGap: { xs: 2, md: 3 }, rowGap: 4, mb: 5 }}
    >
      {personalHighlights.map((highlight, index) => (
        <li key={highlight.title}>
          <Box sx={{ position: 'relative', aspectRatio: '4 / 5', clipPath: chamfer(18) }}>
            <Image
              src={photos[index].src}
              alt={photos[index].alt}
              fill
              sizes="(max-width: 899px) 50vw, 280px"
              style={{ objectFit: 'cover', objectPosition: photos[index].position }}
            />
          </Box>
          <Typography sx={{ mt: 1.5, fontWeight: 700, fontSize: '1.1rem', color: space.text }}>{highlight.title}</Typography>
          <Typography variant="body2" sx={{ color: space.textSoft, lineHeight: 1.45 }}>
            {highlight.description}
          </Typography>
        </li>
      ))}
    </Box>
    <EnergyLink href="/personal-life">{personalLifeReferenceSectionContent.buttonText}</EnergyLink>
    <Typography variant="body2" sx={{ mt: 2, color: space.textSoft }}>
      {personalLifeReferenceSectionContent.tagline}
    </Typography>
  </Box>
);

export default PersonalLifeReferenceSection;
