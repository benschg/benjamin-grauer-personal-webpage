import { Box, Container } from '@mui/material';
import { BackLink, Header, Footer, PageHero } from '@/components/common';
import { ArtworkGallery } from '@/components/portfolio';

export default function ArtGallery() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />
      <Box component="main" sx={{ flexGrow: 1, overflowX: 'clip' }}>
        <PageHero
          before={
            <Box sx={{ mb: { xs: 1.5, md: 2.5 } }}>
              <BackLink href="/portfolio">Back to Portfolio</BackLink>
            </Box>
          }
          title={['Arts', '& Crafts', 'Portfolio']}
          text="A collection of digital art, paintings, and handmade crafts showcasing creative exploration beyond code"
          image={{
            src: '/portfolio/arts-and-crafts/jupiter.jpg',
            alt: 'Poured painting with swirls like the clouds of Jupiter',
            zoom: 1.05,
            note: 'Jupiter, 2020',
          }}
          minHeight="clamp(380px, 56svh, 560px)"
        />
        <Container maxWidth="lg" sx={{ py: { xs: 5, md: 7 } }}>
          <ArtworkGallery />
        </Container>
      </Box>
      <Footer />
    </Box>
  );
}
