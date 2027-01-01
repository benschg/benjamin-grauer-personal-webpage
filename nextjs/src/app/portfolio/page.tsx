import { Box, Container } from '@mui/material';
import { Header, Footer, PageHero } from '@/components/common';
import { ProjectsSection } from '@/components/portfolio';

export default function Portfolio() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />
      <Box component="main" sx={{ flexGrow: 1, overflowX: 'clip' }}>
        <PageHero
          title={['Portfolio']}
          text="A showcase of my projects spanning medical software, game development, web applications, and open-source contributions"
          image={{
            src: '/portfolio/arts-and-crafts/fire.jpg',
            alt: 'Poured painting with cells of orange, yellow and black paint',
            note: 'Fire, 2020',
          }}
          minHeight="clamp(380px, 56svh, 560px)"
        />
        <Container maxWidth="lg" sx={{ py: { xs: 5, md: 7 } }}>
          <ProjectsSection />
        </Container>
      </Box>
      <Footer />
    </Box>
  );
}
