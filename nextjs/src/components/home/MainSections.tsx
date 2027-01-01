import { Box, Container, Grid } from '@mui/material';
import SectionCard, { type Section } from './SectionCard';
import { space } from './colors';

const sections: Section[] = [
  {
    title: 'Working Life',
    description:
      'Professional experience in software development, project management, and technical leadership. Explore my career journey and achievements.',
    link: '/working-life',
    buttonText: 'Learn More',
    image: '/welcome/work_01.webp',
    imageAlt: 'Benjamin Grauer - Professional',
  },
  {
    title: 'Personal Life',
    description:
      "Beyond work, I'm a father, triathlete, and someone passionate about sustainable technology and making the world better.",
    link: '/personal-life',
    buttonText: 'Learn More',
    image: '/welcome/personal_01.webp',
    imageAlt: 'Benjamin Grauer - Personal',
  },
  {
    title: 'Portfolio',
    description:
      'A showcase of my projects spanning 3D animations, software development, web design, and creative endeavors.',
    link: '/portfolio',
    buttonText: 'View Projects',
    image: '/welcome/portfolio_01.webp',
    imageAlt: 'Benjamin Grauer - Portfolio',
  },
];

const MainSections = () => {
  return (
    <Box component="section" sx={{ py: { xs: 5, md: 9 }, backgroundColor: space.void }}>
      <Container maxWidth="lg">
        <Grid container spacing={3} sx={{ justifyContent: 'center' }}>
          {sections.map((section) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={section.link}>
              <SectionCard section={section} />
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
};

export default MainSections;
