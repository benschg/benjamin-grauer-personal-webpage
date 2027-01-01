'use client';

import Image from 'next/image';
import { Box, Typography } from '@mui/material';
import type { Project } from '@/data/portfolioData';
import { space } from '@/theme/space';
import CubePicture from '../home/cubes/CubePicture';

interface ProjectPictureProps {
  project: Project;
  /** How wide the picture is shown. */
  sizes: string;
  alt?: string;
  /** Puts the picture together from cubes. */
  cubes?: boolean;
}

/** Fills its frame with the picture of a project, or with its title if there is none. */
const ProjectPicture = ({ project, sizes, alt = '', cubes = false }: ProjectPictureProps) => {
  const { thumbnail, cutout, fromTop } = project.images ?? {};
  const fit = cutout ? 'contain' : 'cover';

  if (!thumbnail) {
    return (
      <Box sx={{ display: 'grid', placeItems: 'center', height: '100%', p: 3, backgroundColor: space.hull }}>
        <Typography variant="h4" component="span" sx={{ textAlign: 'center', color: space.textSoft }}>
          {project.title}
        </Typography>
      </Box>
    );
  }
  return (
    <Box
      sx={{
        position: 'relative',
        height: '100%',
        backgroundColor: space.hull,
        // Objects without a background stand in front of a glow.
        ...(cutout && {
          backgroundColor: space.void,
          backgroundImage:
            'radial-gradient(62% 78% at 50% 50%, rgba(255, 138, 76, 0.62), rgba(255, 138, 76, 0.2) 60%, transparent)',
        }),
      }}
    >
      {cubes ? (
        <CubePicture src={thumbnail} alt={alt} sizes={sizes} fit={fit} focus={[0.5, fromTop ? 0 : 0.5]} />
      ) : (
        <Image src={thumbnail} alt={alt} fill sizes={sizes} draggable={false} style={{ objectFit: fit, objectPosition: fromTop ? 'top' : 'center' }} />
      )}
    </Box>
  );
};

export default ProjectPicture;
