'use client';

import { Box, Typography } from '@mui/material';
import Link from 'next/link';
import { space } from './colors';
import EnergyFace from './energy/EnergyFace';
import { useEnergyLink } from './energy/useEnergyLink';
import CubePicture from './cubes/CubePicture';

export interface Section {
  title: string;
  description: string;
  link: string;
  buttonText: string;
  image: string;
  imageAlt: string;
}

const CUT = 22;
const CHAMFER = `polygon(${CUT}px 0, 100% 0, 100% calc(100% - ${CUT}px), calc(100% - ${CUT}px) 100%, 0 100%, 0 ${CUT}px)`;

const SectionCard = ({ section }: { section: Section }) => {
  const { faceRef, handlers } = useEnergyLink(section.link);
  return (
    <Box
      component={Link}
      href={section.link}
      draggable={false}
      {...handlers}
      onFocus={() => faceRef.current?.excite()}
      sx={{
        // The frame is this box showing through a 1px gap around its content.
        display: 'flex',
        width: '100%',
        height: '100%',
        p: '1px',
        color: space.text,
        clipPath: CHAMFER,
        backgroundColor: space.line,
        transition: 'background-color 0.25s ease',
        '&:hover, &:focus-visible, &[data-held]': { backgroundColor: space.ember },
        '&:hover .energy-frame, &[data-held] .energy-frame': { opacity: 1 },
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          clipPath: CHAMFER,
          backgroundColor: space.hull,
        }}
      >
        <Box sx={{ height: { xs: 340, md: 400 } }}>
          <CubePicture src={section.image} alt={section.imageAlt} />
        </Box>
        <Box sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1, p: 3, alignItems: 'flex-start' }}>
          <Typography variant="h4" component="h2" sx={{ fontSize: '1.4rem', letterSpacing: '0.04em', mb: 1.5 }}>
            {section.title}
          </Typography>
          <Typography sx={{ color: space.textSoft, lineHeight: 1.55, mb: 3 }}>{section.description}</Typography>
          {/* Keeps its own hover area, so that the button only charges when it is pointed at. */}
          <Box component="span" sx={{ mt: 'auto' }} onPointerEnter={() => faceRef.current?.excite()}>
            <EnergyFace ref={faceRef}>{section.buttonText}</EnergyFace>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default SectionCard;
