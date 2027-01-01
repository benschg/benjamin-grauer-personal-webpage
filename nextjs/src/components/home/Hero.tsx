'use client';

import { Box, Container, Typography } from '@mui/material';
import { keyframes } from '@mui/material/styles';
import Gate from './gate/Gate';
import CubeText from './cubes/CubeText';
import { space } from './colors';

const HEADER_HEIGHT = 64;

const visuallyHidden = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  overflow: 'hidden',
  clipPath: 'inset(50%)',
  whiteSpace: 'nowrap',
} as const;

const rise = keyframes`
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: none; }
`;

const fadeUp = (delay: number) => ({
  animation: `${rise} 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) ${delay}s both`,
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
});

const Hero = () => {
  return (
    <Box
      component="section"
      sx={{
        position: 'relative',
        // Reaches up behind the translucent header.
        mt: `-${HEADER_HEIGHT}px`,
        pt: `${HEADER_HEIGHT}px`,
        minHeight: { xs: 'max(100svh, 640px)', md: 'max(100svh, 560px)' },
        display: 'flex',
        alignItems: { xs: 'flex-end', md: 'center' },
        overflow: 'hidden',
        backgroundColor: space.void,
        backgroundImage: {
          xs: 'radial-gradient(90% 50% at 50% 28%, #3a150c 0%, transparent 100%)',
          md: 'radial-gradient(55% 80% at 72% 50%, #3a150c 0%, transparent 100%)',
        },
      }}
    >
      <Gate />
      {/* Lets the glow of the gate run out before the next section starts. */}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: '140px',
          pointerEvents: 'none',
          background: `linear-gradient(to top, ${space.void}, transparent)`,
        }}
      />

      <Container
        maxWidth={false}
        sx={{
          position: 'relative',
          zIndex: 1,
          maxWidth: '1360px',
          pointerEvents: 'none',
          pb: { xs: 9, md: 0 },
          '& > *': { pointerEvents: 'auto' },
        }}
      >
        <Box sx={{ maxWidth: { xs: '100%', md: '50%' }, textAlign: { xs: 'center', md: 'left' } }}>
          <Typography
            variant="h1"
            sx={{
              color: space.text,
              fontSize: 'clamp(2.1rem, min(5.6vw, 11vh), 5.25rem)',
              '@media (max-width: 899.95px)': { fontSize: 'clamp(2.1rem, 10.5vw, 4.5rem)' },
              lineHeight: 1.08,
              letterSpacing: '0.02em',
              mb: { xs: 2, md: 3 },
            }}
          >
            <Box component="span" sx={visuallyHidden}>
              My name is Benjamin Grauer
            </Box>
            <Box component="span" aria-hidden>
              <Box
                component="span"
                sx={{
                  display: 'block',
                  fontSize: '0.36em',
                  fontWeight: 500,
                  letterSpacing: '0.06em',
                  mb: 1,
                  color: space.textSoft,
                  ...fadeUp(0.1),
                }}
              >
                My name is
              </Box>
              <CubeText lines={['Benjamin', 'Grauer']} />
            </Box>
          </Typography>
          <Box
            sx={{
              position: 'relative',
              // Keeps stars from showing up between the words once the text is there.
              // On wide screens the patch would cut into the glow of the gate.
              '&::before': {
                display: { md: 'none' },
                content: '""',
                position: 'absolute',
                inset: '-24px -40px',
                zIndex: -1,
                background: `radial-gradient(closest-side, ${space.void} 60%, transparent)`,
                ...fadeUp(1.3),
              },
            }}
          >
            <Typography
              sx={{
                fontSize: { xs: '1.1rem', md: '1.35rem' },
                fontWeight: 600,
                lineHeight: 1.45,
                color: space.text,
                maxWidth: '32em',
                mx: { xs: 'auto', md: 0 },
                mb: 1.5,
                textWrap: 'balance',
                ...fadeUp(1.3),
              }}
            >
              Electrical Engineer, Software Developer, Project Manager, Father, Triathlete
            </Typography>
            <Typography
              sx={{
                fontSize: { xs: '1rem', md: '1.15rem' },
                color: space.textSoft,
                textWrap: 'balance',
                ...fadeUp(1.55),
              }}
            >
              I like everything that helps the planet and brings the world forward
            </Typography>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default Hero;
