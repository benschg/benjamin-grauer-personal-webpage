'use client';

import Link from 'next/link';
import { Box, Typography } from '@mui/material';
import { Star } from '@mui/icons-material';
import type { Project } from '@/data/portfolioData';
import { space } from '@/theme/space';
import { useEnergyLink } from '../home/energy/useEnergyLink';
import { ViewProject, projectLinkStyles } from './ProjectCard';
import Frame from './Frame';
import ProjectPicture from './ProjectPicture';
import ProjectStatus from './ProjectStatus';
import { projectLink } from './projects';

/** A project in the list view. */
const ProjectRow = ({ project }: { project: Project }) => {
  const link = projectLink(project);
  const { handlers } = useEnergyLink(link);

  return (
    <Box
      component={Link}
      href={link}
      draggable={false}
      {...handlers}
      sx={{
        ...projectLinkStyles,
        display: 'grid',
        gridTemplateColumns: { xs: '96px minmax(0, 1fr)', sm: '176px minmax(0, 1fr)', md: '176px minmax(0, 1fr) 190px' },
        columnGap: { xs: 2, sm: 3.5 },
        rowGap: 1.5,
        alignItems: 'start',
        borderTop: `1px solid ${space.line}`,
        py: 3,
      }}
    >
      <Frame cut={12}>
        <ProjectPicture project={project} sizes="176px" />
      </Frame>
      <Box>
        <Typography variant="h3" className="title" sx={{ fontSize: '1.1rem', lineHeight: 1.3, letterSpacing: '0.03em' }}>
          {project.title}
          {project.featured && (
            <Star titleAccess="Featured" sx={{ ml: 1, fontSize: '1.1em', verticalAlign: '-0.15em', color: space.ember }} />
          )}
        </Typography>
        <Typography sx={{ mt: 0.5, fontWeight: 600 }}>{project.role}</Typography>
        <Typography sx={{ mt: 0.75, maxWidth: '68ch', lineHeight: 1.55, color: space.textSoft }}>{project.description}</Typography>
        <Typography sx={{ mt: 0.75, fontSize: '0.875rem', fontWeight: 700 }}>{project.technologies.join(', ')}</Typography>
      </Box>
      <Box
        sx={{
          gridColumn: { xs: 2, md: 3 },
          display: 'flex',
          flexDirection: { xs: 'row', md: 'column' },
          flexWrap: 'wrap',
          columnGap: 2.5,
          rowGap: 0.5,
          fontSize: '0.9rem',
          fontWeight: 600,
          color: space.textSoft,
        }}
      >
        <span>{project.category}</span>
        <span>{project.year}</span>
        <ProjectStatus status={project.status} />
        <ViewProject />
      </Box>
    </Box>
  );
};

export default ProjectRow;
