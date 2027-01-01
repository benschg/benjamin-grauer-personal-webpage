'use client';

import { Box, Container, Typography } from '@mui/material';
import { BackLink, CubeTitle, ExternalEnergyLink, Facts } from '@/components/common';
import type { Project } from '@/data/portfolioData';
import { chamfer } from '@/theme/space';
import { riseIn } from '../common/styles';
import ProjectPicture from './ProjectPicture';
import ProjectStatus from './ProjectStatus';
import { splitTitle } from './projects';

const ProjectHero = ({ project }: { project: Project }) => {
  const { name, subtitle } = splitTitle(project.title);
  const facts = [
    { label: 'Role', value: project.role },
    { label: 'Category', value: project.category },
    { label: 'Year', value: project.year },
    { label: 'Duration', value: project.duration },
    { label: 'Team Size', value: project.teamSize && `${project.teamSize} people` },
    { label: 'Status', value: <ProjectStatus status={project.status} /> },
  ].filter((fact) => fact.value);
  const links = [
    { label: 'View Code', url: project.links?.github },
    { label: 'Live Site', url: project.links?.live },
    { label: 'Documentation', url: project.links?.documentation },
  ].filter((link): link is { label: string; url: string } => Boolean(link.url));

  return (
    <Container maxWidth="lg" component="section" sx={{ pt: { xs: 2, md: 3 }, pb: { xs: 6, md: 9 } }}>
      <BackLink href="/portfolio">Back to Portfolio</BackLink>
      <CubeTitle lines={[name]} wrap maxSize="5.2rem" sx={{ mt: { xs: 1.5, md: 2.5 }, mb: 0 }} />
      {subtitle && (
        <Typography
          sx={{ mt: 1.5, fontSize: { xs: '1.15rem', md: '1.5rem' }, fontWeight: 600, lineHeight: 1.4, ...riseIn(0.9) }}
        >
          {subtitle}
        </Typography>
      )}

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 5fr) minmax(0, 8fr)' },
          columnGap: 7,
          rowGap: 3,
          mt: { xs: 3, md: 4.5 },
        }}
      >
        {/* On larger screens it reaches the edge of the window. */}
        <Box
          sx={{
            gridColumn: { md: 2 },
            gridRow: { md: 1 },
            aspectRatio: '16 / 10',
            mr: { md: 'calc(50% - 50vw - 24px)', lg: 'calc(600px - 50vw - 24px)' },
            clipPath: chamfer(26),
          }}
        >
          <ProjectPicture
            project={project}
            cubes
            alt={`Preview of ${project.title}`}
            sizes="(max-width: 899px) 100vw, 60vw"
          />
        </Box>

        <Box sx={{ gridColumn: { md: 1 }, gridRow: { md: 1 } }}>
          <Facts facts={facts} />
          {links.length > 0 && (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mt: 3 }}>
              {links.map(({ label, url }) => (
                <ExternalEnergyLink key={label} href={url}>
                  {label}
                </ExternalEnergyLink>
              ))}
            </Box>
          )}
        </Box>
      </Box>
    </Container>
  );
};

export default ProjectHero;
