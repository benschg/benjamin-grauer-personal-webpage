'use client';

import type { ReactNode } from 'react';
import Image from 'next/image';
import { Box, Container, Typography } from '@mui/material';
import { space } from '@/theme/space';
import CubeTitle from './CubeTitle';
import { riseIn } from './styles';

const fade = (amount: number) => `rgba(13, 8, 7, ${amount})`;

interface PageHeroProps {
  /** One entry per line. */
  title: string[];
  lead?: string;
  text: string;
  image: {
    src: string;
    alt: string;
    /** What to keep in view, like object-position, on phones and on larger screens. */
    position?: { xs: string; md: string };
    /** Enlarges the picture, to cut off its edges. */
    zoom?: number;
    /** Small print on the picture. */
    note?: string;
  };
  /** Height on larger screens. */
  minHeight: string;
  /** Above the title. */
  before?: ReactNode;
}

/** The start of a page: the title in cubes, next to a picture that emerges from the dark. */
const PageHero = ({ title, lead, text, image, minHeight, before }: PageHeroProps) => (
  <Box
    component="section"
    sx={{
      position: 'relative',
      overflow: 'hidden',
      minHeight: { md: minHeight },
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      backgroundColor: space.void,
    }}
  >
    {/* On phones the picture comes after the text, on larger screens it is behind it. */}
    <Box
      sx={{
        order: { xs: 1, md: 0 },
        position: { xs: 'relative', md: 'absolute' },
        height: { xs: 'min(86vw, 440px)', md: 'auto' },
        top: 0,
        bottom: 0,
        right: 0,
        left: { md: '20%' },
        overflow: 'hidden',
        '& img': {
          objectFit: 'cover',
          objectPosition: image.position ?? 'center',
          transform: image.zoom ? `scale(${image.zoom})` : undefined,
        },
        '&::after': {
          content: '""',
          position: 'absolute',
          inset: '-1px',
          backgroundImage: {
            xs: `linear-gradient(to bottom, ${space.void}, transparent 40%), linear-gradient(to top, ${space.void}, transparent 22%)`,
            md: `linear-gradient(90deg, ${space.void}, ${fade(0.9)} 18%, ${fade(0.64)} 36%, ${fade(0.2)} 54%, transparent 70%), linear-gradient(to top, ${space.void}, transparent 24%)`,
          },
        },
      }}
    >
      <Image src={image.src} alt={image.alt} fill priority draggable={false} sizes="(max-width: 899px) 180vw, 110vw" />
      {image.note && (
        <Typography
          sx={{ position: 'absolute', zIndex: 1, right: { xs: 16, md: 24 }, bottom: 10, fontSize: '0.75rem', color: space.textSoft }}
        >
          {image.note}
        </Typography>
      )}
    </Box>

    <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1, pointerEvents: 'none' }}>
      <Box sx={{ maxWidth: { md: '56%' }, pt: { xs: 5, md: 6 }, pb: { xs: 1, md: 6 }, '& a': { pointerEvents: 'auto' } }}>
        {before}
        <CubeTitle lines={title} />
        {lead && (
          <Typography
            sx={{
              fontSize: { xs: '1.15rem', md: '1.4rem' },
              fontWeight: 600,
              lineHeight: 1.45,
              color: space.text,
              mb: 1.5,
              ...riseIn(0.9),
            }}
          >
            {lead}
          </Typography>
        )}
        <Typography
          sx={{
            maxWidth: '34em',
            fontSize: { xs: '1.05rem', md: '1.15rem' },
            lineHeight: 1.65,
            color: space.textSoft,
            textWrap: 'pretty',
            ...riseIn(1.15),
          }}
        >
          {text}
        </Typography>
      </Box>
    </Container>
  </Box>
);

export default PageHero;
