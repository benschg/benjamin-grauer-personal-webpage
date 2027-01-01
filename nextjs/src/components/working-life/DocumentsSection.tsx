'use client';

import { Box, Container, Typography } from '@mui/material';
import { Download } from '@mui/icons-material';
import { EnergyLink } from '@/components/common';
import { space } from '@/theme/space';
import { documents, documentsSectionContent } from './content';
import { visuallyHidden } from '../common/styles';

/** The shelf below the hero: what recruiters come for, without having to look for it. */
const DocumentsSection = ({ id = 'documents' }: { id?: string }) => {
  return (
    <Box
      component="section"
      id={id}
      aria-labelledby={`${id}-title`}
      sx={{
        position: 'relative',
        backgroundColor: space.hull,
        borderTop: `1px solid ${space.line}`,
        borderBottom: `1px solid ${space.line}`,
      }}
    >
      <Typography id={`${id}-title`} component="h2" sx={visuallyHidden}>
        {documentsSectionContent.title}
      </Typography>
      <Container
        maxWidth="lg"
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(3, 1fr) 1.15fr' },
          columnGap: 4,
          alignItems: 'start',
          alignContent: 'center',
          minHeight: { md: 155 },
          py: { xs: 1, md: 0 },
        }}
      >
        {documents.map((doc) => (
          <Box
            key={doc.title}
            component="a"
            href={doc.downloadUrl}
            download={doc.downloadAs}
            sx={{
              display: 'flex',
              gap: 1.5,
              py: 2,
              '& svg': { color: space.ember, mt: '2px', transition: 'transform 0.25s ease' },
              '&:hover svg': { transform: 'translateY(4px)' },
              '&:hover .title': { color: space.ember },
              '&:focus-visible': { outline: `2px solid ${space.ember}` },
              '@media (prefers-reduced-motion: reduce)': { '& svg': { transition: 'none' } },
            }}
          >
            <Download aria-hidden />
            <Box>
              <Typography className="title" sx={{ fontWeight: 700, transition: 'color 0.2s ease' }}>
                {doc.title}{' '}
                <Box component="span" sx={{ fontWeight: 500, color: space.textSoft }}>
                  ({doc.fileType})
                </Box>
              </Typography>
              <Typography variant="body2" sx={{ color: space.textSoft, lineHeight: 1.4 }}>
                {doc.description}
              </Typography>
            </Box>
          </Box>
        ))}
        <Box sx={{ py: 2 }}>
          <Typography sx={{ fontWeight: 700 }}>{documentsSectionContent.customizeTitle}</Typography>
          <Typography variant="body2" sx={{ color: space.textSoft, lineHeight: 1.4, mb: 1.5 }}>
            {documentsSectionContent.customizeDescription}
          </Typography>
          <EnergyLink href="/working-life/cv?theme=light">{documentsSectionContent.customizeButton}</EnergyLink>
        </Box>
      </Container>
    </Box>
  );
};

export default DocumentsSection;
