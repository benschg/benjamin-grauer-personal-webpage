import { Box, Container } from '@mui/material';
import { Header, Footer } from '@/components/common';
import { PersonalHero, ContactShelf, InterestsGrid, SportsTimelineSection } from '@/components/personal-life';

export default function PersonalLife() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />
      <Box component="main" sx={{ flexGrow: 1, overflowX: 'clip', '& section[id]': { scrollMarginTop: '88px' } }}>
        <PersonalHero />
        <ContactShelf />
        <Container
          maxWidth="lg"
          sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 10, md: 16 }, py: { xs: 7, md: 12 } }}
        >
          <InterestsGrid />
          <SportsTimelineSection />
        </Container>
      </Box>
      <Footer />
    </Box>
  );
}
