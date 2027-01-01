import { Box, Container } from '@mui/material';
import { Header, Footer, TableOfContents } from '@/components/common';
import {
  AboutSection,
  CareerAspirationsSection,
  DocumentsSection,
  ImpactSection,
  PersonalLifeReferenceSection,
  PortfolioReferenceSection,
  ProfessionalHero,
  RecommendationsSection,
  SkillsSection,
  TimelineSection,
} from '@/components/working-life';
import { space } from '@/components/home/colors';

const tocItems = [
  { id: 'hero', title: 'About Me', level: 1 },
  { id: 'documents', title: 'Documents', level: 1 },
  { id: 'impact', title: 'My Impact', level: 1 },
  { id: 'timeline', title: 'Career Timeline', level: 1 },
  { id: 'recommendations', title: 'Recommendations', level: 1 },
  { id: 'skills', title: 'Skills & Expertise', level: 1 },
  { id: 'aspirations', title: 'Career Aspirations', level: 1 },
  { id: 'portfolio-reference', title: 'See My Work', level: 1 },
  { id: 'personal-life-reference', title: 'Beyond Work', level: 1 },
];

export default function WorkingLife() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: space.void, color: space.text }}>
      <Header dark />
      <TableOfContents items={tocItems} />
      {/* Clips the drone, which comes in from the side. */}
      <Box component="main" sx={{ flexGrow: 1, overflowX: 'clip', '& section[id]': { scrollMarginTop: '88px' } }}>
        <div id="hero">
          <ProfessionalHero />
        </div>
        <DocumentsSection />
        <Container
          maxWidth="lg"
          sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 10, md: 16 }, py: { xs: 7, md: 12 } }}
        >
          <AboutSection />
          <ImpactSection />
          <TimelineSection />
          <RecommendationsSection />
          <SkillsSection />
          <CareerAspirationsSection />
          <PortfolioReferenceSection />
          <PersonalLifeReferenceSection />
        </Container>
      </Box>
      <Footer />
    </Box>
  );
}
