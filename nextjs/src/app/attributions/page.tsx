import { Box, Container, Typography } from '@mui/material';
import { CubeTitle, Header, Footer } from '@/components/common';
import { AttributionsGrid } from '@/components/attributions';

export default function Attributions() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />
      <Box component="main" sx={{ flexGrow: 1, overflowX: 'clip' }}>
        <Container maxWidth="lg" sx={{ pt: { xs: 5, md: 8 }, pb: { xs: 4, md: 6 } }}>
          <CubeTitle lines={['Open Source', 'Attributions']} maxSize="5.2rem" />
          <Typography
            sx={{
              mb: { xs: 5, md: 7 },
              maxWidth: '32em',
              fontSize: { xs: '1.15rem', md: '1.35rem' },
              fontWeight: 600,
              lineHeight: 1.45,
            }}
          >
            Thank you to all the amazing open source projects that made this website possible
          </Typography>
          <AttributionsGrid />
        </Container>
      </Box>
      <Footer />
    </Box>
  );
}
