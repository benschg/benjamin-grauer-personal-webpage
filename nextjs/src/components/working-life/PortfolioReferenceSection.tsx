'use client';

import { getImageProps } from 'next/image';
import { Box, Typography } from '@mui/material';
import { SectionTitle } from '@/components/common';
import CubePicture from '../home/cubes/CubePicture';
import { space } from '../home/colors';
import { EnergyLink } from './EnergyLink';
import { portfolioReferenceSectionContent } from './content';
import { chamfer } from './styles';

// The original is a large PNG. This asks for twice the width, which fills the frame.
const { props: picture } = getImageProps({
  src: '/portfolio/projects/3d-animations.png',
  alt: 'Blue, glowing particles flowing like water, from one of my 3D animations',
  width: 540,
  height: 310,
});

const PortfolioReferenceSection = ({ id = 'portfolio-reference' }: { id?: string }) => (
  <Box
    component="section"
    id={id}
    sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '5fr 7fr' }, columnGap: 7, rowGap: 4, alignItems: 'center' }}
  >
    <Box>
      <SectionTitle id={id} title={portfolioReferenceSectionContent.title} sx={{ mb: 2 }} />
      <Typography sx={{ color: space.textSoft, fontSize: '1.05rem', lineHeight: 1.7, mb: 3 }}>
        {portfolioReferenceSectionContent.subtitle}
      </Typography>
      <EnergyLink href="/portfolio">{portfolioReferenceSectionContent.buttonText}</EnergyLink>
      <Typography variant="body2" sx={{ mt: 2, color: space.textSoft }}>
        {portfolioReferenceSectionContent.tagline}
      </Typography>
    </Box>
    <Box sx={{ height: { xs: 230, sm: 360 }, clipPath: chamfer(22) }}>
      <CubePicture src={picture.src} alt={picture.alt} />
    </Box>
  </Box>
);

export default PortfolioReferenceSection;
