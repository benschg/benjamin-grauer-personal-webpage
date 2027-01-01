import { Box, Container } from '@mui/material';
import { notFound } from 'next/navigation';
import { Header, Footer } from '@/components/common';
import ChannelVideos from '@/components/portfolio/ChannelVideos';
import ProjectDetails from '@/components/portfolio/ProjectDetails';
import ProjectHero from '@/components/portfolio/ProjectHero';
import { portfolioProjects } from '@/data/portfolioData';

export function generateStaticParams() {
  return portfolioProjects.map(({ id }) => ({ projectId: id }));
}

export default async function ProjectDetail({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const project = portfolioProjects.find(({ id }) => id === projectId);
  if (!project) notFound();

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />
      {/* Clips the picture, which reaches the edge of the window. */}
      <Box component="main" sx={{ flexGrow: 1, overflowX: 'clip' }}>
        <ProjectHero project={project} />
        <Container maxWidth="lg" sx={{ pb: { xs: 2, md: 4 } }}>
          <ProjectDetails project={project}>
            {project.id === '3d-animations-youtube' && <ChannelVideos />}
          </ProjectDetails>
        </Container>
      </Box>
      <Footer />
    </Box>
  );
}
