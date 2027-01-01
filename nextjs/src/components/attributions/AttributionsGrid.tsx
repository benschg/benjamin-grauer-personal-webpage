'use client';

import { useState } from 'react';
import { Box, Typography } from '@mui/material';
import { Code, OpenInNew } from '@mui/icons-material';
import { attributions } from '@/data/attributionsData';
import { chamfer, space } from '@/theme/space';

/** Some of the logos are black, so they all stand on a light tile. */
const Logo = ({ src, alt }: { src: string; alt: string }) => {
  const [failed, setFailed] = useState(false);
  return (
    <Box
      sx={{
        display: 'grid',
        placeItems: 'center',
        width: 84,
        height: 84,
        p: 1.5,
        backgroundColor: space.text,
        clipPath: chamfer(14),
        '& img': { width: '100%', height: '100%', objectFit: 'contain' },
      }}
    >
      {failed ? (
        <Code titleAccess={alt} sx={{ fontSize: 48, color: space.clay }} />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- small SVG files
        <img src={src} alt={alt} onError={() => setFailed(true)} />
      )}
    </Box>
  );
};

const AttributionsGrid = () => {
  if (attributions.length === 0) {
    return <Typography sx={{ color: space.textSoft }}>No attributions added yet.</Typography>;
  }
  return (
    <Box
      component="ul"
      sx={{
        listStyle: 'none',
        display: 'grid',
        gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))' },
        columnGap: 5,
      }}
    >
      {attributions.map(({ id, name, description, image, link }) => (
        <Box
          component="li"
          key={id}
          sx={{
            display: 'grid',
            gridTemplateColumns: '84px minmax(0, 1fr)',
            gap: 2.5,
            alignContent: 'start',
            borderTop: `1px solid ${space.line}`,
            py: { xs: 3, md: 4 },
          }}
        >
          <Logo src={image} alt={name} />
          <Box>
            <Typography variant="h2" sx={{ fontSize: '1.1rem', lineHeight: 1.3, letterSpacing: '0.03em', mb: 1 }}>
              {name}
            </Typography>
            <Typography sx={{ lineHeight: 1.6, color: space.textSoft }}>{description}</Typography>
            <Box
              component="a"
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.75,
                mt: 1,
                py: 0.5,
                fontWeight: 700,
                color: space.ember,
                transition: 'color 0.2s ease',
                '&:hover': { color: space.text },
                '&:focus-visible': { outline: `2px solid ${space.ember}`, outlineOffset: '4px' },
              }}
            >
              Visit Project
              <OpenInNew sx={{ fontSize: '1rem' }} />
            </Box>
          </Box>
        </Box>
      ))}
    </Box>
  );
};

export default AttributionsGrid;
