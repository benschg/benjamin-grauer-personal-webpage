'use client';

import { Box, Typography } from '@mui/material';
import { sharedProfile } from '@/data/shared-profile';
import { space } from '../home/colors';
import { professionalHeroContent } from './content';

const AboutSection = () => (
  <Box
    component="section"
    sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '5fr 7fr' }, columnGap: 8, rowGap: 3 }}
  >
    <Typography
      sx={{
        fontSize: { xs: '1.5rem', md: '2rem' },
        fontWeight: 600,
        lineHeight: 1.3,
        color: space.text,
        textWrap: 'balance',
      }}
    >
      {sharedProfile.tagline}
    </Typography>
    <Box sx={{ maxWidth: '66ch' }}>
      {professionalHeroContent.description.split('\n\n').map((paragraph) => (
        <Typography key={paragraph} sx={{ color: space.textSoft, fontSize: '1.05rem', lineHeight: 1.7, '& + &': { mt: 2 } }}>
          {paragraph}
        </Typography>
      ))}
    </Box>
  </Box>
);

export default AboutSection;
