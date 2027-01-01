'use client';

import { Box, Typography } from '@mui/material';
import { SectionTitle } from '@/components/common';
import { space } from '../home/colors';
import { careerAspirations, careerAspirationsIntro, careerAspirationsSectionContent } from './content';

const CareerAspirationsSection = ({ id = 'aspirations' }: { id?: string }) => (
  <Box component="section" id={id}>
    <SectionTitle id={id} title={careerAspirationsSectionContent.title} sx={{ mb: 2 }} />
    <Typography sx={{ color: space.textSoft, fontSize: '1.05rem', lineHeight: 1.7, maxWidth: '66ch', mb: 4 }}>
      {careerAspirationsIntro}
    </Typography>
    <Box
      component="dl"
      sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(3, 1fr)' }, columnGap: 5, rowGap: 4 }}
    >
      {careerAspirations.map((aspiration) => (
        <div key={aspiration.title}>
          <Typography component="dt" sx={{ fontSize: '1.25rem', fontWeight: 700, lineHeight: 1.3, color: space.text }}>
            {aspiration.title}
          </Typography>
          <Typography component="dd" sx={{ mt: 0.5, lineHeight: 1.55, color: space.textSoft }}>
            {aspiration.description}
          </Typography>
        </div>
      ))}
    </Box>
  </Box>
);

export default CareerAspirationsSection;
