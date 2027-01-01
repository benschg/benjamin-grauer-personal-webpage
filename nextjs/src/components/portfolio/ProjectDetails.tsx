import type { ReactNode } from 'react';
import { Box, Link as MuiLink, Typography } from '@mui/material';
import { SideSection } from '@/components/common';
import type { Project } from '@/data/portfolioData';
import { space } from '@/theme/space';

const list = { listStyle: 'none', display: 'grid', columnGap: 5, rowGap: 1.5 } as const;
const item = { display: 'flex', gap: 1.75, lineHeight: 1.55 } as const;

interface ProjectDetailsProps {
  project: Project;
  /** Comes after the overview. */
  children?: ReactNode;
}

const ProjectDetails = ({ project, children }: ProjectDetailsProps) => {
  const { description, longDescription, credits, features, highlights, impact, technologies } = project;
  return (
    <>
      <SideSection title="Overview">
        <Typography
          sx={{ maxWidth: '40em', fontSize: { xs: '1.2rem', md: '1.4rem' }, fontWeight: 600, lineHeight: 1.45, textWrap: 'pretty' }}
        >
          {description}
        </Typography>
        {longDescription && (
          <Typography sx={{ mt: 2.5, maxWidth: '68ch', fontSize: '1.05rem', lineHeight: 1.75, color: space.textSoft }}>
            {longDescription}
          </Typography>
        )}
        {credits?.design && (
          <Typography sx={{ mt: 2.5, color: space.textSoft }}>
            Design by{' '}
            <MuiLink href={credits.design.url} target="_blank" rel="noopener noreferrer">
              {credits.design.name}
            </MuiLink>
          </Typography>
        )}
      </SideSection>

      {children}

      {features && features.length > 0 && (
        <SideSection title="Key Features">
          <Box component="ul" sx={{ ...list, gridTemplateColumns: { sm: 'repeat(2, minmax(0, 1fr))' } }}>
            {features.map((feature) => (
              <Box component="li" key={feature} sx={item}>
                <Box component="span" aria-hidden sx={{ flexShrink: 0, mt: '0.5em', width: 9, height: 9, backgroundColor: space.ember }} />
                {feature}
              </Box>
            ))}
          </Box>
        </SideSection>
      )}

      {highlights && highlights.length > 0 && (
        <SideSection title="Achievements">
          <Box component="ul" sx={list}>
            {highlights.map((highlight) => (
              <Box component="li" key={highlight} sx={{ ...item, fontSize: { xs: '1.1rem', md: '1.2rem' }, fontWeight: 600 }}>
                <Box component="span" aria-hidden sx={{ color: space.ember }}>
                  ★
                </Box>
                {highlight}
              </Box>
            ))}
          </Box>
        </SideSection>
      )}

      {impact && (
        <SideSection title="Impact">
          <Typography
            sx={{ maxWidth: '26em', fontSize: { xs: '1.35rem', md: '1.8rem' }, fontWeight: 600, lineHeight: 1.35, textWrap: 'balance' }}
          >
            {impact}
          </Typography>
        </SideSection>
      )}

      <SideSection title="Technologies">
        <Box
          component="ul"
          sx={{ listStyle: 'none', display: 'flex', flexWrap: 'wrap', columnGap: 3.5, rowGap: 1, fontSize: '1.1rem', fontWeight: 700 }}
        >
          {technologies.map((technology) => (
            <li key={technology}>{technology}</li>
          ))}
        </Box>
      </SideSection>
    </>
  );
};

export default ProjectDetails;
