'use client';

import { useState } from 'react';
import { Box, Typography } from '@mui/material';
import {
  Brush,
  Code,
  GitHub,
  LocalHospital,
  Memory,
  SportsEsports,
  Star,
  ViewList,
  ViewModule,
} from '@mui/icons-material';
import { FilterBar } from '@/components/common';
import { filterProjects, getCategories, portfolioProjects, type Project } from '@/data/portfolioData';
import { space } from '@/theme/space';
import { toggleButton, visuallyHidden } from '../common/styles';
import ProjectCard from './ProjectCard';
import ProjectRow from './ProjectRow';
import { rowSpans, sortedProjects } from './projects';

const icons: Record<string, typeof Star> = {
  All: Star,
  'Web Development': Code,
  'Game Development': SportsEsports,
  '3D Graphics': Brush,
  'Medical Software': LocalHospital,
  'IoT & Hardware': Memory,
  'Open Source': GitHub,
  Creative: Brush,
};

const inCategory = (projects: Project[], category: string) =>
  category === 'All' ? projects : filterProjects(projects, category);

const filters = ['All', ...getCategories()].map((category) => {
  const Icon = icons[category];
  return {
    value: category,
    label: category,
    count: inCategory(portfolioProjects, category).length,
    icon: Icon && <Icon />,
  };
});

const views = [
  { value: 'grid', label: 'grid view', Icon: ViewModule },
  { value: 'list', label: 'list view', Icon: ViewList },
] as const;

/** Tiles in rows that are always full. */
const Tiles = ({ projects, perRow }: { projects: Project[]; perRow: number }) => {
  const [medium, large] = [rowSpans(projects.length, 2), rowSpans(projects.length, perRow)];
  if (!projects.length) return null;
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(12, minmax(0, 1fr))',
        columnGap: 3,
        rowGap: { xs: 7, md: 8 },
        '& + &': { mt: { xs: 7, md: 10 } },
      }}
    >
      {projects.map((project, index) => (
        <ProjectCard key={project.id} project={project} columns={{ sm: medium[index], lg: large[index] }} />
      ))}
    </Box>
  );
};

const ProjectsSection = () => {
  const [category, setCategory] = useState('All');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [featuredOnly, setFeaturedOnly] = useState(false);

  const projects = inCategory(sortedProjects, category).filter((project) => project.featured || !featuredOnly);

  return (
    <Box component="section">
      <Typography component="h2" sx={visuallyHidden}>
        Projects
      </Typography>
      <FilterBar filters={filters} selected={category} onSelect={setCategory} />
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: { xs: 1, sm: 2 }, rowGap: 1, mt: 2, mb: { xs: 5, md: 6 } }}>
        <Box
          component="button"
          type="button"
          aria-pressed={featuredOnly}
          onClick={() => setFeaturedOnly(!featuredOnly)}
          sx={toggleButton(featuredOnly)}
        >
          <Star />
          Featured Only
        </Box>
        <Typography aria-live="polite" sx={{ color: space.textSoft }}>
          {projects.length} project{projects.length !== 1 ? 's' : ''}
        </Typography>
        <Box role="group" aria-label="View" sx={{ display: 'flex', gap: 1, ml: 'auto' }}>
          {views.map(({ value, label, Icon }) => (
            <Box
              key={value}
              component="button"
              type="button"
              aria-label={label}
              aria-pressed={view === value}
              onClick={() => setView(value)}
              sx={{ ...toggleButton(view === value), px: { xs: 1.25, sm: 1.5 }, '& svg': { fontSize: '1.45rem' } }}
            >
              <Icon />
            </Box>
          ))}
        </Box>
      </Box>

      {view === 'grid' ? (
        <>
          <Tiles projects={projects.filter((project) => project.featured)} perRow={2} />
          <Tiles projects={projects.filter((project) => !project.featured)} perRow={4} />
        </>
      ) : (
        <Box sx={{ borderBottom: projects.length ? `1px solid ${space.line}` : 0 }}>
          {projects.map((project) => (
            <ProjectRow key={project.id} project={project} />
          ))}
        </Box>
      )}

      {projects.length === 0 && (
        <Box sx={{ borderTop: `1px solid ${space.line}`, py: 6 }}>
          <Typography variant="h3" sx={{ fontSize: '1.25rem', letterSpacing: '0.03em', mb: 1 }}>
            No projects found
          </Typography>
          <Typography sx={{ color: space.textSoft }}>Try adjusting your filters</Typography>
        </Box>
      )}
    </Box>
  );
};

export default ProjectsSection;
