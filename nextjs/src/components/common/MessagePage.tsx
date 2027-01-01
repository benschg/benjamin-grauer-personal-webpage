'use client';

import type { ReactNode } from 'react';
import { Box, Container, Typography } from '@mui/material';
import { space } from '@/theme/space';
import CubeTitle from './CubeTitle';
import Footer from './Footer';
import Header from './Header';
import { riseIn } from './styles';

interface MessagePageProps {
  title: string[];
  text?: string;
  /** What to do next. */
  children: ReactNode;
}

/** A whole page for a single message, e.g. that something was not found. */
const MessagePage = ({ title, text, children }: MessagePageProps) => (
  <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
    <Header />
    <Box
      component="main"
      sx={{
        flexGrow: 1,
        display: 'flex',
        alignItems: 'center',
        py: 10,
        overflowX: 'clip',
        backgroundImage: `radial-gradient(55% 80% at 78% 50%, #3a150c, ${space.void})`,
      }}
    >
      <Container maxWidth="lg">
        <CubeTitle lines={title} />
        {text && (
          <Typography sx={{ mb: 3.5, fontSize: '1.15rem', lineHeight: 1.65, color: space.textSoft, ...riseIn(0.9) }}>
            {text}
          </Typography>
        )}
        {children}
      </Container>
    </Box>
    <Footer />
  </Box>
);

export default MessagePage;
