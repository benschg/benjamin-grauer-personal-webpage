'use client';

import Image from 'next/image';
import { Box, Container, Typography } from '@mui/material';
import { CubeTitle } from '@/components/common';
import { sharedProfile } from '@/data/shared-profile';
import { space } from '@/theme/space';
import { riseIn } from '../common/styles';
import { professionalHeroContent } from './content';

const ProfessionalHero = () => {
  return (
    <Box
      sx={{
        position: 'relative',
        overflow: 'hidden',
        // Leaves room for the header and the documents on the first screen.
        minHeight: { md: 'clamp(460px, calc(100svh - 64px - 156px), 860px)' },
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
        alignItems: { md: 'center' },
        // The concrete wall from the portrait on the homepage, in the light of its gate.
        backgroundColor: '#a5614a',
        backgroundImage: {
          xs: `linear-gradient(to bottom, ${space.void} 8%, rgba(13, 8, 7, 0.72) 45%, transparent 75%), radial-gradient(80% 45% at 60% 78%, rgba(255, 138, 76, 0.5), transparent), url(/working-life/background-wall.webp)`,
          md: `linear-gradient(90deg, ${space.void} 6%, rgba(13, 8, 7, 0.82) 38%, rgba(13, 8, 7, 0.1) 72%, rgba(13, 8, 7, 0.55)), radial-gradient(38% 75% at 73% 42%, rgba(255, 138, 76, 0.55), transparent), url(/working-life/background-wall.webp)`,
        },
        backgroundSize: 'auto, auto, 1400px auto',
        backgroundPosition: '0 0, 0 0, right top',
        backgroundBlendMode: 'normal, normal, multiply',
      }}
    >
      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1, pointerEvents: 'none' }}>
        <Box sx={{ maxWidth: { md: '50%', lg: '56%' }, pt: { xs: 6, md: 5 }, pb: { xs: 2, md: 5 } }}>
          <CubeTitle lines={professionalHeroContent.title.split(' ')} />
          {professionalHeroContent.lead.map((sentence, index) => (
            <Typography
              key={sentence}
              sx={{
                fontSize: { xs: '1.15rem', md: '1.4rem' },
                fontWeight: 600,
                lineHeight: 1.45,
                maxWidth: '24em',
                mt: index ? 1.5 : 0,
                color: index ? space.textSoft : space.text,
                textWrap: 'pretty',
                ...riseIn(0.9 + index * 0.25),
              }}
            >
              {sentence}
            </Typography>
          ))}
        </Box>
      </Container>

      <Box
        sx={{
          position: { xs: 'relative', md: 'absolute' },
          alignSelf: { xs: 'center', md: 'auto' },
          bottom: 0,
          right: { md: 'max(24px, calc(50% - 620px))' },
          width: { xs: 'min(84vw, 400px)', md: 'auto' },
          height: { md: 'min(94%, 740px)' },
          aspectRatio: '1024 / 1215',
          filter: 'drop-shadow(-26px 18px 34px rgba(13, 8, 7, 0.7))',
        }}
      >
        <Image
          src={sharedProfile.photo}
          alt={professionalHeroContent.profileImageAlt}
          fill
          priority
          draggable={false}
          sizes="(max-width: 899px) 84vw, 640px"
          style={{ objectFit: 'contain', objectPosition: 'bottom' }}
        />
      </Box>
    </Box>
  );
};

export default ProfessionalHero;
