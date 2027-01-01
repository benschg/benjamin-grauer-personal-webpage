'use client';

import Link from 'next/link';
import { Box, Typography } from '@mui/material';
import { ArrowForward } from '@mui/icons-material';
import type { Project } from '@/data/portfolioData';
import { space } from '@/theme/space';
import { useEnergyLink } from '../home/energy/useEnergyLink';
import Frame from './Frame';
import ProjectPicture from './ProjectPicture';
import ProjectStatus from './ProjectStatus';
import { projectLink } from './projects';

/** What happens to the parts of a link to a project when it is pointed at. */
export const projectLinkStyles = {
  color: space.text,
  outline: 'none',
  '& .title, & .more': { transition: 'color 0.2s ease' },
  '& .more svg': { transition: 'transform 0.25s ease' },
  '&:hover, &:focus-visible, &[data-held]': {
    '& .frame': { backgroundColor: space.ember },
    '& .title': { color: space.ember },
    '& .more': { color: space.text },
    '& .more svg': { transform: 'translateX(5px)' },
  },
  '@media (prefers-reduced-motion: reduce)': { '& .more svg': { transition: 'none' } },
} as const;

export const ViewProject = () => (
  <Box
    component="span"
    className="more"
    sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, fontWeight: 700, color: space.ember }}
  >
    View Project
    <ArrowForward sx={{ fontSize: '1.1rem' }} />
  </Box>
);

interface ProjectCardProps {
  project: Project;
  /** How many of the 12 columns it takes, on medium and on large screens. */
  columns: { sm: number; lg: number };
}

const ProjectCard = ({ project, columns }: ProjectCardProps) => {
  const link = projectLink(project);
  const { handlers } = useEnergyLink(link);
  const wide = { sm: columns.sm === 12, lg: columns.lg === 12 };
  const width = (span: number) => Math.round((1152 * (span === 12 ? 7 : span)) / 12);

  return (
    <Box
      component={Link}
      href={link}
      draggable={false}
      {...handlers}
      sx={{
        ...projectLinkStyles,
        gridColumn: { xs: '1 / -1', sm: `span ${columns.sm}`, lg: `span ${columns.lg}` },
        display: 'grid',
        // With a row to itself, the text goes next to the picture.
        gridTemplateColumns: {
          xs: 'minmax(0, 1fr)',
          sm: wide.sm ? 'minmax(0, 7fr) minmax(0, 5fr)' : 'minmax(0, 1fr)',
          lg: wide.lg ? 'minmax(0, 7fr) minmax(0, 5fr)' : 'minmax(0, 1fr)',
        },
        alignContent: 'start',
        alignItems: { sm: wide.sm ? 'center' : 'start', lg: wide.lg ? 'center' : 'start' },
        columnGap: 5,
        rowGap: 2.25,
      }}
    >
      <Frame featured={project.featured}>
        <ProjectPicture
          project={project}
          cubes={project.featured}
          sizes={`(max-width: 599px) 100vw, (max-width: 1199px) 60vw, ${width(columns.lg)}px`}
        />
      </Frame>

      <Box>
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            columnGap: 2.5,
            rowGap: 0.25,
            mb: 1,
            fontSize: '0.875rem',
            fontWeight: 600,
            color: space.textSoft,
          }}
        >
          <span>{project.category}</span>
          <span>{project.year}</span>
          <ProjectStatus status={project.status} />
        </Box>
        <Typography
          variant="h3"
          className="title"
          sx={{
            fontSize: {
              xs: '1.25rem',
              lg: columns.lg === 12 ? '1.8rem' : columns.lg === 6 ? '1.35rem' : '1.1rem',
            },
            lineHeight: 1.25,
            letterSpacing: '0.03em',
          }}
        >
          {project.title}
        </Typography>
        <Typography sx={{ mt: 0.75, fontWeight: 600 }}>{project.role}</Typography>
        <Typography sx={{ mt: 1, lineHeight: 1.6, color: space.textSoft, textWrap: 'pretty' }}>{project.description}</Typography>
        <Typography sx={{ mt: 1.25, mb: 1.5, fontSize: '0.875rem', lineHeight: 1.5, color: space.textSoft }}>
          <Box component="span" sx={{ fontWeight: 700, color: space.text }}>
            {project.technologies.join(', ')}
          </Box>
        </Typography>
        <ViewProject />
      </Box>
    </Box>
  );
};

export default ProjectCard;
